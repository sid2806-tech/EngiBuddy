import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validation";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { readDb, sanitizeUser } from "@/lib/store";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { parseJsonBody } from "@/lib/http-security";
import { logSecurityEvent } from "@/lib/security-log";
import { isSupabaseConfigured } from "@/lib/supabase";

export async function POST(req: Request) {
  const limited = enforceRateLimit(req, {
    scope: "auth_login_ip",
    limit: 20,
    windowMs: 15 * 60 * 1000,
  });
  if (limited) return limited;

  const parsedBody = await parseJsonBody(req, 16 * 1024);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = loginSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials" },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const perAccountLimit = enforceRateLimit(req, {
      scope: "auth_login_account",
      identifier: `${getClientIp(req)}:${email}`,
      limit: 8,
      windowMs: 15 * 60 * 1000,
    });
    if (perAccountLimit) return perAccountLimit;

    const db = readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email);

    if (!user || !verifyPassword(password, user.passwordHash)) {
      logSecurityEvent({
        type: "auth_failure",
        ip: getClientIp(req),
        path: "/api/auth/login",
        detail: `Failed login attempt for email=${email}`,
      });
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    if (isSupabaseConfigured() && !user.emailVerified) {
      return NextResponse.json(
        { error: "Please verify your email address before signing in." },
        { status: 403 }
      );
    }

    await setSessionCookie({ id: user.id, role: user.role });
    logSecurityEvent({
      type: "auth_success",
      ip: getClientIp(req),
      userId: user.id,
      path: "/api/auth/login",
      detail: `Authenticated role=${user.role}`,
    });

    return NextResponse.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
