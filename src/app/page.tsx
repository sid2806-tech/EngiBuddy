"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  Briefcase,
  Calculator,
  CheckCircle2,
  FileText,
  Flame,
  Moon,
  Sun,
  UploadCloud,
} from "lucide-react";
import { EngiBuddyLogo } from "@/components/Logo";
import { useApp } from "@/context/AppContext";

const FEATURES = [
  {
    title: "SPPU Notes & PYQs Library",
    desc: "Filter by FE/SE/TE/BE, Branch, Semester, Subject & Unit. View PDFs inline, bookmark, and download.",
    icon: BookOpen,
    color: "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400",
    href: "/library",
  },
  {
    title: "Official-Pattern Syllabus Explorer",
    desc: "Unit-wise syllabus breakdown with important topics, PYQ year mapping, and 1-click PDF export.",
    icon: FileText,
    color: "bg-orange-50 text-orange-600 dark:bg-orange-950/50 dark:text-orange-400",
    href: "/syllabus",
  },
  {
    title: "EngiBuddy AI Study Assistant",
    desc: "Explain concepts simply, generate 6-mark exam answers, MCQs, revision timetables, and summarize PDFs.",
    icon: Bot,
    color: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400",
    href: "/ai-assistant",
  },
  {
    title: "Internship Hub & Certificates",
    desc: "Free video courses across Python, Java, Web, AI/ML & Cloud. Earn QR-verified completion certificates.",
    icon: Award,
    color: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400",
    href: "/internship-hub",
  },
  {
    title: "SGPA, CGPA & Attendance Tools",
    desc: "Accurate SPPU SGPA/CGPA calculators, backlog tracker, exam countdown, and study planner.",
    icon: Calculator,
    color: "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400",
    href: "/utilities",
  },
  {
    title: "Placement & Coding Tracks",
    desc: "DSA practice, Java/C++/Python/JS tracks, aptitude drills, resume builder, and internship board.",
    icon: Briefcase,
    color: "bg-sky-50 text-sky-600 dark:bg-sky-950/50 dark:text-sky-400",
    href: "/placement",
  },
];

export default function LandingPage() {
  const { user, darkMode, toggleDarkMode } = useApp();

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="shrink-0">
            <EngiBuddyLogo />
          </div>
          <nav className="hidden items-center gap-4 whitespace-nowrap text-sm font-medium text-slate-600 lg:flex lg:gap-6 dark:text-slate-300">
            <Link href="/library" className="hover:text-blue-600">
              Notes & PYQs
            </Link>
            <Link href="/syllabus" className="hover:text-blue-600">
              SPPU Syllabus
            </Link>
            <Link href="/internship-hub" className="hover:text-blue-600">
              Internship Hub
            </Link>
            <Link href="/pricing" className="hover:text-blue-600">
              Pricing
            </Link>
          </nav>
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              onClick={toggleDarkMode}
              aria-label="Toggle theme"
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>
            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/auth"
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
                >
                  Sign In
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700"
                >
                  Explore App
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-blue-50/70 via-white to-white py-16 sm:py-24 dark:border-slate-900 dark:from-blue-950/30 dark:via-slate-950 dark:to-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl dark:text-white">
              Your Engineering{" "}
              <span className="bg-gradient-to-r from-blue-600 to-orange-500 bg-clip-text text-transparent">
                Study Buddy.
              </span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Master your semester with unit-wise SPPU syllabus, verified notes, solved PYQs,
              EngiBuddy AI explanations, SGPA calculators, placement tracks, and skill certificates —
              all in one clean workspace.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700"
              >
                Launch Student Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/upload"
                className="inline-flex items-center gap-2 rounded-2xl bg-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:bg-orange-600"
              >
                <UploadCloud className="h-4 w-4" />
                + Upload Material & Earn Points
              </Link>
              <Link
                href="/auth"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                Create Free Account
              </Link>
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: "Branches Supported", value: "7 Branches" },
              { label: "Academic Pattern", value: "FE to BE (Sem 1–8)" },
              { label: "Skill Certificates", value: "From ₹99" },
              { label: "Pro Membership", value: "₹59 / month" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-lg font-extrabold text-blue-600 dark:text-blue-400">
                  {stat.value}
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold tracking-wider text-orange-500 uppercase">
              All-in-One Ecosystem
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              Everything an Engineering Student Needs
            </h2>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            Go to Dashboard <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <Link
                key={f.title}
                href={f.href}
                className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800"
              >
                <div className={`mb-4 inline-flex rounded-xl p-3 ${f.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {f.desc}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Contributor + Freemium Highlight */}
      <section className="border-t border-slate-200 bg-slate-50 py-14 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-blue-200 bg-white p-7 dark:border-blue-900/60 dark:bg-slate-900">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-orange-600 uppercase dark:text-orange-400">
              <Flame className="h-3.5 w-3.5" /> Contributor Rewards
            </p>
            <h3 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
              Share Your Notes. Earn Contributor Points.
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Upload clean notes, practical manuals, or solved PYQs. Every submission goes through
              admin verification and awards <strong>+25 Contributor Points</strong> on approval.
            </p>
            <Link
              href="/upload"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
            >
              Upload Material Now <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-bold tracking-wide text-blue-600 uppercase dark:text-blue-400">
              Student Pricing
            </p>
            <h3 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
              Free Core Learning + Affordable Pro (₹59/mo)
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Free access to syllabus, standard PYQs, calculators & free skill videos
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Pro unlocks ad-free mode, advanced AI assistant & full mock packs
              </li>
            </ul>
            <Link
              href="/pricing"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Compare Free vs Pro <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <p>EngiBuddy — Your Engineering Study Buddy</p>
      </footer>
    </div>
  );
}
