import { NextResponse } from "next/server";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/session-user";
import { readDb, writeDb } from "@/lib/store";
import { internshipCreateSchema } from "@/lib/validation";
import { parseJsonBody, sanitizeText } from "@/lib/http-security";
import { getClientIp } from "@/lib/rate-limit";
import { logSecurityEvent } from "@/lib/security-log";

export async function GET() {
  const user = await getCurrentUser();
  const db = readDb();

  const actions = user
    ? db.internshipActions.filter((a) => a.userId === user.id)
    : [];

  return NextResponse.json({
    internships: db.internships,
    actions,
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    logSecurityEvent({
      type: "rbac_denied",
      ip: getClientIp(req),
      userId: user?.id,
      path: "/api/internships",
      detail: "Non-admin attempted to create internship",
    });
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const parsedBody = await parseJsonBody(req, 16 * 1024);
  if (!parsedBody.ok) return parsedBody.response;

  const parsed = internshipCreateSchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid internship data" },
      { status: 400 }
    );
  }

  const db = readDb();
  const item = {
    id: `int-${crypto.randomUUID().slice(0, 8)}`,
    company: sanitizeText(parsed.data.company, 120),
    title: sanitizeText(parsed.data.title, 140),
    skills: parsed.data.skills.map((s) => sanitizeText(s, 50)),
    duration: sanitizeText(parsed.data.duration, 60),
    stipendType: parsed.data.stipendType,
    stipendAmount: parsed.data.stipendAmount
      ? sanitizeText(parsed.data.stipendAmount, 60)
      : undefined,
    workMode: parsed.data.workMode,
    location: sanitizeText(parsed.data.location, 100),
    deadline: sanitizeText(parsed.data.deadline, 30),
    description: sanitizeText(parsed.data.description, 1000),
    isDemo: parsed.data.isDemo,
    createdAt: new Date().toISOString(),
  };

  db.internships.unshift(item);
  writeDb(db);
  return NextResponse.json({ internship: item }, { status: 201 });
}
