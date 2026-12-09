import { NextResponse } from "next/server";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/session-user";
import { readDb, writeDb } from "@/lib/store";
import { reportSchema } from "@/lib/validation";
import { parseJsonBody, sanitizeText } from "@/lib/http-security";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to submit a report" }, { status: 401 });
  }

  const limited = enforceRateLimit(req, {
    scope: "reports_submit",
    identifier: user.id,
    limit: 10,
    windowMs: 60 * 60 * 1000,
    userId: user.id,
  });
  if (limited) return limited;

  const parsedBody = await parseJsonBody(req, 8 * 1024);
  if (!parsedBody.ok) return parsedBody.response;

  const parsed = reportSchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid report" },
      { status: 400 }
    );
  }

  const db = readDb();
  let targetTitle = parsed.data.targetId;
  if (parsed.data.targetType === "material") {
    const mat = db.materials.find((m) => m.id === parsed.data.targetId);
    if (!mat) return NextResponse.json({ error: "Target material not found" }, { status: 404 });
    targetTitle = mat.title;
  } else if (parsed.data.targetType === "post") {
    const post = db.posts.find((p) => p.id === parsed.data.targetId);
    if (!post) return NextResponse.json({ error: "Target post not found" }, { status: 404 });
    targetTitle = post.title;
  }

  const report = {
    id: `rep-${crypto.randomUUID().slice(0, 8)}`,
    targetType: parsed.data.targetType,
    targetId: parsed.data.targetId,
    targetTitle,
    reason: sanitizeText(parsed.data.reason, 500),
    reporterId: user.id,
    reporterName: user.name,
    status: "open" as const,
    createdAt: new Date().toISOString(),
  };

  db.reports.unshift(report);
  writeDb(db);

  return NextResponse.json({ report, message: "Report submitted for admin review." }, { status: 201 });
}
