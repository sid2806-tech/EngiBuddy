"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  PlayCircle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CardGridSkeleton } from "@/components/LoadingSkeleton";
import { useApp } from "@/context/AppContext";
import { COURSE_CATEGORIES } from "@/lib/constants";
import type { Certificate, Course, CourseProgress } from "@/types";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function InternshipHubContent() {
  const searchParams = useSearchParams();
  const { user, toast } = useApp();

  const [courses, setCourses] = useState<Course[]>([]);
  const [progressList, setProgressList] = useState<CourseProgress[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  const fetchHub = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/courses");
      const data = await res.json();
      const list: Course[] = data.courses || [];
      setCourses(list);
      setProgressList(data.progress || []);
      setCertificates(data.certificates || []);

      const qCourse = searchParams.get("course");
      if (qCourse) {
        const found = list.find((c) => c.id === qCourse);
        if (found) setActiveCourse(found);
      }
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchHub();
  }, [fetchHub]);

  const getProgress = (courseId: string): CourseProgress | undefined =>
    progressList.find((p) => p.courseId === courseId);

  const toggleLesson = async (courseId: string, lessonId: string) => {
    if (!user) {
      toast("Sign in to save lesson progress.", "info");
      return;
    }
    const res = await fetch(`/api/courses/${courseId}/progress`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_lesson", lessonId }),
    });
    const data = await res.json();
    if (res.ok) {
      setProgressList((prev) => {
        const rest = prev.filter((p) => p.courseId !== courseId);
        return [...rest, data.progress];
      });
    }
  };

  const toggleProject = async (courseId: string, projectId: string) => {
    if (!user) {
      toast("Sign in to mark projects complete.", "info");
      return;
    }
    const res = await fetch(`/api/courses/${courseId}/progress`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_project", projectId }),
    });
    const data = await res.json();
    if (res.ok) {
      setProgressList((prev) => {
        const rest = prev.filter((p) => p.courseId !== courseId);
        return [...rest, data.progress];
      });
    }
  };

  const submitQuiz = async (course: Course) => {
    if (!user) {
      toast("Sign in to submit the course assessment.", "info");
      return;
    }
    const res = await fetch(`/api/courses/${course.id}/progress`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "submit_quiz", answers: quizAnswers }),
    });
    const data = await res.json();
    if (res.ok) {
      setProgressList((prev) => {
        const rest = prev.filter((p) => p.courseId !== course.id);
        return [...rest, data.progress];
      });
      toast(
        data.progress.quizPassed
          ? `Assessment Passed (${data.progress.quizScore}%)! Certificate unlocked.`
          : `Score: ${data.progress.quizScore}%. Need 60% to pass.`,
        data.progress.quizPassed ? "success" : "error"
      );
    }
  };

  const buyCertificate = async (course: Course) => {
    if (!user) {
      toast("Please sign in first.", "info");
      return;
    }
    setPaying(true);
    try {
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ purpose: "certificate", courseId: course.id }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData.error || "Unable to start Razorpay checkout");
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Could not load Razorpay checkout SDK.");
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "EngiBuddy",
        description: `${course.title} — Course Completion Certificate`,
        order_id: orderData.orderId,
        prefill: { name: user.name, email: user.email },
        handler: async (response: Record<string, string>) => {
          const verifyRes = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const verifyData = await verifyRes.json();
          if (verifyRes.ok && verifyData.certificate) {
            toast("Payment verified! Your certificate has been issued.", "success");
            await fetchHub();
          } else {
            toast(verifyData.error || "Verification failed", "error");
          }
        },
      });
      rzp.open();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Payment error", "error");
    } finally {
      setPaying(false);
    }
  };

  const filtered =
    selectedCategory === "All"
      ? courses
      : courses.filter((c) => c.category === selectedCategory);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Internship & Certification Hub
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Watch free skill-development video courses, build projects, and earn verified course
              completion certificates.
            </p>
          </div>
          <Link
            href="/internships"
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300"
          >
            Browse Internship Listings →
          </Link>
        </div>

        {/* Issued Certificates */}
        {certificates.length > 0 && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
            <h2 className="mb-2 text-sm font-bold text-emerald-900 dark:text-emerald-200">
              Your Issued Certificates ({certificates.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {certificates.map((cert) => (
                <Link
                  key={cert.id}
                  href={`/certificates/${cert.id}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-800 shadow-xs hover:bg-emerald-50 dark:bg-slate-900 dark:text-slate-100"
                >
                  <Award className="h-4 w-4 text-emerald-600" />
                  {cert.courseTitle} ({cert.id})
                  <ArrowRight className="h-3 w-3" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {["All", ...COURSE_CATEGORIES].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedCategory === cat
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Active Course Player */}
        {activeCourse && (
          <div className="rounded-3xl border border-blue-200 bg-white p-5 shadow-sm sm:p-6 dark:border-blue-900/60 dark:bg-slate-900">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-600">
                  {activeCourse.category} • {activeCourse.level}
                </span>
                <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                  {activeCourse.title}
                </h2>
              </div>
              <button
                onClick={() => setActiveCourse(null)}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold dark:border-slate-700"
              >
                Close Course Player
              </button>
            </div>

            {(() => {
              const prog = getProgress(activeCourse.id);
              const lesson = activeCourse.lessons[activeLessonIndex] || activeCourse.lessons[0];
              const allLessonsDone = activeCourse.lessons.every((l) =>
                prog?.completedLessons.includes(l.id)
              );
              const allProjectsDone = activeCourse.projects.every((p) =>
                prog?.completedProjects.includes(p.id)
              );
              const readyForCert = allLessonsDone && allProjectsDone && Boolean(prog?.quizPassed);
              const existingCert = certificates.find((c) => c.courseId === activeCourse.id);

              return (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                  {/* Video + Quiz */}
                  <div className="space-y-5 lg:col-span-2">
                    {lesson && (
                      <div>
                        <video
                          key={lesson.id}
                          controls
                          className="aspect-video w-full rounded-2xl bg-slate-950"
                          src={lesson.videoUrl}
                        />
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">
                              {lesson.title}
                            </h3>
                            <p className="text-xs text-slate-500">{lesson.summary}</p>
                          </div>
                          <button
                            onClick={() => toggleLesson(activeCourse.id, lesson.id)}
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                              prog?.completedLessons.includes(lesson.id)
                                ? "bg-emerald-600 text-white"
                                : "bg-blue-600 text-white"
                            }`}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            {prog?.completedLessons.includes(lesson.id)
                              ? "Lesson Completed"
                              : "Mark Lesson Complete"}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Practical Projects */}
                    <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        Practical Projects
                      </h4>
                      <div className="mt-3 space-y-2.5">
                        {activeCourse.projects.map((prj) => {
                          const done = prog?.completedProjects.includes(prj.id);
                          return (
                            <div
                              key={prj.id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60"
                            >
                              <div>
                                <p className="text-xs font-bold">{prj.title}</p>
                                <p className="text-[11px] text-slate-500">{prj.description}</p>
                              </div>
                              <button
                                onClick={() => toggleProject(activeCourse.id, prj.id)}
                                className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                                  done
                                    ? "bg-emerald-600 text-white"
                                    : "border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                                }`}
                              >
                                {done ? "Completed" : "Mark Submitted"}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Final Quiz */}
                    <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          Final Assessment Quiz (Pass ≥ 60%)
                        </h4>
                        {prog?.quizScore !== null && prog?.quizScore !== undefined && (
                          <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-700">
                            Score: {prog.quizScore}%
                          </span>
                        )}
                      </div>
                      <div className="mt-3 space-y-4">
                        {activeCourse.quiz.map((q, qIdx) => (
                          <div key={q.id} className="space-y-2">
                            <p className="text-xs font-semibold">
                              {qIdx + 1}. {q.question}
                            </p>
                            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                              {q.options.map((opt, optIdx) => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => {
                                    const copy = [...quizAnswers];
                                    copy[qIdx] = optIdx;
                                    setQuizAnswers(copy);
                                  }}
                                  className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                                    quizAnswers[qIdx] === optIdx
                                      ? "border-blue-600 bg-blue-50 font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-200"
                                      : "border-slate-200 hover:bg-slate-50 dark:border-slate-700"
                                  }`}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={() => submitQuiz(activeCourse)}
                        className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                      >
                        Submit Quiz
                      </button>
                    </div>
                  </div>

                  {/* Lessons & Certificate Sidebar */}
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                      <h4 className="mb-3 text-sm font-bold">
                        Free Video Lessons ({prog?.completedLessons.length || 0}/
                        {activeCourse.lessons.length})
                      </h4>
                      <div className="space-y-2">
                        {activeCourse.lessons.map((l, idx) => {
                          const done = prog?.completedLessons.includes(l.id);
                          return (
                            <button
                              key={l.id}
                              onClick={() => setActiveLessonIndex(idx)}
                              className={`flex w-full items-center justify-between gap-2 rounded-xl p-2.5 text-left text-xs transition ${
                                activeLessonIndex === idx
                                  ? "bg-blue-50 font-bold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                                  : "hover:bg-slate-50 dark:hover:bg-slate-800"
                              }`}
                            >
                              <span className="flex items-center gap-2 truncate">
                                <PlayCircle className="h-4 w-4 shrink-0" />
                                <span className="truncate">{l.title}</span>
                              </span>
                              {done && (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4 dark:border-orange-900/60 dark:bg-orange-950/20">
                      <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                        <Award className="h-5 w-5 text-orange-500" />
                        Course Completion Certificate
                      </div>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                        Price: <strong>₹{activeCourse.certificatePriceInr}</strong> ({activeCourse.level})
                      </p>
                      <ul className="mt-2.5 space-y-1 text-[11px] text-slate-600 dark:text-slate-400">
                        <li>
                          • Videos: {allLessonsDone ? "Done" : "Pending"}
                        </li>
                        <li>
                          • Projects: {allProjectsDone ? "Done" : "Pending"}
                        </li>
                        <li>
                          • Final Quiz: {prog?.quizPassed ? "Passed" : "Pending"}
                        </li>
                      </ul>

                      {existingCert ? (
                        <Link
                          href={`/certificates/${existingCert.id}`}
                          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white"
                        >
                          View & Download Certificate
                        </Link>
                      ) : (
                        <button
                          disabled={!readyForCert || paying}
                          onClick={() => buyCertificate(activeCourse)}
                          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-orange-500 py-2.5 text-xs font-bold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Award className="h-4 w-4" />
                          {paying
                            ? "Opening Razorpay..."
                            : `Get Certificate (₹${activeCourse.certificatePriceInr})`}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* Course Cards */}
        {loading ? (
          <CardGridSkeleton count={6} />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course) => {
              const prog = getProgress(course.id);
              const doneCount = prog?.completedLessons.length || 0;
              const pct = Math.round(
                (doneCount / (course.lessons.length || 1)) * 100
              );
              return (
                <div
                  key={course.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="flex h-28 flex-col justify-between bg-gradient-to-br from-blue-600 to-indigo-700 p-4 text-white">
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span className="rounded-full bg-white/20 px-2.5 py-0.5">
                          {course.category}
                        </span>
                        <span className="rounded-full bg-orange-500 px-2.5 py-0.5">
                          {course.level}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-blue-100">
                        Free Video Course • Cert ₹{course.certificatePriceInr}
                      </p>
                    </div>
                    <div className="p-5">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {course.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                        {course.description}
                      </p>
                      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                        <span>By {course.instructor}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {course.duration}
                        </span>
                      </div>
                      <div className="mt-3">
                        <div className="mb-1 flex justify-between text-[11px] font-semibold">
                          <span>Progress</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-slate-100 p-4 dark:border-slate-800">
                    <button
                      onClick={() => {
                        setActiveCourse(course);
                        setActiveLessonIndex(0);
                        setQuizAnswers([]);
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
                    >
                      <PlayCircle className="h-4 w-4" />
                      Start / Continue Free Course
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function InternshipHubPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading courses...</div>}>
      <InternshipHubContent />
    </Suspense>
  );
}
