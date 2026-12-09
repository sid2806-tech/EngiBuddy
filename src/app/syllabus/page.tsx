"use client";

import React, { useEffect, useState } from "react";
import { Download, FileText } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { CardGridSkeleton } from "@/components/LoadingSkeleton";
import { BRANCHES, ENGINEERING_YEARS, SEMESTERS } from "@/lib/constants";
import type { SyllabusSubject } from "@/types";

export default function SyllabusPage() {
  const [year, setYear] = useState("All");
  const [branch, setBranch] = useState("All");
  const [semester, setSemester] = useState("All");
  const [subjects, setSubjects] = useState<SyllabusSubject[]>([]);
  const [selected, setSelected] = useState<SyllabusSubject | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const params = new URLSearchParams();
    if (year !== "All") params.set("year", year);
    if (branch !== "All") params.set("branch", branch);
    if (semester !== "All") params.set("semester", semester);

    fetch(`/api/syllabus?${params.toString()}`, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load syllabus");
        return r.json();
      })
      .then((d) => {
        const list: SyllabusSubject[] = d.subjects || [];
        setSubjects(list);
        setSelected(list[0] || null);
      })
      .catch((err) => {
        if ((err as { name?: string })?.name === "AbortError") return;
        setSubjects([]);
        setSelected(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [year, branch, semester]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            SPPU Syllabus Explorer
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Explore unit-wise topics, important exam concepts, and PYQ year mapping.
          </p>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            aria-label="Syllabus Year"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="All">All Years (FE, SE, TE, BE)</option>
            {ENGINEERING_YEARS.map((y) => (
              <option key={y.value} value={y.value}>
                {y.label}
              </option>
            ))}
          </select>

          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            aria-label="Syllabus Branch"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="All">All Branches</option>
            {BRANCHES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            aria-label="Syllabus Semester"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="All">All Semesters (1–8)</option>
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <CardGridSkeleton count={3} />
        ) : subjects.length === 0 ? (
          <EmptyState
            title="No syllabus subjects found for this filter"
            description="Try selecting All Years or All Branches to browse available SPPU subjects."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Subject List */}
            <div className="space-y-2.5">
              {subjects.map((sub) => {
                const active = selected?.id === sub.id;
                return (
                  <button
                    key={sub.id}
                    onClick={() => setSelected(sub)}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      active
                        ? "border-blue-500 bg-blue-50/70 shadow-xs dark:border-blue-700 dark:bg-blue-950/40"
                        : "border-slate-200 bg-white hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {sub.code}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                      {sub.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {sub.year} • {sub.branch} • Sem {sub.semester} • {sub.credits} Credits
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Selected Subject Units */}
            <div className="lg:col-span-2">
              {selected && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                    <div>
                      <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                        {selected.university} • {selected.pattern} • Code {selected.code}
                      </span>
                      <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                        {selected.name}
                      </h2>
                    </div>
                    <a
                      href={`/api/syllabus/${selected.id}/pdf`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                    >
                      <Download className="h-4 w-4" />
                      Download Syllabus PDF
                    </a>
                  </div>

                  <div className="mt-5 space-y-4">
                    {selected.units.map((u) => (
                      <div
                        key={u.unitNumber}
                        className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                            <FileText className="h-4 w-4 text-blue-600" />
                            Unit {u.unitNumber}: {u.title}
                          </h3>
                          <span className="text-xs font-semibold text-slate-500">
                            {u.hours} Hours
                          </span>
                        </div>

                        <ul className="mt-2.5 list-disc space-y-1 pl-5 text-xs text-slate-600 dark:text-slate-300">
                          {u.topics.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {u.importantTopics.map((imp) => (
                            <span
                              key={imp}
                              className="inline-flex items-center rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold text-orange-700 dark:bg-orange-950/50 dark:text-orange-300"
                            >
                              Important: {imp}
                            </span>
                          ))}
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="font-semibold text-slate-500">PYQ Mapping:</span>
                          {u.pyqYears.map((yr) => (
                            <span
                              key={yr}
                              className="rounded bg-blue-100 px-2 py-0.5 font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                            >
                              {yr}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
