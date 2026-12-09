import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session-user";
import { readDb, sanitizeUser, writeDb } from "@/lib/store";
import { profileUpdateSchema } from "@/lib/validation";
import { parseJsonBody, sanitizeText } from "@/lib/http-security";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { logSecurityEvent } from "@/lib/security-log";

const PRIVILEGED_FIELDS = [
  "role",
  "contributorPoints",
  "studyStreak",
  "subscriptionTier",
  "subscriptionExpiresAt",
  "emailVerified",
  "id",
  "email",
];

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  const db = readDb();
  const bookmarks = db.bookmarks[user.id] || [];
  return NextResponse.json({ user, bookmarks });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = enforceRateLimit(req, {
    scope: "profile_update",
    identifier: user.id,
    limit: 20,
    windowMs: 15 * 60 * 1000,
    userId: user.id,
  });
  if (limited) return limited;

  const parsedBody = await parseJsonBody<Record<string, unknown>>(req, 16 * 1024);
  if (!parsedBody.ok) return parsedBody.response;

  const attemptedPrivileged = PRIVILEGED_FIELDS.filter(
    (field) => field in parsedBody.data
  );
  if (attemptedPrivileged.length > 0) {
    logSecurityEvent({
      type: "privilege_escalation_attempt",
      ip: getClientIp(req),
      userId: user.id,
      path: "/api/auth/me",
      detail: `Attempted to modify privileged fields: ${attemptedPrivileged.join(", ")}`,
    });
    return NextResponse.json(
      { error: "Modifying privileged account attributes is not allowed." },
      { status: 403 }
    );
  }

  try {
    const parsed = profileUpdateSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile data" },
        { status: 400 }
      );
    }

    const db = readDb();
    const target = db.users.find((u) => u.id === user.id);
    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const updates = parsed.data;
    if (updates.name !== undefined) target.name = sanitizeText(updates.name, 80);
    if (updates.university !== undefined) target.university = sanitizeText(updates.university, 120);
    if (updates.college !== undefined) target.college = sanitizeText(updates.college, 120);
    if (updates.branch !== undefined) target.branch = updates.branch as typeof target.branch;
    if (updates.year !== undefined) target.year = updates.year;
    if (updates.semester !== undefined) target.semester = updates.semester;

    writeDb(db);
    return NextResponse.json({ user: sanitizeUser(target) });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
