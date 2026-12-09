"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Crown,
  FileUp,
  FolderKanban,
  Trophy,
  UploadCloud,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/context/AppContext";
import {
  BRANCHES,
  CONTRIBUTOR_POINTS_PER_APPROVAL,
  ENGINEERING_YEARS,
  OTHER_MATERIAL_TYPES,
  SEMESTERS,
  UNITS,
} from "@/lib/constants";
import type { StudyMaterial } from "@/types";

interface TopContributor {
  id: string;
  name: string;
  branch: string;
  year: string;
  contributorPoints: number;
}

const PRO_REWARD_COST = 100;

export default function UploadMaterialPage() {
  const { user, refreshUser, toast } = useApp();
  const [uploadTab, setUploadTab] = useState<"notes" | "study_material">("notes");
  const [title, setTitle] = useState("");
  const [university, setUniversity] = useState("SPPU");
  const [year, setYear] = useState("SE");
  const [branch, setBranch] = useState("Computer");
  const [semester, setSemester] = useState(3);
  const [subject, setSubject] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const [examSession, setExamSession] = useState("");
  const [unit, setUnit] = useState("Unit 1");
  const [materialType, setMaterialType] = useState("Notes");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [redeeming, setRedeeming] = useState(false);
  const [submissions, setSubmissions] = useState<StudyMaterial[]>([]);
  const [topContributors, setTopContributors] = useState<TopContributor[]>([]);

  const loadMySubmissions = useCallback(async () => {
    if (!user) return;
    const res = await fetch("/api/materials?mine=true");
    if (res.ok) {
      const data = await res.json();
      setSubmissions(data.materials || []);
      if (Array.isArray(data.topContributors)) {
        setTopContributors(data.topContributors);
      }
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setBranch(user.branch);
      setYear(user.year);
      setSemester(user.semester);
      loadMySubmissions();
    }
  }, [user, loadMySubmissions]);

  const switchTab = (next: "notes" | "study_material") => {
    setUploadTab(next);
    setMaterialType(next === "notes" ? "Notes" : "Question Papers");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast("Please sign in first to upload study materials.", "error");
      return;
    }
    if (!file) {
      toast("Select a PDF, DOCX, PPTX, or image file.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("title", title);
      fd.append("university", university);
      fd.append("year", year);
      fd.append("branch", branch);
      fd.append("semester", String(semester));
      fd.append("subject", subject);
      if (subjectCode.trim()) fd.append("subjectCode", subjectCode.trim());
      if (examSession.trim()) fd.append("examSession", examSession.trim());
      fd.append("unit", unit);
      fd.append("materialType", uploadTab === "notes" ? "Notes" : materialType);
      fd.append("description", description);
      fd.append("file", file);

      const res = await fetch("/api/materials", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      toast(data.message, "success");
      setTitle("");
      setSubject("");
      setSubjectCode("");
      setExamSession("");
      setDescription("");
      setFile(null);
      await loadMySubmissions();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Upload failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRedeemPro = async () => {
    if (!user || redeeming) return;
    setRedeeming(true);
    try {
      const res = await fetch("/api/rewards/redeem", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Redemption failed");
      await refreshUser();
      await loadMySubmissions();
      toast(data.message, "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not redeem points", "error");
    } finally {
      setRedeeming(false);
    }
  };

  const approvedCount = submissions.filter((s) => s.status === "approved").length;
  const pendingCount = submissions.filter((s) => s.status === "pending").length;
  const currentPoints = user?.contributorPoints || 0;
  const progressPct = Math.min(100, Math.round((currentPoints / PRO_REWARD_COST) * 100));

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Upload & Earn Contributor Points
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Share your notes, solved PYQs, or lab manuals. Earn{" "}
              <strong className="text-orange-500">
                +{CONTRIBUTOR_POINTS_PER_APPROVAL} Contributor Points
              </strong>{" "}
              on every approved upload and redeem points for EngiBuddy Pro.
            </p>
          </div>
          {user && (
            <div className="inline-flex items-center gap-2 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-bold text-orange-700 dark:border-orange-900/50 dark:bg-orange-950/40 dark:text-orange-300">
              <Award className="h-4 w-4" />
              Balance: {user.contributorPoints} pts
            </div>
          )}
        </div>

        {/* Earnings & Rewards Overview */}
        {user ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-semibold text-slate-500">Contributor Points</p>
              <p className="mt-1 text-2xl font-extrabold text-orange-500">
                {currentPoints} pts
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-semibold text-slate-500">Approved Uploads</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-600">
                {approvedCount}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-semibold text-slate-500">Pending Review</p>
              <p className="mt-1 text-2xl font-extrabold text-blue-600">
                {pendingCount}
              </p>
            </div>
            <div className="flex flex-col justify-between rounded-2xl border border-orange-200 bg-orange-50/60 p-4 dark:border-orange-900/50 dark:bg-orange-950/20">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
                  <span className="inline-flex items-center gap-1">
                    <Crown className="h-3.5 w-3.5 text-orange-500" />
                    Pro Reward
                  </span>
                  <span>
                    {Math.min(currentPoints, PRO_REWARD_COST)}/{PRO_REWARD_COST} pts
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-orange-200/70 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-orange-500 transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                disabled={currentPoints < PRO_REWARD_COST || redeeming}
                onClick={handleRedeemPro}
                className="mt-3 w-full rounded-xl bg-orange-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {redeeming ? "Redeeming..." : "Redeem 100 pts → 1 Mo Pro"}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
            <span>Sign in to upload notes or study materials, earn points, and unlock Pro rewards.</span>
            <Link
              href="/auth"
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white"
            >
              Sign In
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left 2 Cols: Upload Form */}
          <div className="space-y-4 lg:col-span-2">
            {/* Separate Student Tabs: Notes vs Study Material */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => switchTab("notes")}
                className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-left transition ${
                  uploadTab === "notes"
                    ? "border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40"
                    : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                }`}
              >
                <BookOpen
                  className={`h-5 w-5 shrink-0 ${
                    uploadTab === "notes" ? "text-blue-600" : "text-slate-400"
                  }`}
                />
                <div>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Upload Notes
                  </p>
                  <p className="text-[11px] text-slate-500">Handwritten or typed unit notes</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => switchTab("study_material")}
                className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-left transition ${
                  uploadTab === "study_material"
                    ? "border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40"
                    : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                }`}
              >
                <FolderKanban
                  className={`h-5 w-5 shrink-0 ${
                    uploadTab === "study_material" ? "text-blue-600" : "text-slate-400"
                  }`}
                />
                <div>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Upload Study Material
                  </p>
                  <p className="text-[11px] text-slate-500">PYQs, Manuals, PPTs & Labs</p>
                </div>
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {uploadTab === "notes" ? "Notes Title *" : "Study Material Title *"}
                  </label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      uploadTab === "notes"
                        ? "e.g. DBMS Unit 2 Normalization Complete Handwritten Notes"
                        : "e.g. SPPU FDS Dec 2024 Solved Question Paper"
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    University
                  </label>
                  <input
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Engineering Year
                  </label>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    {ENGINEERING_YEARS.map((y) => (
                      <option key={y.value} value={y.value}>
                        {y.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Branch
                  </label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    {BRANCHES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Semester
                  </label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    {SEMESTERS.map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Subject *
                  </label>
                  <input
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Fundamentals of Data Structures"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Subject Code
                    </label>
                    <input
                      value={subjectCode}
                      onChange={(e) => setSubjectCode(e.target.value)}
                      placeholder="e.g. 210242"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Exam Session (for PYQs)
                    </label>
                    <input
                      value={examSession}
                      onChange={(e) => setExamSession(e.target.value)}
                      placeholder="e.g. May 2024"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Unit
                    </label>
                    <select
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Material Type
                    </label>
                    {uploadTab === "notes" ? (
                      <div className="rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        Notes
                      </div>
                    ) : (
                      <select
                        value={materialType}
                        onChange={(e) => setMaterialType(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                      >
                        {OTHER_MATERIAL_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Mention syllabus pattern (2019/2024), topics covered, or solved years..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Select PDF, DOCX, PPTX, or Image (Max 15 MB) *
                  </label>
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-blue-500 dark:border-slate-700 dark:bg-slate-800/50">
                    <FileUp className="mb-2 h-7 w-7 text-blue-600" />
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {file ? file.name : "Click to choose a file from your device"}
                    </span>
                    <span className="mt-1 text-xs text-slate-500">
                      Accepted: .pdf, .docx, .pptx, .png, .jpg
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.docx,.pptx,.png,.jpg,.jpeg,.webp"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || !user}
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-orange-600 disabled:opacity-50"
              >
                <UploadCloud className="h-4 w-4" />
                {submitting
                  ? "Uploading Securely..."
                  : uploadTab === "notes"
                    ? "Submit Notes & Earn +25 pts"
                    : "Submit Study Material & Earn +25 pts"}
              </button>
            </form>
          </div>

          {/* Right Col: How it Works + Top Contributors */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                How Upload & Earn Works
              </h2>
              <ol className="mt-3 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    1
                  </span>
                  <span>Upload clear SPPU notes, PYQs, or practical manuals.</span>
                </li>
                <li className="flex gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    2
                  </span>
                  <span>Admins review and publish your upload to the Library.</span>
                </li>
                <li className="flex gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-700 dark:bg-orange-950 dark:text-orange-300">
                    3
                  </span>
                  <span>
                    Earn <strong>+{CONTRIBUTOR_POINTS_PER_APPROVAL} Contributor Points</strong>{" "}
                    for every approved upload.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    4
                  </span>
                  <span>
                    Redeem <strong>{PRO_REWARD_COST} pts</strong> for 1 Month of EngiBuddy Pro.
                  </span>
                </li>
              </ol>
            </div>

            {topContributors.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                  <Trophy className="h-4 w-4 text-orange-500" />
                  Top Student Contributors
                </h2>
                <div className="space-y-2 text-xs">
                  {topContributors.map((c, idx) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60"
                    >
                      <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
                        #{idx + 1} {c.name}{" "}
                        <span className="font-normal text-slate-500">
                          ({c.year} {c.branch})
                        </span>
                      </span>
                      <span className="shrink-0 font-bold text-orange-500">
                        {c.contributorPoints} pts
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Submission Status Workflow */}
        {user && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-base font-extrabold text-slate-900 dark:text-white">
              My Uploaded Submissions ({submissions.length})
            </h2>
            {submissions.length === 0 ? (
              <p className="text-sm text-slate-500">
                You haven&apos;t uploaded any notes or study materials yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {submissions.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 dark:border-slate-800"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.materialType} • {item.year} {item.branch} Sem {item.semester} •{" "}
                        {item.subject}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                        item.status === "approved"
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : item.status === "rejected"
                            ? "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300"
                            : "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                      }`}
                    >
                      {item.status === "approved" ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : item.status === "rejected" ? (
                        <XCircle className="h-3.5 w-3.5" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      {item.status === "pending"
                        ? "Pending Review"
                        : item.status === "approved"
                          ? "Approved (+25 pts)"
                          : "Rejected"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
