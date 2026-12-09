import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session-user";
import { readDb, writeDb } from "@/lib/store";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to bookmark materials" }, { status: 401 });
  }

  const limited = enforceRateLimit(req, {
    scope: "material_bookmark",
    identifier: user.id,
    limit: 60,
    windowMs: 15 * 60 * 1000,
    userId: user.id,
  });
  if (limited) return limited;

  const { id } = await context.params;
  const db = readDb();
  const exists = db.materials.some((m) => m.id === id && m.status === "approved");
  if (!exists) {
    return NextResponse.json({ error: "Material not found" }, { status: 404 });
  }

  const current = db.bookmarks[user.id] || [];
  const has = current.includes(id);
  db.bookmarks[user.id] = has
    ? current.filter((item) => item !== id)
    : [...current, id];
  writeDb(db);

  return NextResponse.json({
    bookmarked: !has,
    bookmarks: db.bookmarks[user.id],
  });
}
