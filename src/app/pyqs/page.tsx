"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Download,
  Eye,
  FileQuestion,
  Plus,
  Search,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { CardGridSkeleton } from "@/components/LoadingSkeleton";
import { useApp } from "@/context/AppContext";
import { BRANCHES, ENGINEERING_YEARS, SEMESTERS } from "@/lib/constants";
import type { StudyMaterial } from "@/types";

interface SubjectGroup {
  key: string;
  subject: string;
  subjectCode: string;
  year: string;
  branch: string;
  semester: number;
  pattern?: string;
  papers: StudyMaterial[];
}

export default function SubjectWisePyqsPage() {
  const { user, bookmarks, setBookmarks, toast } = useApp();
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState("");
  const [year, setYear] = useState("All");
  const [branch, setBranch] = useState("All");
  const [semester, setSemester] = useState("All");
  const [patternFilter, setPatternFilter] = useState("All");
  const [paperKind, setPaperKind] = useState<"All" | "Question Papers" | "Solved Papers">("All");
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});
  const [visibleSubjects, setVisibleSubjects] = useState(25);
  const [viewingMaterial, setViewingMaterial] = useState<StudyMaterial | null>(null);

  const fetchPyqs = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (year !== "All") params.set("year", year);
    if (branch !== "All") params.set("branch", branch);
    if (semester !== "All") params.set("semester", semester);
    if (query.trim()) params.set("q", query.trim());

    try {
      const res = await fetch(`/api/materials?${params.toString()}`, { signal });
      if (!res.ok) throw new Error("Failed to load PYQs");
      const data = await res.json();
      const all: StudyMaterial[] = data.materials || [];
      const pyqs = all.filter((m) =>
        paperKind === "All"
          ? m.materialType === "Question Papers" || m.materialType === "Solved Papers"
          : m.materialType === paperKind
      );
      setMaterials(pyqs);
      if (Array.isArray(data.bookmarks)) {
        setBookmarks(data.bookmarks);
      }
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") return;
      setMaterials([]);
      toast("Unable to load PYQ papers right now. Please try again.", "error");
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [year, branch, semester, query, paperKind, setBookmarks, toast]);

  useEffect(() => {
    const controller = new AbortController();
    fetchPyqs(controller.signal);
    return () => controller.abort();
  }, [fetchPyqs]);

  const patternsAvailable = useMemo(() => {
    const set = new Set<string>();
    for (const m of materials) {
      if (m.pattern) set.add(m.pattern);
    }
    return Array.from(set).sort().reverse();
  }, [materials]);

  const subjectGroups = useMemo<SubjectGroup[]>(() => {
    const map = new Map<string, SubjectGroup>();
    for (const m of materials) {
      if (patternFilter !== "All" && (m.pattern || "") !== patternFilter) {
        continue;
      }
      const code = (m.subjectCode || "").trim();
      const key = `${m.year}|${m.branch}|${m.semester}|${m.pattern || ""}|${code.toLowerCase()}|${m.subject.trim().toLowerCase()}`;
      const existing = map.get(key);
      if (existing) {
        existing.papers.push(m);
      } else {
        map.set(key, {
          key,
          subject: m.subject,
          subjectCode: code,
          year: m.year,
          branch: m.branch,
          semester: m.semester,
          pattern: m.pattern,
          papers: [m],
        });
      }
    }
    return Array.from(map.values())
      .map((g) => ({
        ...g,
        papers: [...g.papers].sort((a, b) => a.title.localeCompare(b.title)),
      }))
      .sort((a, b) =>
        a.branch !== b.branch
          ? a.branch.localeCompare(b.branch)
          : a.semester !== b.semester
            ? a.semester - b.semester
            : a.subjectCode.localeCompare(b.subjectCode) || a.subject.localeCompare(b.subject)
      );
  }, [materials, patternFilter]);

  const totalPapersCount = useMemo(
    () => subjectGroups.reduce((sum, g) => sum + g.papers.length, 0),
    [subjectGroups]
  );

  const toggleGroup = (key: string, defaultOpen: boolean) => {
    setExpandedKeys((prev) => ({
      ...prev,
      [key]: !(prev[key] ?? defaultOpen),
    }));
  };

  const handleBookmark = async (matId: string) => {
    if (!user) {
      toast("Please sign in to bookmark papers.", "info");
      return;
    }
    const res = await fetch(`/api/materials/${matId}/bookmark`, { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      setBookmarks(data.bookmarks);
      toast(data.bookmarked ? "Added to bookmarks" : "Removed bookmark", "success");
    }
  };

  const handleDownload = (mat: StudyMaterial) => {
    window.open(`/api/materials/${mat.id}/file?download=true`, "_blank");
    setMaterials((prev) =>
      prev.map((m) => (m.id === mat.id ? { ...m, downloads: m.downloads + 1 } : m))
    );
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Subject-Wise PYQs (Question Papers)
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              SPPU End-Sem & In-Sem question papers grouped by Subject Code and Subject Name.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/library"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <BookOpen className="h-4 w-4" /> Full Study Library
            </Link>
            <Link
              href="/upload"
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-orange-600"
            >
              <Plus className="h-4 w-4" /> Upload & Earn
            </Link>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search subject name, code (210241), session..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              aria-label="PYQ Year"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="All">All Years</option>
              {ENGINEERING_YEARS.map((y) => (
                <option key={y.value} value={y.value}>
                  {y.label}
                </option>
              ))}
            </select>

            <select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              aria-label="PYQ Branch"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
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
              aria-label="PYQ Semester"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="All">All Semesters</option>
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </select>

            <select
              value={paperKind}
              onChange={(e) =>
                setPaperKind(e.target.value as "All" | "Question Papers" | "Solved Papers")
              }
              aria-label="PYQ Paper Kind"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="All">All PYQs & Solved</option>
              <option value="Question Papers">Question Papers</option>
              <option value="Solved Papers">Solved Papers</option>
            </select>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              {patternsAvailable.length > 0 && (
                <select
                  value={patternFilter}
                  onChange={(e) => setPatternFilter(e.target.value)}
                  aria-label="Filter by Pattern"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="All">All Patterns</option>
                  {patternsAvailable.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              )}
              <span className="font-semibold text-slate-500">
                Showing {subjectGroups.length} Subjects • {totalPapersCount} Papers
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setQuery("");
                setYear("All");
                setBranch("All");
                setSemester("All");
                setPatternFilter("All");
                setPaperKind("All");
              }}
              className="font-semibold text-blue-600 hover:underline"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Subject-Wise Grouped PYQs */}
        {loading ? (
          <CardGridSkeleton count={3} />
        ) : subjectGroups.length === 0 ? (
          <EmptyState
            title="No subject-wise PYQs added yet"
            description="Upload SPPU question papers or solved papers with Subject Name & Code, or adjust your filters."
            action={
              <Link
                href="/upload"
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-sm font-bold text-white"
              >
                <Plus className="h-4 w-4" /> Upload PYQ Paper
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {subjectGroups.slice(0, visibleSubjects).map((group, idx) => {
              const defaultOpen = idx < 2 || Boolean(query.trim());
              const isOpen = expandedKeys[group.key] ?? defaultOpen;
              return (
                <section
                  key={group.key}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.key, defaultOpen)}
                    className="flex w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {group.subjectCode && (
                          <span className="rounded-lg bg-blue-600 px-2.5 py-0.5 text-xs font-extrabold text-white">
                            {group.subjectCode}
                          </span>
                        )}
                        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                          {group.subject}
                        </h2>
                        {group.pattern && (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {group.pattern}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {group.year} • {group.branch} • Semester {group.semester}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        {group.papers.length} {group.papers.length === 1 ? "Paper" : "Papers"}
                      </span>
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="grid grid-cols-1 gap-3 border-t border-slate-100 p-4 md:grid-cols-2 dark:border-slate-800">
                      {group.papers.map((mat) => {
                        const isBookmarked = bookmarks.includes(mat.id);
                        return (
                          <div
                            key={mat.id}
                            className="flex flex-col justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                                    <FileQuestion className="h-3 w-3" /> {mat.materialType}
                                  </span>
                                  {mat.examSession && (
                                    <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-700 dark:bg-orange-950/60 dark:text-orange-300">
                                      {mat.examSession}
                                    </span>
                                  )}
                                </div>
                                <button
                                  onClick={() => handleBookmark(mat.id)}
                                  title="Bookmark"
                                  className={`rounded-lg p-1 ${
                                    isBookmarked ? "text-orange-500" : "text-slate-400"
                                  }`}
                                >
                                  <Bookmark
                                    className="h-4 w-4"
                                    fill={isBookmarked ? "currentColor" : "none"}
                                  />
                                </button>
                              </div>
                              <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                                {mat.title}
                              </h3>
                              {mat.description && (
                                <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                                  {mat.description}
                                </p>
                              )}
                            </div>

                            <div className="mt-3 flex items-center gap-2">
                              <button
                                onClick={() => setViewingMaterial(mat)}
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700"
                              >
                                <Eye className="h-3.5 w-3.5" /> View PDF
                              </button>
                              <button
                                onClick={() => handleDownload(mat)}
                                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                              >
                                <Download className="h-3.5 w-3.5" /> Download ({mat.downloads})
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
            {subjectGroups.length > visibleSubjects && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleSubjects((v) => v + 25)}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  Show More Subjects ({subjectGroups.length - visibleSubjects} remaining)
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {viewingMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs">
          <div className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {viewingMaterial.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {viewingMaterial.subjectCode ? `${viewingMaterial.subjectCode} • ` : ""}
                  {viewingMaterial.subject} • {viewingMaterial.fileName}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownload(viewingMaterial)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </button>
                <button
                  onClick={() => setViewingMaterial(null)}
                  className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-slate-100 dark:bg-slate-950">
              <iframe
                title={viewingMaterial.title}
                src={`/api/materials/${viewingMaterial.id}/file`}
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
