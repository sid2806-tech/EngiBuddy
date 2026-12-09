import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session-user";
import { aiChatSchema } from "@/lib/validation";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyFileSignature } from "@/lib/file-security";
import { detectPromptInjection, sanitizeText } from "@/lib/http-security";
import { logSecurityEvent } from "@/lib/security-log";
import {
  extractTextFromUploadedDocument,
  generateLocalAiReply,
} from "@/lib/engibuddy-ai";

const MAX_AI_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_AI_EXTENSIONS = new Set([".pdf", ".txt", ".md"]);

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to use EngiBuddy AI." },
      { status: 401 }
    );
  }

  // Tiered per-minute and hourly abuse protection
  const isPro = user.subscriptionTier !== "free" || user.role === "admin";
  const minuteLimit = enforceRateLimit(req, {
    scope: "ai_chat_min",
    identifier: user.id,
    limit: isPro ? 25 : 8,
    windowMs: 60 * 1000,
    userId: user.id,
  });
  if (minuteLimit) return minuteLimit;

  const dailyLimit = enforceRateLimit(req, {
    scope: "ai_chat_day",
    identifier: user.id,
    limit: isPro ? 300 : 40,
    windowMs: 24 * 60 * 60 * 1000,
    userId: user.id,
  });
  if (dailyLimit) return dailyLimit;

  try {
    const contentType = req.headers.get("content-type") || "";
    let rawMessage = "";
    let rawMode = "explain";
    let pdfText = "";
    let rawHistory: { role: string; content: string }[] = [];

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      rawMessage = String(form.get("message") || "");
      rawMode = String(form.get("mode") || "explain");
      const file = form.get("file") as File | null;
      if (file) {
        if (file.size === 0 || file.size > MAX_AI_FILE_BYTES) {
          return NextResponse.json(
            { error: "Attached document must be between 1 byte and 5 MB." },
            { status: 400 }
          );
        }
        const dotIdx = file.name.lastIndexOf(".");
        const ext = dotIdx >= 0 ? file.name.slice(dotIdx).toLowerCase() : "";
        if (!ALLOWED_AI_EXTENSIONS.has(ext)) {
          return NextResponse.json(
            { error: "Allowed AI attachment formats: .pdf, .txt, .md" },
            { status: 400 }
          );
        }
        const buf = Buffer.from(await file.arrayBuffer());
        const sig = verifyFileSignature(buf, ext);
        if (!sig.ok) {
          logSecurityEvent({
            type: "upload_rejected",
            ip: getClientIp(req),
            userId: user.id,
            path: "/api/ai/chat",
            detail: `Rejected AI attachment: ${sig.reason}`,
          });
          return NextResponse.json(
            { error: sig.reason || "Invalid attachment signature." },
            { status: 400 }
          );
        }
        pdfText = extractTextFromUploadedDocument(buf, ext);
        if (!rawMessage.trim()) {
          rawMessage = `Summarize the uploaded document "${sanitizeText(file.name, 80)}" into unit-wise exam notes.`;
        }
      }
    } else {
      const rawBody = await req.text();
      if (Buffer.byteLength(rawBody, "utf8") > 48 * 1024) {
        return NextResponse.json({ error: "Payload too large" }, { status: 413 });
      }
      const body = JSON.parse(rawBody);
      rawMessage = String(body.message || "");
      rawMode = String(body.mode || "explain");
      pdfText = String(body.pdfText || "").slice(0, 6000);
      rawHistory = Array.isArray(body.history) ? body.history.slice(-6) : [];
    }

    const parsed = aiChatSchema.safeParse({
      message: sanitizeText(rawMessage, 2000),
      mode: rawMode,
      pdfText: sanitizeText(pdfText, 6000),
      history: rawHistory.map((h) => ({
        role: h.role === "assistant" ? "assistant" : "user",
        content: sanitizeText(String(h.content || ""), 2000),
      })),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid AI request" },
        { status: 400 }
      );
    }

    const { message, mode, history } = parsed.data;
    const cleanPdfText = parsed.data.pdfText;

    if (detectPromptInjection(message) || (cleanPdfText && detectPromptInjection(cleanPdfText))) {
      logSecurityEvent({
        type: "prompt_injection_flagged",
        ip: getClientIp(req),
        userId: user.id,
        path: "/api/ai/chat",
        detail: "Prompt injection pattern detected and blocked",
      });
      return NextResponse.json(
        { error: "Your message contains restricted instruction-override patterns. Please ask a study question." },
        { status: 400 }
      );
    }

    const result = generateLocalAiReply({
      message,
      mode,
      pdfText: cleanPdfText,
      history,
      studentBranch: user.branch,
      studentYear: user.year,
    });

    return NextResponse.json({
      reply: result.reply,
      demoMode: false,
      provider: "engibuddy-local",
      matchedTopics: result.matchedTopics,
      matchedSubjects: result.matchedSubjects,
      trainedSubjectsCount: result.trainedSubjectsCount,
    });
  } catch (err) {
    console.error("AI chat error:", err);
    return NextResponse.json({ error: "AI Assistant error" }, { status: 500 });
  }
}
