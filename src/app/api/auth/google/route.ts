import { NextResponse } from "next/server";
import { getSupabaseAnon, isSupabaseConfigured } from "@/lib/supabase";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function GET(req: Request) {
  const limited = enforceRateLimit(req, {
    scope: "auth_google",
    limit: 15,
    windowMs: 15 * 60 * 1000,
  });
  if (limited) return limited;

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        configured: false,
        error: "Google sign-in is currently unavailable.",
      },
      { status: 503 }
    );
  }

  const supabase = getSupabaseAnon();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const { data, error } = await supabase!.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${appUrl}/dashboard`,
    },
  });

  if (error || !data?.url) {
    return NextResponse.json(
      { error: "Could not initialize Google sign-in." },
      { status: 400 }
    );
  }

  return NextResponse.json({ url: data.url });
}
