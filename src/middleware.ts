import { NextResponse, type NextRequest } from "next/server";
import { isTrustedOrigin } from "@/lib/csrf";

const STATE_CHANGING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (!pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  const host = req.headers.get("host");
  const origin = req.headers.get("origin");
  const referer = req.headers.get("referer");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;

  // Strict CORS preflight handling
  if (req.method === "OPTIONS") {
    if (!origin || !isTrustedOrigin(origin, host, appUrl)) {
      return NextResponse.json({ error: "Origin not allowed" }, { status: 403 });
    }
    return new NextResponse(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Credentials": "true",
        Vary: "Origin",
      },
    });
  }

  // CSRF Origin / Referer defense-in-depth for mutating API requests
  if (STATE_CHANGING_METHODS.has(req.method)) {
    const sourceOrigin = origin || referer;
    if (sourceOrigin && !isTrustedOrigin(sourceOrigin, host, appUrl)) {
      console.warn(
        `[SECURITY:csrf_blocked] path=${pathname} method=${req.method} origin=${sourceOrigin}`
      );
      return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
    }
  }

  const res = NextResponse.next();
  if (origin && isTrustedOrigin(origin, host, appUrl)) {
    res.headers.set("Access-Control-Allow-Origin", origin);
    res.headers.set("Access-Control-Allow-Credentials", "true");
    res.headers.set("Vary", "Origin");
  }
  return res;
}

export const config = {
  matcher: ["/api/:path*"],
};
