"use client";

import React, { useEffect, useState } from "react";
import { Award, CheckCircle2, Clock, Flame, Play, Trophy, XCircle } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/context/AppContext";
import type { MockTest, TestAttempt } from "@/types";

interface BreakdownItem {
  questionId: string;
  question: string;
  selected: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

export default function ExamPrepPage() {
  const { user, toast } = useApp();
  const [tests, setTests] = useState<MockTest[]>([]);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [leaderboard, setLeaderboard] = useState<TestAttempt[]>([]);
  const [activeTest, setActiveTest] = useState<MockTest | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [result, setResult] = useState<{
    attempt: TestAttempt;
    breakdown: BreakdownItem[];
  } | null>(null);

  const loadData = async () => {
    const res = await fetch("/api/exam-prep");
    if (res.ok) {
      const d = await res.json();
      setTests(d.tests || []);
      setAttempts(d.attempts || []);
      setLeaderboard(d.leaderboard || []);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!activeTest || result || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeTest, result, secondsLeft]);

  const startTest = (t: MockTest) => {
    setActiveTest(t);
    setAnswers(new Array(t.questions.length).fill(-1));
    setSecondsLeft(t.durationMinutes * 60);
    setResult(null);
  };

  const submitTest = async () => {
    if (!activeTest) return;
    if (!user) {
      toast("Sign in to submit mock tests and appear on the leaderboard.", "info");
      return;
    }
    const res = await fetch("/api/exam-prep", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ testId: activeTest.id, answers }),
    });
    const data = await res.json();
    if (res.ok) {
      setResult(data);
      await loadData();
      toast(`Submitted! Score: ${data.attempt.score}/${data.attempt.total}`, "success");
    }
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            SPPU Exam Preparation & Mock Tests
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Practice unit-wise MCQs, timed mock tests, repeated PYQ analysis, and track scores.
          </p>
        </div>

        {/* Active Test Runner */}
        {activeTest && (
          <div className="rounded-3xl border border-blue-200 bg-white p-6 shadow-sm dark:border-blue-900/60 dark:bg-slate-900">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-extrabold">{activeTest.title}</h2>
                <p className="text-xs text-slate-500">
                  {activeTest.branch} Sem {activeTest.semester} • {activeTest.questions.length}{" "}
                  Questions
                </p>
              </div>
              <div className="flex items-center gap-3">
                {!result && (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-orange-50 px-3 py-1.5 text-sm font-bold text-orange-600">
                    <Clock className="h-4 w-4" />
                    {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
                  </span>
                )}
                <button
                  onClick={() => setActiveTest(null)}
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold dark:border-slate-700"
                >
                  Exit
                </button>
              </div>
            </div>

            {result ? (
              <div className="space-y-4">
                <div className="rounded-2xl bg-blue-50 p-4 dark:bg-blue-950/40">
                  <p className="text-base font-extrabold text-blue-800 dark:text-blue-200">
                    Result: {result.attempt.score} / {result.attempt.total} (
                    {result.attempt.accuracy}%)
                  </p>
                </div>
                {result.breakdown.map((b, idx) => (
                  <div
                    key={b.questionId}
                    className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold">
                        {idx + 1}. {b.question}
                      </p>
                      {b.isCorrect ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                      ) : (
                        <XCircle className="h-5 w-5 shrink-0 text-red-500" />
                      )}
                    </div>
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                      <strong>Explanation:</strong> {b.explanation}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-5">
                {activeTest.questions.map((q, qIdx) => (
                  <div key={q.id} className="space-y-2">
                    <p className="text-sm font-bold">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => (
                        <button
                          key={opt}
                          onClick={() => {
                            const next = [...answers];
                            next[qIdx] = optIdx;
                            setAnswers(next);
                          }}
                          className={`rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                            answers[qIdx] === optIdx
                              ? "border-blue-600 bg-blue-50 font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-200"
                              : "border-slate-200 hover:bg-slate-50 dark:border-slate-700"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                <button
                  onClick={submitTest}
                  className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
                >
                  Submit Mock Test
                </button>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Mock Tests & Repeated Analysis */}
          <div className="space-y-6 lg:col-span-2">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {tests.map((t) => (
                <div
                  key={t.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                      {t.branch} Sem {t.semester} • {t.unit}
                    </span>
                    <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                      {t.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {t.questions.length} MCQs • {t.durationMinutes} mins timed
                    </p>
                  </div>
                  <button
                    onClick={() => startTest(t)}
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    <Play className="h-3.5 w-3.5" /> Start Timed Mock Test
                  </button>
                </div>
              ))}
            </div>

            {/* Repeated Question Analysis */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold">
                <Flame className="h-4 w-4 text-orange-500" />
                Repeated Question & High-Weightage Analysis
              </h2>
              <div className="space-y-2.5 text-xs">
                {[
                  {
                    topic: "FDS: Fast Transpose & Sparse Matrix Complexity",
                    freq: "Asked 4 times (2022–2024)",
                    marks: "6 Marks",
                  },
                  {
                    topic: "DBMS: BCNF Decomposition & Canonical Cover",
                    freq: "Asked 5 times (2021–2024)",
                    marks: "7 Marks",
                  },
                  {
                    topic: "CN: IPv4 CIDR Subnetting Numericals",
                    freq: "Asked 4 times (2022–2024)",
                    marks: "6 Marks",
                  },
                ].map((row) => (
                  <div
                    key={row.topic}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60"
                  >
                    <span className="font-bold text-slate-800 dark:text-slate-100">
                      {row.topic}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-orange-100 px-2 py-0.5 font-semibold text-orange-700">
                        {row.freq}
                      </span>
                      <span className="rounded bg-blue-100 px-2 py-0.5 font-semibold text-blue-700">
                        {row.marks}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: My Marks & Leaderboard */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold">
                <Trophy className="h-4 w-4 text-orange-500" />
                Leaderboard
              </h2>
              <div className="space-y-2">
                {leaderboard.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60"
                  >
                    <span className="font-bold">
                      #{idx + 1} {entry.userName}
                    </span>
                    <span className="font-bold text-blue-600">
                      {entry.accuracy}% ({entry.score}/{entry.total})
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold">
                <Award className="h-4 w-4 text-blue-600" />
                My Recent Scores
              </h2>
              {attempts.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Attempt a mock test to track your marks here.
                </p>
              ) : (
                <div className="space-y-2">
                  {attempts.slice(0, 5).map((a) => (
                    <div
                      key={a.id}
                      className="rounded-xl border border-slate-100 p-2.5 text-xs dark:border-slate-800"
                    >
                      <p className="font-bold">{a.testTitle}</p>
                      <p className="text-slate-500">
                        Score: {a.score}/{a.total} ({a.accuracy}%)
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
