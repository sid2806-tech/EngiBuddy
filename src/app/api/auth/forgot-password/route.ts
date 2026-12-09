import { NextResponse } from "next/server";
import { getSupabaseAnon, isSupabaseConfigured } from "@/lib/supabase";
import { forgotPasswordSchema } from "@/lib/validation";
import { enforceRateLimit } from "@/lib/rate-limit";
import { parseJsonBody } from "@/lib/http-security";

export async function POST(req: Request) {
  const limited = enforceRateLimit(req, {
    scope: "auth_forgot",
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });
  if (limited) return limited;

  const parsedBody = await parseJsonBody(req, 8 * 1024);
  if (!parsedBody.ok) return parsedBody.response;

  const parsed = forgotPasswordSchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  }

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAnon();
    if (supabase) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      await supabase.auth.resetPasswordForEmail(parsed.data.email, {
        redirectTo: `${appUrl}/auth?mode=reset`,
      });
    }
  }

  // Uniform response prevents user email enumeration
  return NextResponse.json({
    message: "If an account exists for this email, a password reset link has been sent.",
  });
}
