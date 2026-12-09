import { NextResponse } from "next/server";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/session-user";
import { readDb, writeDb } from "@/lib/store";
import { syllabusCreateSchema } from "@/lib/validation";
import { parseJsonBody, sanitizeText } from "@/lib/http-security";
import { getClientIp } from "@/lib/rate-limit";
import { logSecurityEvent } from "@/lib/security-log";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const year = searchParams.get("year");
  const branch = searchParams.get("branch");
  const semester = searchParams.get("semester");

  const db = readDb();
  let subjects = db.syllabus;

  if (year && year !== "All") subjects = subjects.filter((s) => s.year === year);
  if (branch && branch !== "All") subjects = subjects.filter((s) => s.branch === branch);
  if (semester && semester !== "All") {
    subjects = subjects.filter((s) => s.semester === Number(semester));
  }

  return NextResponse.json({ subjects });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    logSecurityEvent({
      type: "rbac_denied",
      ip: getClientIp(req),
      userId: user?.id,
      path: "/api/syllabus",
      detail: "Non-admin attempted to create syllabus subject",
    });
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const parsedBody = await parseJsonBody(req, 32 * 1024);
  if (!parsedBody.ok) return parsedBody.response;

  const parsed = syllabusCreateSchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid syllabus subject data" },
      { status: 400 }
    );
  }

  const db = readDb();
  const newSubject = {
    id: `syl-${crypto.randomUUID().slice(0, 8)}`,
    university: "SPPU",
    pattern: sanitizeText(parsed.data.pattern, 80),
    year: parsed.data.year,
    branch: parsed.data.branch as typeof db.syllabus[0]["branch"],
    semester: parsed.data.semester,
    code: sanitizeText(parsed.data.code, 20),
    name: sanitizeText(parsed.data.name, 160),
    credits: parsed.data.credits,
    units: parsed.data.units.map((u) => ({
      unitNumber: u.unitNumber,
      title: sanitizeText(u.title, 160),
      hours: u.hours,
      topics: u.topics.map((t) => sanitizeText(t, 200)),
      importantTopics: u.importantTopics.map((t) => sanitizeText(t, 200)),
      pyqYears: u.pyqYears.map((y) => sanitizeText(y, 40)),
    })),
    isSample: false,
  };

  db.syllabus.push(newSubject);
  writeDb(db);
  return NextResponse.json({ subject: newSubject }, { status: 201 });
}
