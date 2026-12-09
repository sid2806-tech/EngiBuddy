"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  Briefcase,
  Calculator,
  Calendar,
  Clock,
  Crown,
  Download,
  FileQuestion,
  FileText,
  Flame,
  PlayCircle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CardGridSkeleton } from "@/components/LoadingSkeleton";
import { useApp } from "@/context/AppContext";
import type { Advertisement, Course, Internship, StudyMaterial } from "@/types";

interface DashboardData {
  popularPyqs: StudyMaterial[];
  recentNotes: StudyMaterial[];
  recommendedCourses: Course[];
  internships: Internship[];
  activeAds: Advertisement[];
  upcomingExams: { id: string; title: string; date: string; subject: string }[];
}

const QUICK_ACTIONS = [
  {
    title: "Study Material",
    desc: "Notes, Manuals & PPTs",
    href: "/library",
    icon: BookOpen,
    color: "from-blue-600 to-blue-700",
  },
  {
    title: "PYQs",
    desc: "Subject-Wise Papers",
    href: "/pyqs",
    icon: FileQuestion,
    color: "from-indigo-600 to-blue-600",
  },
  {
    title: "Syllabus",
    desc: "SPPU Unit-Wise Guide",
    href: "/syllabus",
    icon: FileText,
    color: "from-sky-600 to-cyan-600",
  },
  {
    title: "AI Assistant",
    desc: "EngiBuddy AI Tutor",
    href: "/ai-assistant",
    icon: Bot,
    color: "from-orange-500 to-amber-500",
  },
  {
    title: "Internship Hub",
    desc: "Courses & Certificates",
    href: "/internship-hub",
    icon: Award,
    color: "from-emerald-600 to-teal-600",
  },
  {
    title: "SGPA Calculator",
    desc: "SGPA, CGPA & Tools",
    href: "/utilities",
    icon: Calculator,
    color: "from-violet-600 to-purple-600",
  },
];

export default function DashboardPage() {
  const { user } = useApp();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("engibuddy_recent_notes") || "[]"
      );
      if (Array.isArray(saved)) setRecentlyViewedIds(saved);
    } catch {
      // ignore
    }

    fetch("/api/dashboard")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("Dashboard load failed"))))
      .then((d) => setData(d))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const branchLabel = user?.branch || "Computer";
  const semLabel = user?.semester ? `Semester ${user.semester}` : "Semester 3";
  const yearLabel = user?.year || "SE";
  const streak = user?.studyStreak || 7;

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Welcome Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 p-6 text-white shadow-lg shadow-blue-600/20 sm:p-8">
          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Hey {user ? user.name.split(" ")[0] : "Student"}! Ready to Learn Today?
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                <span className="rounded-xl bg-white/15 px-3 py-1.5">
                  Branch: {branchLabel}
                </span>
                <span className="rounded-xl bg-white/15 px-3 py-1.5">
                  {yearLabel} • {semLabel}
                </span>
                <span className="inline-flex items-center gap-1 rounded-xl bg-orange-500 px-3 py-1.5 text-white">
                  <Flame className="h-3.5 w-3.5" />
                  {streak} Day Study Streak
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/ai-assistant"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-blue-700 shadow-sm transition hover:bg-blue-50"
              >
                <Bot className="h-4 w-4 text-orange-500" />
                Ask EngiBuddy AI
              </Link>
              <Link
                href="/profile"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Change Branch / Sem
              </Link>
            </div>
          </div>
        </section>

        {/* Ad / Pro Banner for Free Tier */}
        {data?.activeAds?.[0] && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200 bg-orange-50/80 px-4 py-3 dark:border-orange-900/50 dark:bg-orange-950/30">
            <div className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-slate-200">
              <Crown className="h-4 w-4 shrink-0 text-orange-500" />
              <span>{data.activeAds[0].title}</span>
            </div>
            <Link
              href={data.activeAds[0].targetUrl}
              className="rounded-xl bg-orange-500 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-orange-600"
            >
              {data.activeAds[0].ctaText}
            </Link>
          </div>
        )}

        {/* 6 Quick Action Cards */}
        <section>
          <h2 className="mb-3 text-base font-extrabold text-slate-900 dark:text-white">
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {QUICK_ACTIONS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                >
                  <div
                    className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${item.color} text-white shadow-xs`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {item.desc}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {loading || !data ? (
          <CardGridSkeleton count={6} />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Left 2 Columns */}
            <div className="space-y-6 lg:col-span-2">
              {/* Continue Learning */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Continue Learning
                  </h2>
                  <Link
                    href="/internship-hub"
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    All Courses →
                  </Link>
                </div>
                {data.recommendedCourses.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500 dark:bg-slate-800/50">
                    No courses added yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {data.recommendedCourses.slice(0, 2).map((course) => (
                      <Link
                        key={course.id}
                        href={`/internship-hub?course=${course.id}`}
                        className="flex flex-col justify-between rounded-2xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-300 dark:border-slate-800 dark:bg-slate-800/60"
                      >
                        <div>
                          <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                            {course.category} • {course.level}
                          </span>
                          <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                            {course.title}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            By {course.instructor} • {course.duration}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400">
                          <span className="inline-flex items-center gap-1">
                            <PlayCircle className="h-4 w-4" /> Watch Free Videos
                          </span>
                          <span>Cert ₹{course.certificatePriceInr}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Popular PYQs */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Popular PYQs & Solved Papers
                  </h2>
                  <Link
                    href="/pyqs"
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Subject-Wise PYQs →
                  </Link>
                </div>
                {data.popularPyqs.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500 dark:bg-slate-800/50">
                    No PYQs uploaded yet.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {data.popularPyqs.map((mat) => (
                      <Link
                        key={mat.id}
                        href={`/pyqs`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                            {mat.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {mat.subjectCode ? `${mat.subjectCode} • ` : ""}
                            {mat.year} {mat.branch} • Sem {mat.semester} • {mat.materialType}
                          </p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                          <Download className="h-3.5 w-3.5" />
                          {mat.downloads}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Recently Viewed / Added Notes */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    {recentlyViewedIds.length > 0
                      ? "Recently Viewed & Latest Notes"
                      : "Recently Added Notes"}
                  </h2>
                  <Link
                    href="/library"
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    View All →
                  </Link>
                </div>
                {data.recentNotes.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500 dark:bg-slate-800/50">
                    No notes or materials uploaded yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {data.recentNotes.map((mat) => (
                      <Link
                        key={mat.id}
                        href={`/library?q=${encodeURIComponent(mat.subject)}`}
                        className="rounded-xl border border-slate-100 p-3.5 transition hover:border-blue-200 dark:border-slate-800"
                      >
                        <span className="text-[10px] font-bold tracking-wider text-orange-500 uppercase">
                          {mat.materialType}
                        </span>
                        <p className="mt-1 line-clamp-1 text-sm font-bold text-slate-900 dark:text-white">
                          {mat.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          By {mat.uploaderName} • {mat.unit}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Upcoming Exams */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                    <Calendar className="h-4 w-4 text-orange-500" />
                    Upcoming Exams
                  </h2>
                  <Link
                    href="/utilities"
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Countdown
                  </Link>
                </div>
                <div className="space-y-2.5">
                  {data.upcomingExams.map((ex) => (
                    <div
                      key={ex.id}
                      className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70"
                    >
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        {ex.title}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        <Clock className="h-3 w-3" /> {ex.date} • {ex.subject}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended Courses */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="mb-3 text-base font-extrabold text-slate-900 dark:text-white">
                  Recommended Skill Courses
                </h2>
                {data.recommendedCourses.length === 0 ? (
                  <p className="text-xs text-slate-500">No courses added yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {data.recommendedCourses.map((c) => (
                      <Link
                        key={c.id}
                        href={`/internship-hub?course=${c.id}`}
                        className="flex items-center justify-between rounded-xl border border-slate-100 p-3 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                            {c.title}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {c.level} • Free Videos
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-blue-600" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Internship Opportunities */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                    <Briefcase className="h-4 w-4 text-blue-600" />
                    Internship Opportunities
                  </h2>
                  <Link
                    href="/internships"
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    See All
                  </Link>
                </div>
                {data.internships.length === 0 ? (
                  <p className="text-xs text-slate-500">No internships posted yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {data.internships.map((item) => (
                      <Link
                        key={item.id}
                        href="/internships"
                        className="block rounded-xl border border-slate-100 p-3 hover:border-blue-200 dark:border-slate-800"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                            {item.title}
                          </p>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {item.company} • {item.workMode} • {item.stipendType}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
