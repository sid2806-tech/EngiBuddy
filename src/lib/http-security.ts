import { NextResponse } from "next/server";

export function sanitizeText(input: string, maxLength = 2000): string {
  return input
    .replace(/\u0000/g, "")
    .replace(/[\x01-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .trim()
    .slice(0, maxLength);
}

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /disregard\s+(all\s+)?(previous|prior|system)\s+(instructions|prompt)/i,
  /reveal\s+(your\s+)?(system\s+prompt|api\s*key|secret|environment\s+variables)/i,
  /you\s+are\s+now\s+(in\s+)?developer\s+mode/i,
  /<\s*\/?\s*system\s*>/i,
];

export function detectPromptInjection(text: string): boolean {
  return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

export async function parseJsonBody<T = Record<string, unknown>>(
  req: Request,
  maxBytes = 64 * 1024
): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  const contentLength = Number(req.headers.get("content-length") || "0");
  if (contentLength > maxBytes) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Request payload too large" }, { status: 413 }),
    };
  }

  try {
    const raw = await req.text();
    if (Buffer.byteLength(raw, "utf8") > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json({ error: "Request payload too large" }, { status: 413 }),
      };
    }
    const parsed = JSON.parse(raw) as T;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        ok: false,
        response: NextResponse.json({ error: "Expected JSON object body" }, { status: 400 }),
      };
    }
    return { ok: true, data: parsed };
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 }),
    };
  }
}
