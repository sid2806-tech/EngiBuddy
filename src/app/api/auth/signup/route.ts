import { NextResponse } from "next/server";
import crypto from "crypto";
import { signupSchema } from "@/lib/validation";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { readDb, sanitizeUser, writeDb } from "@/lib/store";
import { getSupabaseAnon, isSupabaseConfigured } from "@/lib/supabase";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { parseJsonBody, sanitizeText } from "@/lib/http-security";
import { logSecurityEvent } from "@/lib/security-log";

export async function POST(req: Request) {
  const limited = enforceRateLimit(req, {
    scope: "auth_signup",
    limit: 5,
    windowMs: 60 * 60 * 1000,
  });
  if (limited) return limited;

  const parsedBody = await parseJsonBody(req, 16 * 1024);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = signupSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid signup details" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const db = readDb();

    if (db.users.some((u) => u.email.toLowerCase() === data.email)) {
      logSecurityEvent({
        type: "auth_failure",
        ip: getClientIp(req),
        path: "/api/auth/signup",
        detail: "Signup attempted for existing email",
      });
      return NextResponse.json(
        { error: "Unable to create account with the provided details." },
        { status: 400 }
      );
    }

    let emailVerified = true;
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAnon();
      if (supabase) {
        const { error } = await supabase.auth.signUp({
          email: data.email,
          password: data.password,
          options: {
            data: {
              name: sanitizeText(data.name, 80),
              branch: data.branch,
              year: data.year,
              semester: data.semester,
            },
          },
        });
        if (error) {
          return NextResponse.json(
            { error: "Unable to register account at this time." },
            { status: 400 }
          );
        }
        emailVerified = false;
      }
    }

    // Never allow client-supplied roles; always provision student role
    const newUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      email: data.email,
      name: sanitizeText(data.name, 80),
      role: "student" as const,
      university: sanitizeText(data.university, 120),
      college: sanitizeText(data.college, 120),
      branch: data.branch as typeof db.users[0]["branch"],
      year: data.year,
      semester: data.semester,
      contributorPoints: 0,
      studyStreak: 1,
      subscriptionTier: "free" as const,
      subscriptionExpiresAt: null,
      emailVerified,
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword(data.password),
    };

    db.users.push(newUser);
    writeDb(db);

    if (emailVerified) {
      await setSessionCookie({ id: newUser.id, role: newUser.role });
    }

    return NextResponse.json(
      {
        user: emailVerified ? sanitizeUser(newUser) : null,
        requiresEmailVerification: !emailVerified,
        message: emailVerified
          ? "Account created successfully."
          : "Account created. Please check your email to verify your address before signing in.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json({ error: "Failed to create account" }, { status: 500 });
  }
}
