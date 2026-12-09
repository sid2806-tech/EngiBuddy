import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session-user";
import { readDb, writeDb } from "@/lib/store";
import { internshipActionSchema } from "@/lib/validation";
import { parseJsonBody } from "@/lib/http-security";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to save or apply for internships" }, { status: 401 });
  }

  const limited = enforceRateLimit(req, {
    scope: "internship_action",
    identifier: user.id,
    limit: 30,
    windowMs: 15 * 60 * 1000,
    userId: user.id,
  });
  if (limited) return limited;

  const parsedBody = await parseJsonBody(req, 4 * 1024);
  if (!parsedBody.ok) return parsedBody.response;

  const parsed = internshipActionSchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid internship action" },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  const db = readDb();

  const internship = db.internships.find((i) => i.id === id);
  if (!internship) {
    return NextResponse.json({ error: "Internship not found" }, { status: 404 });
  }

  let action = db.internshipActions.find(
    (a) => a.userId === user.id && a.internshipId === id
  );
  if (!action) {
    action = {
      userId: user.id,
      internshipId: id,
      saved: false,
      applied: false,
    };
    db.internshipActions.push(action);
  }

  if (parsed.data.type === "save") {
    action.saved = !action.saved;
  } else {
    action.applied = true;
    action.appliedAt = new Date().toISOString();
  }

  writeDb(db);
  return NextResponse.json({ action });
}
