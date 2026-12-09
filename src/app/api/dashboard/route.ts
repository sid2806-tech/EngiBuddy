import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session-user";
import { readDb } from "@/lib/store";

export async function GET() {
  const user = await getCurrentUser();
  const db = readDb();

  const approved = db.materials.filter((m) => m.status === "approved");
  const popularPyqs = approved
    .filter((m) => m.materialType === "Question Papers" || m.materialType === "Solved Papers")
    .sort((a, b) => b.downloads - a.downloads)
    .slice(0, 4);

  const recentNotes = approved
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 4);

  const recommendedCourses = db.courses.slice(0, 3);
  const internships = db.internships.slice(0, 3);
  const activeAds =
    user && user.subscriptionTier !== "free"
      ? []
      : db.ads.filter((a) => a.active);

  return NextResponse.json({
    popularPyqs,
    recentNotes,
    recommendedCourses,
    internships,
    activeAds,
    upcomingExams: [
      {
        id: "ex-1",
        title: "SPPU In-Sem Examination",
        date: "2026-12-22",
        subject: user ? `${user.branch} Sem ${user.semester}` : "FE / SE / TE / BE",
      },
      {
        id: "ex-2",
        title: "SPPU End-Sem Theory Exam",
        date: "2027-01-18",
        subject: "All Engineering Branches",
      },
    ],
  });
}
