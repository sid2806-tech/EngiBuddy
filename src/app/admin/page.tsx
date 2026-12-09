"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UploadCloud,
  XCircle,
} from "lucide-react";
import { AdminUploadCenter } from "@/components/AdminUploadCenter";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/context/AppContext";
import { BRANCHES } from "@/lib/constants";
import type {
  Advertisement,
  Certificate,
  Course,
  Internship,
  MaterialReport,
  MockTest,
  PaymentRecord,
  StudyMaterial,
  UserProfile,
} from "@/types";

interface AdminPayload {
  stats: {
    totalStudents: number;
    totalMaterials: number;
    pendingMaterials: number;
    totalCourses: number;
    totalCertificates: number;
    totalInternships: number;
    openReports: number;
    totalRevenueInr: number;
  };
  materials: StudyMaterial[];
  students: UserProfile[];
  reports: MaterialReport[];
  courses: Course[];
  internships: Internship[];
  certificates: Certificate[];
  payments: PaymentRecord[];
  ads: Advertisement[];
  mockTests: MockTest[];
}

export default function AdminDashboardPage() {
  const { user, loadingUser, refreshUser, toast } = useApp();
  const [data, setData] = useState<AdminPayload | null>(null);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [tab, setTab] = useState<
    "upload" | "approvals" | "students" | "courses" | "internships" | "tests" | "reports" | "ads"
  >("upload");
  const [materialFilter, setMaterialFilter] = useState<
    "all" | "pending" | "videos" | "notes" | "other"
  >("all");

  // Quick creation forms
  const [intTitle, setIntTitle] = useState("");
  const [intCompany, setIntCompany] = useState("");
  const [intSkills, setIntSkills] = useState("React, TypeScript");
  const [courseTitle, setCourseTitle] = useState("");
  const [courseCategory, setCourseCategory] = useState("Web Development");
  const [courseLevel, setCourseLevel] = useState("Basic");
  const [adTitle, setAdTitle] = useState("");
  const [adSponsor, setAdSponsor] = useState("");
  const [testTitle, setTestTitle] = useState("");
  const [testBranch, setTestBranch] = useState("Computer");

  const loadAdmin = useCallback(async () => {
    const res = await fetch("/api/admin");
    if (res.ok) {
      const json = await res.json();
      setData(json);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      loadAdmin();
    }
  }, [user, loadAdmin]);

  const reviewMaterial = async (materialId: string, status: "approved" | "rejected") => {
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "review_material", materialId, status }),
    });
    if (res.ok) {
      toast(
        status === "approved"
          ? "Material approved! +25 contributor points awarded."
          : "Material rejected.",
        "success"
      );
      await loadAdmin();
    }
  };

  const deleteMaterial = async (materialId: string) => {
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_material", materialId }),
    });
    if (res.ok) {
      toast("Material removed from library.", "success");
      await loadAdmin();
    }
  };

  const resolveReport = async (reportId: string, status: "resolved" | "dismissed") => {
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "resolve_report", reportId, status }),
    });
    if (res.ok) {
      toast(`Report ${status}`, "success");
      await loadAdmin();
    }
  };

  const addInternship = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/internships", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company: intCompany,
        title: intTitle,
        skills: intSkills.split(",").map((s) => s.trim()).filter(Boolean),
        duration: "3 Months",
        stipendType: "Paid",
        stipendAmount: "₹10,000 / month",
        workMode: "Remote",
        location: "Remote",
        deadline: "2027-01-31",
        description: "Published via EngiBuddy Admin Portal.",
        isDemo: false,
      }),
    });
    if (res.ok) {
      toast("Internship published!", "success");
      setIntTitle("");
      setIntCompany("");
      await loadAdmin();
    }
  };

  const addCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_course",
        title: courseTitle,
        category: courseCategory,
        level: courseLevel,
      }),
    });
    if (res.ok) {
      toast("Course added to Internship Hub!", "success");
      setCourseTitle("");
      await loadAdmin();
    }
  };

  const addMockTest = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/exam-prep", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_test",
        title: testTitle,
        branch: testBranch,
        semester: 3,
        subject: "Core Engineering",
        unit: "Unit 1",
        durationMinutes: 10,
        questions: [
          {
            id: "q-new-1",
            question: "Which HTTP method creates a resource?",
            options: ["GET", "POST", "HEAD", "OPTIONS"],
            correctIndex: 1,
            explanation: "POST submits a payload to create a new resource.",
          },
        ],
      }),
    });
    if (res.ok) {
      toast("Mock test created!", "success");
      setTestTitle("");
      await loadAdmin();
    }
  };

  const addAd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_ad",
        title: adTitle,
        sponsor: adSponsor,
      }),
    });
    if (res.ok) {
      toast("Ad banner created!", "success");
      setAdTitle("");
      setAdSponsor("");
      await loadAdmin();
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: adminEmail, password: adminPassword }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Invalid credentials");
      if (json.user?.role !== "admin") {
        await fetch("/api/auth/logout", { method: "POST" });
        await refreshUser();
        throw new Error("Administrator access required.");
      }
      await refreshUser();
      toast("Signed in to Admin Panel.", "success");
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setLoggingIn(false);
    }
  };

  if (loadingUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-8 text-sm text-slate-500 dark:bg-slate-950">
        Checking permissions...
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 dark:bg-slate-950">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5 text-center">
            <ShieldAlert className="mx-auto mb-2.5 h-9 w-9 text-blue-600" />
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Admin Sign In
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Restricted to authorized EngiBuddy administrators only.
            </p>
          </div>

          {loginError && (
            <div className="mb-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:bg-red-950/60 dark:text-red-300">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="Enter admin email"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Password
              </label>
              <input
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {loggingIn ? "Signing In..." : "Sign In to Admin Panel"}
            </button>
          </form>

          <div className="mt-4 text-center">
            <Link href="/dashboard" className="text-xs font-semibold text-slate-500 hover:text-blue-600">
              ← Back to Student Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
              <ShieldCheck className="h-6 w-6 text-blue-600" />
              EngiBuddy Admin Dashboard
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Approve uploaded notes, manage syllabus, courses, internships, mock tests, ads &
              revenue.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTab("upload")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600"
          >
            <UploadCloud className="h-4 w-4" /> Upload Video / Notes / Material
          </button>
        </div>

        {/* Analytics Cards */}
        {data && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Pending PDF Reviews", value: data.stats.pendingMaterials, accent: "text-orange-500" },
              { label: "Registered Students", value: data.stats.totalStudents, accent: "text-blue-600" },
              { label: "Open Reports", value: data.stats.openReports, accent: "text-red-600" },
              { label: "Verified Revenue", value: `₹${data.stats.totalRevenueInr}`, accent: "text-emerald-600" },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
                <p className={`mt-1 text-2xl font-extrabold ${kpi.accent}`}>{kpi.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "upload", label: "Upload Video / Notes / Material" },
            { id: "approvals", label: "Material Queue & Approvals" },
            { id: "students", label: "Students" },
            { id: "courses", label: "Courses & Certs" },
            { id: "internships", label: "Internships" },
            { id: "tests", label: "Mock Tests" },
            { id: "reports", label: "Reports" },
            { id: "ads", label: "Ads & Revenue" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                tab === t.id
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {data && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            {tab === "upload" && (
              <AdminUploadCenter onPublished={loadAdmin} toast={toast} />
            )}

            {tab === "approvals" && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold">
                    Study Material Queue ({data.materials.length} total)
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: "all", label: "All" },
                      { id: "pending", label: "Pending Review" },
                      { id: "videos", label: "Videos" },
                      { id: "notes", label: "Notes" },
                      { id: "other", label: "Other Material" },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setMaterialFilter(f.id as typeof materialFilter)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                          materialFilter === f.id
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
                {data.materials
                  .filter((mat) => {
                    if (materialFilter === "pending") return mat.status === "pending";
                    if (materialFilter === "videos") return mat.materialType === "Video Lectures";
                    if (materialFilter === "notes") return mat.materialType === "Notes";
                    if (materialFilter === "other") {
                      return (
                        mat.materialType !== "Video Lectures" &&
                        mat.materialType !== "Notes"
                      );
                    }
                    return true;
                  })
                  .sort((a, b) =>
                    a.status === "pending" && b.status !== "pending"
                      ? -1
                      : a.status !== "pending" && b.status === "pending"
                        ? 1
                        : 0
                  )
                  .slice(0, 80)
                  .map((mat) => (
                  <div
                    key={mat.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3.5 dark:border-slate-800"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            mat.status === "approved"
                              ? "bg-emerald-50 text-emerald-700"
                              : mat.status === "rejected"
                                ? "bg-red-50 text-red-700"
                                : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {mat.status}
                        </span>
                        <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                          {mat.materialType}
                        </span>
                        <p className="truncate text-sm font-bold">{mat.title}</p>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {mat.year} {mat.branch} Sem {mat.semester} • {mat.subject} • By{" "}
                        {mat.uploaderName}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {mat.videoUrl ? (
                        <a
                          href={mat.videoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700"
                        >
                          <Eye className="h-3.5 w-3.5" /> Watch
                        </a>
                      ) : (
                        <a
                          href={`/api/materials/${mat.id}/file`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700"
                        >
                          <Eye className="h-3.5 w-3.5" /> Inspect
                        </a>
                      )}
                      {mat.status !== "approved" && (
                        <button
                          onClick={() => reviewMaterial(mat.id, "approved")}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approve (+25 pts)
                        </button>
                      )}
                      {mat.status !== "rejected" && (
                        <button
                          onClick={() => reviewMaterial(mat.id, "rejected")}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      )}
                      <button
                        onClick={() => deleteMaterial(mat.id)}
                        title="Delete material"
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-red-200 hover:text-red-600 dark:border-slate-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "students" && (
              <div className="space-y-3">
                <h2 className="text-base font-extrabold">Registered Users ({data.students.length})</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                        <th className="py-2">Name</th>
                        <th className="py-2">Email</th>
                        <th className="py-2">Branch / Sem</th>
                        <th className="py-2">Points</th>
                        <th className="py-2">Role / Plan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.students.map((s) => (
                        <tr key={s.id} className="border-b border-slate-100 dark:border-slate-800/60">
                          <td className="py-2.5 font-bold">{s.name}</td>
                          <td className="py-2.5 text-slate-500">{s.email}</td>
                          <td className="py-2.5">
                            {s.year} {s.branch} • Sem {s.semester}
                          </td>
                          <td className="py-2.5 font-bold text-orange-500">
                            {s.contributorPoints}
                          </td>
                          <td className="py-2.5 uppercase">
                            {s.role} / {s.subscriptionTier}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "courses" && (
              <div className="space-y-4">
                <form onSubmit={addCourse} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                  <input
                    required
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    placeholder="New Course Title"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-800"
                  />
                  <input
                    value={courseCategory}
                    onChange={(e) => setCourseCategory(e.target.value)}
                    placeholder="Category"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                  <div className="flex gap-2">
                    <select
                      value={courseLevel}
                      onChange={(e) => setCourseLevel(e.target.value)}
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="Basic">Basic (₹99)</option>
                      <option value="Intermediate">Intermediate (₹149)</option>
                      <option value="Advanced">Advanced (₹199)</option>
                    </select>
                    <button className="rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white">
                      Add
                    </button>
                  </div>
                </form>
                <p className="text-xs font-bold text-slate-500">
                  Active Courses: {data.courses.length} • Issued Certificates:{" "}
                  {data.certificates.length}
                </p>
              </div>
            )}

            {tab === "internships" && (
              <div className="space-y-4">
                <form onSubmit={addInternship} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                  <input
                    required
                    value={intCompany}
                    onChange={(e) => setIntCompany(e.target.value)}
                    placeholder="Company Name"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                  <input
                    required
                    value={intTitle}
                    onChange={(e) => setIntTitle(e.target.value)}
                    placeholder="Internship Title"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                  <input
                    value={intSkills}
                    onChange={(e) => setIntSkills(e.target.value)}
                    placeholder="Skills (comma separated)"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                  <button className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white">
                    Publish Internship
                  </button>
                </form>
                <div className="space-y-2 text-xs">
                  {data.internships.map((i) => (
                    <div key={i.id} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                      <strong>{i.title}</strong> — {i.company} ({i.workMode})
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "tests" && (
              <div className="space-y-4">
                <form onSubmit={addMockTest} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    required
                    value={testTitle}
                    onChange={(e) => setTestTitle(e.target.value)}
                    placeholder="Mock Test Title"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-800"
                  />
                  <div className="flex gap-2">
                    <select
                      value={testBranch}
                      onChange={(e) => setTestBranch(e.target.value)}
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                    >
                      {BRANCHES.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                    <button className="rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white">
                      Add Test
                    </button>
                  </div>
                </form>
                <div className="space-y-2 text-xs">
                  {data.mockTests.map((t) => (
                    <div key={t.id} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                      <strong>{t.title}</strong> ({t.branch} Sem {t.semester}) • {t.questions.length} MCQs
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "reports" && (
              <div className="space-y-3">
                <h2 className="text-base font-extrabold">Flagged Content Reports</h2>
                {data.reports.length === 0 ? (
                  <p className="text-xs text-slate-500">No reports filed.</p>
                ) : (
                  data.reports.map((rep) => (
                    <div
                      key={rep.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 text-xs dark:border-slate-800"
                    >
                      <div>
                        <p className="font-bold">
                          [{rep.targetType}] {rep.targetTitle}
                        </p>
                        <p className="text-slate-500">
                          Reason: {rep.reason} • By {rep.reporterName} • Status: {rep.status}
                        </p>
                      </div>
                      {rep.status === "open" && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => resolveReport(rep.id, "resolved")}
                            className="rounded-lg bg-emerald-600 px-3 py-1 font-bold text-white"
                          >
                            Resolve
                          </button>
                          <button
                            onClick={() => resolveReport(rep.id, "dismissed")}
                            className="rounded-lg border border-slate-200 px-3 py-1 font-semibold"
                          >
                            Dismiss
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "ads" && (
              <div className="space-y-4">
                <form onSubmit={addAd} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    required
                    value={adTitle}
                    onChange={(e) => setAdTitle(e.target.value)}
                    placeholder="Banner Text"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-800"
                  />
                  <div className="flex gap-2">
                    <input
                      required
                      value={adSponsor}
                      onChange={(e) => setAdSponsor(e.target.value)}
                      placeholder="Sponsor"
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                    />
                    <button className="rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white">
                      Add Ad
                    </button>
                  </div>
                </form>
                <div className="space-y-2 text-xs">
                  {data.ads.map((ad) => (
                    <div
                      key={ad.id}
                      className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60"
                    >
                      <span>
                        <strong>{ad.sponsor}:</strong> {ad.title}
                      </span>
                      <button
                        onClick={async () => {
                          await fetch("/api/admin", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ action: "toggle_ad", adId: ad.id }),
                          });
                          await loadAdmin();
                        }}
                        className={`rounded-lg px-3 py-1 font-bold ${
                          ad.active ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {ad.active ? "Active" : "Paused"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
