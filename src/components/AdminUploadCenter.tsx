"use client";

import React, { useState } from "react";
import { BookOpen, FileText, FileUp, Film, FolderKanban, Link2, UploadCloud } from "lucide-react";
import {
  BRANCHES,
  ENGINEERING_YEARS,
  OTHER_MATERIAL_TYPES,
  SEMESTERS,
  UNITS,
} from "@/lib/constants";
import type { MaterialType } from "@/types";

type UploadSection = "video" | "notes" | "other";

const SECTION_META: {
  id: UploadSection;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "video",
    label: "Upload Video",
    desc: "Publish video lectures by uploading an MP4/WebM file or pasting a video URL.",
    icon: Film,
  },
  {
    id: "notes",
    label: "Upload Notes",
    desc: "Publish unit-wise lecture notes and handwritten/typed study PDFs.",
    icon: BookOpen,
  },
  {
    id: "other",
    label: "Upload Other Material",
    desc: "Publish Question Papers, Solved Papers, Practical Manuals, Lab Assignments, PPTs & Reference PDFs.",
    icon: FolderKanban,
  },
];

interface AdminUploadCenterProps {
  onPublished: () => Promise<void> | void;
  toast: (msg: string, type?: "success" | "error" | "info") => void;
}

export function AdminUploadCenter({ onPublished, toast }: AdminUploadCenterProps) {
  const [section, setSection] = useState<UploadSection>("video");
  const [videoSourceMode, setVideoSourceMode] = useState<"file" | "url">("file");

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const [examSession, setExamSession] = useState("");
  const [year, setYear] = useState("SE");
  const [branch, setBranch] = useState("Computer");
  const [semester, setSemester] = useState(3);
  const [unit, setUnit] = useState("Unit 1");
  const [otherType, setOtherType] = useState<MaterialType>("Question Papers");
  const [duration, setDuration] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const activeMaterialType: MaterialType =
    section === "video" ? "Video Lectures" : section === "notes" ? "Notes" : otherType;

  const switchSection = (next: UploadSection) => {
    setSection(next);
    setFile(null);
    setVideoUrl("");
    setDuration("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (section === "video") {
      if (videoSourceMode === "file" && !file) {
        toast("Please select a video file (.mp4, .webm, .mov, .mkv).", "error");
        return;
      }
      if (videoSourceMode === "url" && !videoUrl.trim()) {
        toast("Please enter a valid video URL.", "error");
        return;
      }
    } else if (!file) {
      toast("Please choose a document or image file to upload.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("title", title);
      fd.append("university", "SPPU");
      fd.append("year", year);
      fd.append("branch", branch);
      fd.append("semester", String(semester));
      fd.append("subject", subject);
      if (subjectCode.trim()) fd.append("subjectCode", subjectCode.trim());
      if (examSession.trim()) fd.append("examSession", examSession.trim());
      fd.append("unit", unit);
      fd.append("materialType", activeMaterialType);
      fd.append("description", description);

      if (section === "video") {
        if (duration.trim()) fd.append("duration", duration.trim());
        if (videoSourceMode === "url") {
          fd.append("videoUrl", videoUrl.trim());
        } else if (file) {
          fd.append("file", file);
        }
      } else if (file) {
        fd.append("file", file);
      }

      const res = await fetch("/api/materials", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      toast(data.message || `${activeMaterialType} published!`, "success");
      setTitle("");
      setSubject("");
      setSubjectCode("");
      setExamSession("");
      setDescription("");
      setVideoUrl("");
      setDuration("");
      setFile(null);
      await onPublished();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Upload failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const currentMeta = SECTION_META.find((s) => s.id === section)!;

  return (
    <div className="space-y-5">
      {/* 3 Separate Upload Type Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {SECTION_META.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => switchSection(item.id)}
              className={`rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-blue-600 bg-blue-50/70 shadow-xs dark:border-blue-500 dark:bg-blue-950/40"
                  : "border-slate-200 bg-slate-50/60 hover:border-blue-300 dark:border-slate-800 dark:bg-slate-800/40"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    active
                      ? "bg-blue-600 text-white"
                      : "bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {item.label}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-5 dark:border-slate-800 dark:bg-slate-800/30"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              {currentMeta.label}
            </h3>
            <p className="text-xs text-slate-500">
              Admin uploads publish directly to the Study Library as approved content.
            </p>
          </div>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            Category: {activeMaterialType}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {section === "video" ? "Video Title *" : section === "notes" ? "Notes Title *" : "Material Title *"}
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                section === "video"
                  ? "e.g. FDS Unit 2: Sparse Matrix Fast Transpose Explained"
                  : section === "notes"
                    ? "e.g. DBMS Unit 2 Normalization Complete Notes"
                    : "e.g. SPPU Dec 2024 OOP Solved Question Paper"
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
            />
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
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Subject Code
              </label>
              <input
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                placeholder="e.g. 210242"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Exam Session (PYQs)
              </label>
              <input
                value={examSession}
                onChange={(e) => setExamSession(e.target.value)}
                placeholder="e.g. May 2024"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>

          {section === "other" ? (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Material Category *
              </label>
              <select
                value={otherType}
                onChange={(e) => setOtherType(e.target.value as MaterialType)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                {OTHER_MATERIAL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          ) : section === "video" ? (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Duration (optional)
              </label>
              <input
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g. 24:30"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          ) : (
            <div className="flex items-end">
              <div className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                <FileText className="h-4 w-4 text-blue-600" />
                Publishing under Notes
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 sm:col-span-2 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Year
              </label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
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
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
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
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                {SEMESTERS.map((s) => (
                  <option key={s} value={s}>
                    Sem {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Unit
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Topics covered, syllabus pattern, or exam tips..."
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          {section === "video" && (
            <div className="space-y-3 sm:col-span-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setVideoSourceMode("file");
                    setVideoUrl("");
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                    videoSourceMode === "file"
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  <FileUp className="h-3.5 w-3.5" />
                  Upload Video File
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVideoSourceMode("url");
                    setFile(null);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                    videoSourceMode === "url"
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5" />
                  Paste Video URL (YouTube / MP4)
                </button>
              </div>

              {videoSourceMode === "url" ? (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Video URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=... or direct .mp4 URL"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-5 text-center transition hover:border-blue-500 dark:border-slate-700 dark:bg-slate-900">
                  <Film className="mb-1.5 h-6 w-6 text-blue-600" />
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {file ? file.name : "Choose video file (.mp4, .webm, .mov, .mkv — up to 100 MB)"}
                  </span>
                  <input
                    type="file"
                    accept=".mp4,.webm,.mov,.mkv,video/*"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          )}

          {section !== "video" && (
            <div className="sm:col-span-2">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-5 text-center transition hover:border-blue-500 dark:border-slate-700 dark:bg-slate-900">
                <FileUp className="mb-1.5 h-6 w-6 text-blue-600" />
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {file ? file.name : "Choose file (.pdf, .docx, .pptx, .png, .jpg — up to 15 MB)"}
                </span>
                <input
                  type="file"
                  accept=".pdf,.docx,.pptx,.png,.jpg,.jpeg,.webp"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
        >
          <UploadCloud className="h-4 w-4" />
          {submitting ? "Publishing..." : `Publish ${activeMaterialType}`}
        </button>
      </form>
    </div>
  );
}
