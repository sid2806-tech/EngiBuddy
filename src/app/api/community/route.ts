import { NextResponse } from "next/server";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/session-user";
import { readDb, writeDb } from "@/lib/store";
import { communityActionSchema, communityPostSchema } from "@/lib/validation";
import { parseJsonBody, sanitizeText } from "@/lib/http-security";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const branch = searchParams.get("branch");
  const semester = searchParams.get("semester");
  const category = searchParams.get("category");

  const db = readDb();
  let posts = db.posts;

  if (branch && branch !== "All") posts = posts.filter((p) => p.branch === branch);
  if (semester && semester !== "All") {
    posts = posts.filter((p) => p.semester === Number(semester));
  }
  if (category && category !== "All") {
    posts = posts.filter((p) => p.category === category);
  }

  return NextResponse.json({ posts });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to interact in Community." }, { status: 401 });
  }

  const limited = enforceRateLimit(req, {
    scope: "community_post",
    identifier: user.id,
    limit: 30,
    windowMs: 15 * 60 * 1000,
    userId: user.id,
  });
  if (limited) return limited;

  const parsedBody = await parseJsonBody<Record<string, unknown>>(req, 32 * 1024);
  if (!parsedBody.ok) return parsedBody.response;

  const body = parsedBody.data;
  const db = readDb();

  if (typeof body.action === "string") {
    const parsedAction = communityActionSchema.safeParse(body);
    if (!parsedAction.success) {
      return NextResponse.json(
        { error: parsedAction.error.issues[0]?.message || "Invalid community action" },
        { status: 400 }
      );
    }

    const act = parsedAction.data;
    const post = db.posts.find((p) => p.id === act.postId);
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    if (act.action === "like") {
      const hasLiked = post.likedBy.includes(user.id);
      if (hasLiked) {
        post.likedBy = post.likedBy.filter((id) => id !== user.id);
        post.likes = Math.max(0, post.likes - 1);
      } else {
        post.likedBy.push(user.id);
        post.likes += 1;
      }
      writeDb(db);
      return NextResponse.json({ post });
    }

    if (act.action === "save") {
      const hasSaved = post.savedBy.includes(user.id);
      post.savedBy = hasSaved
        ? post.savedBy.filter((id) => id !== user.id)
        : [...post.savedBy, user.id];
      writeDb(db);
      return NextResponse.json({ post });
    }

    post.comments.push({
      id: `cmt-${crypto.randomUUID().slice(0, 6)}`,
      authorId: user.id,
      authorName: user.name,
      content: sanitizeText(act.content, 1000),
      createdAt: new Date().toISOString(),
    });
    writeDb(db);
    return NextResponse.json({ post });
  }

  const parsed = communityPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid post" },
      { status: 400 }
    );
  }

  const newPost = {
    id: `post-${crypto.randomUUID().slice(0, 8)}`,
    authorId: user.id,
    authorName: user.name,
    branch: parsed.data.branch as typeof db.posts[0]["branch"],
    semester: parsed.data.semester,
    category: parsed.data.category,
    title: sanitizeText(parsed.data.title, 160),
    content: sanitizeText(parsed.data.content, 2000),
    likes: 0,
    likedBy: [],
    savedBy: [],
    comments: [],
    createdAt: new Date().toISOString(),
  };

  db.posts.unshift(newPost);
  writeDb(db);
  return NextResponse.json({ post: newPost }, { status: 201 });
}
