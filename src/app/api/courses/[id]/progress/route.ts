import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session-user";
import { readDb, writeDb } from "@/lib/store";
import { courseProgressSchema } from "@/lib/validation";
import { parseJsonBody } from "@/lib/http-security";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to track course progress." }, { status: 401 });
  }

  const limited = enforceRateLimit(req, {
    scope: "course_progress",
    identifier: user.id,
    limit: 60,
    windowMs: 15 * 60 * 1000,
    userId: user.id,
  });
  if (limited) return limited;

  const parsedBody = await parseJsonBody(req, 16 * 1024);
  if (!parsedBody.ok) return parsedBody.response;

  const parsed = courseProgressSchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid course progress action" },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  const db = readDb();
  const course = db.courses.find((c) => c.id === id);
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  let entry = db.courseProgress.find(
    (p) => p.userId === user.id && p.courseId === id
  );
  if (!entry) {
    entry = {
      userId: user.id,
      courseId: id,
      completedLessons: [],
      completedProjects: [],
      quizScore: null,
      quizPassed: false,
      updatedAt: new Date().toISOString(),
    };
    db.courseProgress.push(entry);
  }

  const action = parsed.data;
  if (action.action === "toggle_lesson") {
    const validLesson = course.lessons.some((l) => l.id === action.lessonId);
    if (!validLesson) {
      return NextResponse.json({ error: "Invalid lesson ID" }, { status: 400 });
    }
    entry.completedLessons = entry.completedLessons.includes(action.lessonId)
      ? entry.completedLessons.filter((x) => x !== action.lessonId)
      : [...entry.completedLessons, action.lessonId];
  } else if (action.action === "toggle_project") {
    const validProject = course.projects.some((p) => p.id === action.projectId);
    if (!validProject) {
      return NextResponse.json({ error: "Invalid project ID" }, { status: 400 });
    }
    entry.completedProjects = entry.completedProjects.includes(action.projectId)
      ? entry.completedProjects.filter((x) => x !== action.projectId)
      : [...entry.completedProjects, action.projectId];
  } else {
    let correct = 0;
    course.quiz.forEach((q, idx) => {
      if (action.answers[idx] === q.correctIndex) correct += 1;
    });
    const total = course.quiz.length || 1;
    const pct = Math.round((correct / total) * 100);
    entry.quizScore = pct;
    entry.quizPassed = pct >= 60;
  }

  entry.updatedAt = new Date().toISOString();
  writeDb(db);

  return NextResponse.json({ progress: entry });
}
