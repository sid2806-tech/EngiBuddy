import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session-user";
import { readDb } from "@/lib/store";

export async function GET() {
  const user = await getCurrentUser();
  const db = readDb();

  const progress = user
    ? db.courseProgress.filter((p) => p.userId === user.id)
    : [];
  const certificates = user
    ? db.certificates.filter((c) => c.userId === user.id)
    : [];

  // Strip quiz answer keys and explanations before sending to clients
  const safeCourses = db.courses.map((course) => ({
    ...course,
    quiz: course.quiz.map(({ correctIndex: _ci, explanation: _exp, ...q }) => {
      void _ci;
      void _exp;
      return q;
    }),
  }));

  return NextResponse.json({
    courses: safeCourses,
    progress,
    certificates,
  });
}
