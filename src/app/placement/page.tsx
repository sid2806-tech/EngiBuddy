"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, Code2, FileText, Printer, Terminal } from "lucide-react";
import { AppShell } from "@/components/AppShell";

const LANGUAGE_TRACKS = [
  {
    lang: "Java",
    focus: "Enterprise Backend & DSA",
    topics: ["Collections Framework & Streams", "OOP & Multithreading", "Spring Boot REST APIs"],
  },
  {
    lang: "C++",
    focus: "Competitive Coding & STL",
    topics: ["Pointers & Memory Model", "STL Vectors, Maps, Priority Queue", "Graphs & DP"],
  },
  {
    lang: "Python",
    focus: "AI/ML, Scripting & Fast Interviews",
    topics: ["List/Dict Comprehensions", "FastAPI & Automation", "NumPy / Scikit-learn"],
  },
  {
    lang: "JavaScript",
    focus: "Full-Stack Web & TypeScript",
    topics: ["Async/Await & Event Loop", "React Hooks & Next.js", "Node.js & REST Security"],
  },
];

const DSA_PROBLEMS = [
  { id: "dsa-1", title: "Two Sum & HashMap Patterns", difficulty: "Easy", topic: "Arrays" },
  { id: "dsa-2", title: "Valid Parentheses & Min Stack", difficulty: "Easy", topic: "Stack" },
  { id: "dsa-3", title: "Merge Intervals & Sorting", difficulty: "Medium", topic: "Intervals" },
  { id: "dsa-4", title: "Detect Cycle in Linked List (Floyd)", difficulty: "Medium", topic: "Linked List" },
  { id: "dsa-5", title: "Level Order Traversal & Lowest Common Ancestor", difficulty: "Medium", topic: "Trees" },
  { id: "dsa-6", title: "Dijkstra Shortest Path & Topological Sort", difficulty: "Hard", topic: "Graphs" },
];

export default function PlacementPage() {
  const [section, setSection] = useState<"tracks" | "dsa" | "aptitude" | "resume">("tracks");
  const [solved, setSolved] = useState<string[]>(["dsa-1"]);

  // Resume Builder state
  const [rName, setRName] = useState("Aarav Patil");
  const [rEmail, setREmail] = useState("aarav.patil@engibuddy.edu");
  const [rBranch, setRBranch] = useState("B.E. Computer Engineering (SPPU)");
  const [rCgpa, setRCgpa] = useState("8.85");
  const [rSkills, setRSkills] = useState("Java, TypeScript, React, Next.js, SQL, Git");
  const [rProject, setRProject] = useState(
    "EngiBuddy Study Hub — Built a full-stack Next.js + PostgreSQL resource sharing app with RBAC and PDF preview."
  );

  const toggleSolved = (id: string) => {
    setSolved((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Placement Preparation & Career Hub
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            DSA practice, coding tracks (Java, C++, Python, JS), aptitude, company prep, and
            printable resume builder.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden">
          {[
            { id: "tracks", label: "Coding Tracks & Roadmaps", icon: Code2 },
            { id: "dsa", label: "DSA Practice", icon: Terminal },
            { id: "aptitude", label: "Aptitude & Company Prep", icon: Building2 },
            { id: "resume", label: "Resume Builder", icon: FileText },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setSection(t.id as typeof section)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                  section === t.id
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                <Icon className="h-4 w-4" /> {t.label}
              </button>
            );
          })}
        </div>

        {section === "tracks" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {LANGUAGE_TRACKS.map((track) => (
              <div
                key={track.lang}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-blue-600 dark:text-blue-400">
                    {track.lang} Track
                  </h2>
                  <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-600">
                    {track.focus}
                  </span>
                </div>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-300">
                  {track.topics.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {section === "dsa" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold">
                Curated DSA Interview Sheet ({solved.length}/{DSA_PROBLEMS.length} Solved)
              </h2>
            </div>
            <div className="space-y-2.5">
              {DSA_PROBLEMS.map((p) => {
                const isDone = solved.includes(p.id);
                return (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3.5 dark:border-slate-800"
                  >
                    <div>
                      <p className="text-sm font-bold">{p.title}</p>
                      <p className="text-xs text-slate-500">
                        {p.topic} • {p.difficulty}
                      </p>
                    </div>
                    <button
                      onClick={() => toggleSolved(p.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold ${
                        isDone
                          ? "bg-emerald-600 text-white"
                          : "border border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-200"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {isDone ? "Solved" : "Mark Solved"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {section === "aptitude" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                title: "Quantitative Aptitude",
                items: ["Time & Work", "Permutations & Probability", "Profit, Loss & Ratios"],
              },
              {
                title: "CS Core Interview Prep",
                items: ["OS Process & Deadlocks", "DBMS Indexing & ACID", "OOP & CN Protocols"],
              },
              {
                title: "Company-Wise Hiring Patterns",
                items: [
                  "Service MNCs: Aptitude + Pseudo-code + HR",
                  "Product Startups: 2 DSA + System/Project Deep Dive",
                  "Internship Roadmap: 2 Projects + GitHub + SQL/DSA",
                ],
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <h3 className="text-base font-extrabold">{card.title}</h3>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs text-slate-600 dark:text-slate-300">
                  {card.items.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {section === "resume" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 print:hidden dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold">Resume Details</h2>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white"
                >
                  <Printer className="h-4 w-4" /> Print / Save PDF
                </button>
              </div>
              <input
                value={rName}
                onChange={(e) => setRName(e.target.value)}
                placeholder="Full Name"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                value={rEmail}
                onChange={(e) => setREmail(e.target.value)}
                placeholder="Email"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={rBranch}
                  onChange={(e) => setRBranch(e.target.value)}
                  placeholder="Degree & Branch"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
                <input
                  value={rCgpa}
                  onChange={(e) => setRCgpa(e.target.value)}
                  placeholder="CGPA"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <textarea
                rows={2}
                value={rSkills}
                onChange={(e) => setRSkills(e.target.value)}
                placeholder="Skills"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <textarea
                rows={3}
                value={rProject}
                onChange={(e) => setRProject(e.target.value)}
                placeholder="Key Project"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            {/* Live Resume Preview */}
            <div className="rounded-2xl border border-slate-300 bg-white p-8 text-slate-900 shadow-sm">
              <h2 className="text-2xl font-extrabold">{rName}</h2>
              <p className="text-xs text-slate-600">{rEmail}</p>
              <hr className="my-4 border-slate-200" />
              <div className="space-y-4 text-sm">
                <div>
                  <h3 className="text-xs font-bold tracking-wider text-blue-700 uppercase">
                    Education
                  </h3>
                  <p className="mt-1 font-semibold">{rBranch}</p>
                  <p className="text-xs text-slate-600">Current CGPA: {rCgpa} / 10</p>
                </div>
                <div>
                  <h3 className="text-xs font-bold tracking-wider text-blue-700 uppercase">
                    Technical Skills
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed">{rSkills}</p>
                </div>
                <div>
                  <h3 className="text-xs font-bold tracking-wider text-blue-700 uppercase">
                    Featured Project
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed">{rProject}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
