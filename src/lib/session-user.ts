import { getSessionPayload } from "@/lib/auth";
import { readDb, sanitizeUser } from "@/lib/store";
import type { UserProfile } from "@/types";

export async function getCurrentUser(): Promise<UserProfile | null> {
  const payload = await getSessionPayload();
  if (!payload) return null;
  const db = readDb();
  const user = db.users.find((u) => u.id === payload.userId);
  if (!user) return null;
  // Invalidate stale session if account role was changed server-side
  if (user.role !== payload.role) return null;
  return sanitizeUser(user);
}

export async function requireUser(): Promise<UserProfile> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

export async function requireAdmin(): Promise<UserProfile> {
  const user = await requireUser();
  if (user.role !== "admin") {
    throw new Error("FORBIDDEN");
  }
  return user;
}
