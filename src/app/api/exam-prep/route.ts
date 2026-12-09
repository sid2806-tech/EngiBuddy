import { NextResponse } from "next/server";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/session-user";
import { readDb, writeDb } from "@/lib/store";
import {
  examAddQuestionSchema,
  examCreateSchema,
  examSubmitSchema,
} from "@/lib/validation";
import { parseJsonBody, sanitizeText } from "@/lib/http-security";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { logSecurityEvent } from "@/lib/security-log";

export async function GET() {
  const user = await getCurrentUser();
  const db = readDb();

  const myAttempts = user
    ? db.testAttempts.filter((a) => a.userId === user.id)
    : [];

  // Redact userId from public leaderboard entries
  const leaderboard = [...db.testAttempts]
    .sort((a, b) => b.accuracy - a.accuracy || b.score - a.score)
    .slice(0, 10)
    .map(({ userId: _uid, ...entry }) => {
      void _uid;
      return entry;
    });

  // Strip quiz answer keys from public test definitions
  const safeTests = db.mockTests.map((t) => ({
    ...t,
    questions: t.questions.map(({ correctIndex: _ci, explanation: _exp, ...q }) => {
      void _ci;
      void _exp;
      return q;
    }),
  }));

  return NextResponse.json({
    tests: safeTests,
    attempts: myAttempts,
    leaderboard,
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to submit mock tests." }, { status: 401 });
  }

  const limited = enforceRateLimit(req, {
    scope: "exam_prep",
    identifier: user.id,
    limit: 30,
    windowMs: 15 * 60 * 1000,
    userId: user.id,
  });
  if (limited) return limited;

  const parsedBody = await parseJsonBody<Record<string, unknown>>(req, 64 * 1024);
  if (!parsedBody.ok) return parsedBody.response;

  const body = parsedBody.data;
  const db = readDb();

  if (body.action === "create_test") {
    if (user.role !== "admin") {
      logSecurityEvent({
        type: "rbac_denied",
        ip: getClientIp(req),
        userId: user.id,
        path: "/api/exam-prep",
        detail: "Non-admin attempted to create mock test",
      });
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    const parsed = examCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid mock test data" },
        { status: 400 }
      );
    }
    const newTest = {
      id: `test-${crypto.randomUUID().slice(0, 8)}`,
      title: sanitizeText(parsed.data.title, 160),
      branch: parsed.data.branch as typeof db.mockTests[0]["branch"],
      semester: parsed.data.semester,
      subject: sanitizeText(parsed.data.subject, 120),
      unit: sanitizeText(parsed.data.unit, 60),
      durationMinutes: parsed.data.durationMinutes,
      isPremium: parsed.data.isPremium,
      questions: parsed.data.questions.map((q) => ({
        id: q.id || `mq-${crypto.randomUUID().slice(0, 6)}`,
        question: sanitizeText(q.question, 500),
        options: q.options.map((o) => sanitizeText(o, 200)),
        correctIndex: q.correctIndex,
        explanation: sanitizeText(q.explanation, 500),
      })),
      createdAt: new Date().toISOString(),
    };
    db.mockTests.unshift(newTest);
    writeDb(db);
    return NextResponse.json({ test: newTest }, { status: 201 });
  }

  if (body.action === "add_question") {
    if (user.role !== "admin") {
      logSecurityEvent({
        type: "rbac_denied",
        ip: getClientIp(req),
        userId: user.id,
        path: "/api/exam-prep",
        detail: "Non-admin attempted to add mock test question",
      });
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    const parsed = examAddQuestionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid question data" },
        { status: 400 }
      );
    }
    const test = db.mockTests.find((t) => t.id === parsed.data.testId);
    if (!test) {
      return NextResponse.json({ error: "Mock test not found" }, { status: 404 });
    }
    test.questions.push({
      id: `mq-${crypto.randomUUID().slice(0, 6)}`,
      question: sanitizeText(parsed.data.question, 500),
      options: parsed.data.options.map((o) => sanitizeText(o, 200)),
      correctIndex: parsed.data.correctIndex,
      explanation: sanitizeText(parsed.data.explanation, 500),
    });
    writeDb(db);
    return NextResponse.json({ test });
  }

  const parsedSubmit = examSubmitSchema.safeParse(body);
  if (!parsedSubmit.success) {
    return NextResponse.json(
      { error: parsedSubmit.error.issues[0]?.message || "Invalid submission" },
      { status: 400 }
    );
  }

  const test = db.mockTests.find((t) => t.id === parsedSubmit.data.testId);
  if (!test) {
    return NextResponse.json({ error: "Mock test not found" }, { status: 404 });
  }

  const answers = parsedSubmit.data.answers;
  let score = 0;
  const breakdown = test.questions.map((q, idx) => {
    const selected = answers[idx] ?? -1;
    const isCorrect = selected === q.correctIndex;
    if (isCorrect) score += 1;
    return {
      questionId: q.id,
      question: q.question,
      selected,
      correctIndex: q.correctIndex,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const total = test.questions.length || 1;
  const accuracy = Math.round((score / total) * 100);

  const attempt = {
    id: `att-${crypto.randomUUID().slice(0, 8)}`,
    testId: test.id,
    testTitle: test.title,
    userId: user.id,
    userName: user.name,
    branch: user.branch,
    score,
    total: test.questions.length,
    accuracy,
    createdAt: new Date().toISOString(),
  };

  db.testAttempts.unshift(attempt);
  writeDb(db);

  return NextResponse.json({ attempt, breakdown });
}
