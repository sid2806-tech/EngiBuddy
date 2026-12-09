import { NextResponse } from "next/server";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/session-user";
import { readDb, sanitizeUser, writeDb } from "@/lib/store";
import { CONTRIBUTOR_POINTS_PER_APPROVAL } from "@/lib/constants";
import { adminActionSchema } from "@/lib/validation";
import { parseJsonBody, sanitizeText } from "@/lib/http-security";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { logSecurityEvent } from "@/lib/security-log";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    logSecurityEvent({
      type: "rbac_denied",
      ip: getClientIp(req),
      userId: user?.id,
      path: "/api/admin",
      detail: "Unauthorized GET /api/admin attempt",
    });
    return NextResponse.json({ error: "Admin role required" }, { status: 403 });
  }

  const db = readDb();
  const totalRevenueInr = db.payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amountInr, 0);

  return NextResponse.json({
    stats: {
      totalStudents: db.users.filter((u) => u.role === "student").length,
      totalMaterials: db.materials.length,
      pendingMaterials: db.materials.filter((m) => m.status === "pending").length,
      totalCourses: db.courses.length,
      totalCertificates: db.certificates.length,
      totalInternships: db.internships.length,
      openReports: db.reports.filter((r) => r.status === "open").length,
      totalRevenueInr,
    },
    materials: db.materials,
    students: db.users.map(sanitizeUser),
    reports: db.reports,
    courses: db.courses,
    internships: db.internships,
    certificates: db.certificates,
    payments: db.payments,
    ads: db.ads,
    mockTests: db.mockTests,
  });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    logSecurityEvent({
      type: "rbac_denied",
      ip: getClientIp(req),
      userId: user?.id,
      path: "/api/admin",
      detail: "Unauthorized PATCH /api/admin attempt",
    });
    return NextResponse.json({ error: "Admin role required" }, { status: 403 });
  }

  const limited = enforceRateLimit(req, {
    scope: "admin_patch",
    identifier: user.id,
    limit: 60,
    windowMs: 5 * 60 * 1000,
    userId: user.id,
  });
  if (limited) return limited;

  const parsedBody = await parseJsonBody(req, 32 * 1024);
  if (!parsedBody.ok) return parsedBody.response;

  const parsed = adminActionSchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid admin action" },
      { status: 400 }
    );
  }

  const action = parsed.data;
  const db = readDb();

  if (action.action === "review_material") {
    const mat = db.materials.find((m) => m.id === action.materialId);
    if (!mat) {
      return NextResponse.json({ error: "Material not found" }, { status: 404 });
    }
    const previousStatus = mat.status;
    mat.status = action.status;
    mat.reviewNote = action.reviewNote ? sanitizeText(action.reviewNote, 400) : undefined;

    if (previousStatus !== "approved" && action.status === "approved") {
      const uploader = db.users.find((u) => u.id === mat.uploaderId);
      if (uploader) {
        uploader.contributorPoints += CONTRIBUTOR_POINTS_PER_APPROVAL;
      }
    }

    writeDb(db);
    return NextResponse.json({ material: mat });
  }

  if (action.action === "delete_material") {
    const idx = db.materials.findIndex((m) => m.id === action.materialId);
    if (idx === -1) {
      return NextResponse.json({ error: "Material not found" }, { status: 404 });
    }
    db.materials.splice(idx, 1);
    writeDb(db);
    return NextResponse.json({ ok: true });
  }

  if (action.action === "resolve_report") {
    const rep = db.reports.find((r) => r.id === action.reportId);
    if (!rep) return NextResponse.json({ error: "Report not found" }, { status: 404 });
    rep.status = action.status;
    writeDb(db);
    return NextResponse.json({ report: rep });
  }

  if (action.action === "toggle_ad") {
    const ad = db.ads.find((a) => a.id === action.adId);
    if (!ad) return NextResponse.json({ error: "Ad not found" }, { status: 404 });
    ad.active = !ad.active;
    writeDb(db);
    return NextResponse.json({ ad });
  }

  if (action.action === "create_ad") {
    const ad = {
      id: `ad-${crypto.randomUUID().slice(0, 6)}`,
      title: sanitizeText(action.title, 200),
      sponsor: sanitizeText(action.sponsor, 100),
      ctaText: sanitizeText(action.ctaText, 40),
      targetUrl: action.targetUrl,
      placement: action.placement,
      active: true,
      createdAt: new Date().toISOString(),
    };
    db.ads.unshift(ad);
    writeDb(db);
    return NextResponse.json({ ad }, { status: 201 });
  }

  if (action.action === "create_course") {
    const newCourse = {
      id: `crs-${crypto.randomUUID().slice(0, 8)}`,
      title: sanitizeText(action.title, 160),
      category: sanitizeText(action.category, 80),
      instructor: sanitizeText(action.instructor, 80),
      duration: sanitizeText(action.duration, 40),
      level: action.level,
      certificatePriceInr: (action.level === "Advanced"
        ? 199
        : action.level === "Intermediate"
          ? 149
          : 99) as 99 | 149 | 199,
      description: sanitizeText(action.description, 600),
      thumbnailTheme: "blue" as const,
      isDemo: false,
      lessons: [
        {
          id: `les-${crypto.randomUUID().slice(0, 6)}`,
          title: sanitizeText(action.lessonTitle || "1. Course Introduction & Setup", 160),
          duration: "15:00",
          videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
          summary: "Core concepts and hands-on walkthrough.",
        },
      ],
      projects: [
        {
          id: `prj-${crypto.randomUUID().slice(0, 6)}`,
          title: "Capstone Mini Project",
          description: "Apply the concepts learned in this course.",
          deliverable: "Project summary",
        },
      ],
      quiz: [
        {
          id: `qz-${crypto.randomUUID().slice(0, 6)}`,
          question: "Have you completed the core practical steps of this module?",
          options: ["Yes, verified", "Not yet"],
          correctIndex: 0,
          explanation: "Complete the hands-on steps before claiming your certificate.",
        },
      ],
    };
    db.courses.unshift(newCourse);
    writeDb(db);
    return NextResponse.json({ course: newCourse }, { status: 201 });
  }

  return NextResponse.json({ error: "Unknown admin action" }, { status: 400 });
}
