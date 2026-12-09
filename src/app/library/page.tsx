"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bookmark,
  Download,
  Eye,
  Flag,
  PlayCircle,
  Plus,
  Search,
  User,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { CardGridSkeleton } from "@/components/LoadingSkeleton";
import { useApp } from "@/context/AppContext";
import { BRANCHES, ENGINEERING_YEARS, MATERIAL_TYPES, SEMESTERS, UNITS } from "@/lib/constants";
import type { StudyMaterial } from "@/types";

function getYouTubeEmbedUrl(url?: string): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      return v ? `https://www.youtube.com/embed/${v}` : null;
    }
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.replace(/^\//, "");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

function LibraryContent() {
  const searchParams = useSearchParams();
  const { user, bookmarks, setBookmarks, toast } = useApp();

  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [year, setYear] = useState("All");
  const [branch, setBranch] = useState("All");
  const [semester, setSemester] = useState("All");
  const [unit, setUnit] = useState("All");
  const [materialType, setMaterialType] = useState(
    searchParams.get("materialType") || "All"
  );
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [groupBySubject, setGroupBySubject] = useState(false);
  const [visibleCount, setVisibleCount] = useState(48);
  const [visibleSubjectCount, setVisibleSubjectCount] = useState(25);

  // Modals
  const [viewingMaterial, setViewingMaterial] = useState<StudyMaterial | null>(null);
  const [reportingMaterial, setReportingMaterial] = useState<StudyMaterial | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [submittingReport, setSubmittingReport] = useState(false);

  const fetchMaterials = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (year !== "All") params.set("year", year);
    if (branch !== "All") params.set("branch", branch);
    if (semester !== "All") params.set("semester", semester);
    if (unit !== "All") params.set("unit", unit);
    if (materialType !== "All") params.set("materialType", materialType);
    if (query.trim()) params.set("q", query.trim());

    try {
      const res = await fetch(`/api/materials?${params.toString()}`, { signal });
      if (!res.ok) throw new Error("Failed to load study materials");
      const data = await res.json();
      setMaterials(data.materials || []);
      setVisibleCount(48);
      setVisibleSubjectCount(25);
      if (Array.isArray(data.bookmarks)) {
        setBookmarks(data.bookmarks);
      }
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") return;
      setMaterials([]);
      toast("Unable to load study materials right now. Please try again.", "error");
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [year, branch, semester, unit, materialType, query, setBookmarks, toast]);

  useEffect(() => {
    const controller = new AbortController();
    fetchMaterials(controller.signal);
    return () => controller.abort();
  }, [fetchMaterials]);

  const handleViewPdf = (mat: StudyMaterial) => {
    setViewingMaterial(mat);
    try {
      const prev: string[] = JSON.parse(
        localStorage.getItem("engibuddy_recent_notes") || "[]"
      );
      const next = [mat.id, ...prev.filter((x) => x !== mat.id)].slice(0, 6);
      localStorage.setItem("engibuddy_recent_notes", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleDownload = (mat: StudyMaterial) => {
    window.open(`/api/materials/${mat.id}/file?download=true`, "_blank");
    setMaterials((prev) =>
      prev.map((m) => (m.id === mat.id ? { ...m, downloads: m.downloads + 1 } : m))
    );
  };

  const handleBookmark = async (matId: string) => {
    if (!user) {
      toast("Please sign in to bookmark study materials.", "info");
      return;
    }
    const res = await fetch(`/api/materials/${matId}/bookmark`, { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      setBookmarks(data.bookmarks);
      toast(data.bookmarked ? "Added to bookmarks" : "Removed bookmark", "success");
    }
  };

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingMaterial) return;
    setSubmittingReport(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType: "material",
          targetId: reportingMaterial.id,
          reason: reportReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to report");
      toast(data.message, "success");
      setReportingMaterial(null);
      setReportReason("");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not submit report", "error");
    } finally {
      setSubmittingReport(false);
    }
  };

  const displayed = onlyBookmarked
    ? materials.filter((m) => bookmarks.includes(m.id))
    : materials;
  const pagedDisplayed = displayed.slice(0, visibleCount);
  const subjectGroups = Array.from(
    displayed.reduce((acc, mat) => {
      const key = `${mat.subjectCode || ""}|${mat.subject}`;
      const list = acc.get(key) || [];
      list.push(mat);
      acc.set(key, list);
      return acc;
    }, new Map<string, StudyMaterial[]>())
  );
  const visibleSubjectGroups = subjectGroups.slice(0, visibleSubjectCount);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              SPPU Study Material Library
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Organized by SPPU Engineering Year, Branch, Semester, Subject & Unit.
            </p>
          </div>
          <Link
            href="/upload"
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-orange-600"
          >
            <Plus className="h-4 w-4" />
            Upload & Earn (+25 pts)
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, subject, uploader..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              aria-label="Filter by Year"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="All">All Years (SPPU)</option>
              {ENGINEERING_YEARS.map((y) => (
                <option key={y.value} value={y.value}>
                  {y.label}
                </option>
              ))}
            </select>

            <select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              aria-label="Filter by Branch"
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
              aria-label="Filter by Semester"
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
              value={materialType}
              onChange={(e) => setMaterialType(e.target.value)}
              aria-label="Filter by Material Type"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="All">All Material Types</option>
              {MATERIAL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                aria-label="Filter by Unit"
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="All">All Units</option>
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setOnlyBookmarked((b) => !b)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  onlyBookmarked
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                Bookmarked Only ({bookmarks.length})
              </button>

              <button
                type="button"
                onClick={() => setGroupBySubject((g) => !g)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  groupBySubject
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                Subject-Wise View
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setQuery("");
                setYear("All");
                setBranch("All");
                setSemester("All");
                setUnit("All");
                setMaterialType("All");
                setOnlyBookmarked(false);
              }}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <CardGridSkeleton count={6} />
        ) : displayed.length === 0 ? (
          <EmptyState
            title="No study materials match these filters"
            description="Try clearing a filter or be the first student to upload notes for this SPPU unit and earn +25 contributor points!"
            action={
              <Link
                href="/upload"
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-sm font-bold text-white"
              >
                <Plus className="h-4 w-4" /> + Upload Material
              </Link>
            }
          />
        ) : groupBySubject ? (
          <div className="space-y-4">
            {visibleSubjectGroups.map(([key, items]) => {
              const first = items[0];
              return (
                <div
                  key={key}
                  className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      {first.subjectCode && (
                        <span className="rounded-lg bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">
                          {first.subjectCode}
                        </span>
                      )}
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                        {first.subject}
                      </h2>
                    </div>
                    <span className="text-xs font-semibold text-slate-500">
                      {items.length} {items.length === 1 ? "item" : "items"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {items.map((mat) => (
                      <div
                        key={mat.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800"
                      >
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold text-blue-600 uppercase">
                            {mat.materialType}
                            {mat.examSession ? ` • ${mat.examSession}` : ""}
                          </span>
                          <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                            {mat.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {mat.year} {mat.branch} • Sem {mat.semester} • {mat.unit}
                          </p>
                        </div>
                        <button
                          onClick={() => handleViewPdf(mat)}
                          className="shrink-0 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                        >
                          {mat.materialType === "Video Lectures" ? "Watch" : "Open"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            {subjectGroups.length > visibleSubjectCount && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleSubjectCount((c) => c + 25)}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  Show More Subjects ({subjectGroups.length - visibleSubjectCount} remaining)
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {pagedDisplayed.map((mat) => {
              const isBookmarked = bookmarks.includes(mat.id);
              return (
                <div
                  key={mat.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        {mat.materialType}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleBookmark(mat.id)}
                          title="Bookmark"
                          className={`rounded-lg p-1.5 transition ${
                            isBookmarked
                              ? "bg-orange-50 text-orange-500 dark:bg-orange-950/50"
                              : "text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                          }`}
                        >
                          <Bookmark
                            className="h-4 w-4"
                            fill={isBookmarked ? "currentColor" : "none"}
                          />
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                      {mat.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                      {mat.description || "SPPU academic reference document"}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                      {mat.subjectCode && (
                        <span className="rounded-lg bg-blue-50 px-2 py-0.5 font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                          {mat.subjectCode}
                        </span>
                      )}
                      {mat.examSession && (
                        <span className="rounded-lg bg-orange-50 px-2 py-0.5 font-bold text-orange-700 dark:bg-orange-950/60 dark:text-orange-300">
                          {mat.examSession}
                        </span>
                      )}
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                        {mat.university} • {mat.year}
                      </span>
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                        {mat.branch} • Sem {mat.semester}
                      </span>
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                        {mat.unit}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div className="mb-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 truncate">
                        <User className="h-3 w-3" /> {mat.uploaderName}
                      </span>
                      <span>
                        {new Date(mat.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}{" "}
                        • {mat.downloads} downloads
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewPdf(mat)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700"
                      >
                        {mat.materialType === "Video Lectures" ? (
                          <>
                            <PlayCircle className="h-3.5 w-3.5" /> Watch Video
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" /> View PDF
                          </>
                        )}
                      </button>
                      {mat.hasFile && (
                        <button
                          onClick={() => handleDownload(mat)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Download className="h-3.5 w-3.5" /> Download
                        </button>
                      )}
                      <button
                        onClick={() => {
                          if (!user) {
                            toast("Sign in to report incorrect materials.", "info");
                            return;
                          }
                          setReportingMaterial(mat);
                        }}
                        title="Report incorrect material"
                        className="rounded-xl border border-slate-200 p-2 text-slate-400 hover:border-red-200 hover:text-red-500 dark:border-slate-700"
                      >
                        <Flag className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            </div>
            {displayed.length > visibleCount && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 48)}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  Show More ({displayed.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* PDF Viewer Modal */}
      {viewingMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs">
          <div className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {viewingMaterial.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {viewingMaterial.subject} • {viewingMaterial.fileName}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {viewingMaterial.hasFile && (
                  <button
                    onClick={() => handleDownload(viewingMaterial)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </button>
                )}
                <button
                  onClick={() => setViewingMaterial(null)}
                  className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-slate-100 dark:bg-slate-950">
              {viewingMaterial.materialType === "Video Lectures" ||
              viewingMaterial.fileMime?.startsWith("video/") ? (
                (() => {
                  const ytEmbed = getYouTubeEmbedUrl(viewingMaterial.videoUrl);
                  if (ytEmbed) {
                    return (
                      <iframe
                        title={viewingMaterial.title}
                        src={ytEmbed}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    );
                  }
                  const src =
                    viewingMaterial.videoUrl ||
                    `/api/materials/${viewingMaterial.id}/file`;
                  return (
                    <video
                      controls
                      autoPlay
                      src={src}
                      className="h-full w-full bg-black object-contain"
                    />
                  );
                })()
              ) : (
                <iframe
                  title={viewingMaterial.title}
                  src={`/api/materials/${viewingMaterial.id}/file`}
                  className="h-full w-full border-0"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {reportingMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <form
            onSubmit={submitReport}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900"
          >
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Report Incorrect Material
            </h3>
            <p className="mt-1 text-xs text-slate-500">{reportingMaterial.title}</p>
            <textarea
              required
              rows={3}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Explain what is incorrect (wrong semester, broken file, syllabus mismatch)..."
              className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none dark:border-slate-700 dark:bg-slate-800"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportingMaterial(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingReport}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
              >
                {submittingReport ? "Submitting..." : "Submit Report"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}

export default function LibraryPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading library...</div>}>
      <LibraryContent />
    </Suspense>
  );
}
