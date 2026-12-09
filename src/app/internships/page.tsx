"use client";

import React, { useEffect, useState } from "react";
import { Bookmark, Briefcase, Calendar, CheckCircle2, MapPin, Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { CardGridSkeleton } from "@/components/LoadingSkeleton";
import { useApp } from "@/context/AppContext";
import type { Internship, InternshipAction } from "@/types";

export default function InternshipsPage() {
  const { user, toast } = useApp();
  const [internships, setInternships] = useState<Internship[]>([]);
  const [actions, setActions] = useState<InternshipAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [stipendFilter, setStipendFilter] = useState("All");
  const [modeFilter, setModeFilter] = useState("All");

  useEffect(() => {
    fetch("/api/internships")
      .then((r) => r.json())
      .then((d) => {
        setInternships(d.internships || []);
        setActions(d.actions || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAction = async (id: string, type: "save" | "apply") => {
    if (!user) {
      toast("Please sign in to save or apply for internships.", "info");
      return;
    }
    const res = await fetch(`/api/internships/${id}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });
    const data = await res.json();
    if (res.ok) {
      setActions((prev) => [
        ...prev.filter((a) => a.internshipId !== id),
        data.action,
      ]);
      toast(
        type === "apply"
          ? "Application submitted!"
          : data.action.saved
            ? "Internship saved"
            : "Removed from saved",
        "success"
      );
    }
  };

  const filtered = internships.filter((item) => {
    if (stipendFilter !== "All" && item.stipendType !== stipendFilter) return false;
    if (modeFilter !== "All" && item.workMode !== modeFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.skills.some((s) => s.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Internship Opportunities
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Explore engineering internships across frontend, backend, cloud, and AI/ML tracks.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search role, company, or skill..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm outline-none dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <select
            value={stipendFilter}
            onChange={(e) => setStipendFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="All">Paid & Unpaid</option>
            <option value="Paid">Paid Only</option>
            <option value="Unpaid">Unpaid / Academic</option>
          </select>
          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="All">All Work Modes</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Onsite">Onsite</option>
          </select>
        </div>

        {loading ? (
          <CardGridSkeleton count={3} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No matching internships"
            description="Adjust your search or work mode filters."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const act = actions.find((a) => a.internshipId === item.id);
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        <Briefcase className="h-3 w-3" /> {item.workMode}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleAction(item.id, "save")}
                          className={`rounded-lg p-1.5 ${
                            act?.saved ? "text-orange-500" : "text-slate-400"
                          }`}
                        >
                          <Bookmark
                            className="h-4 w-4"
                            fill={act?.saved ? "currentColor" : "none"}
                          />
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                      {item.company}
                    </p>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      {item.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div className="mb-3 space-y-1 text-[11px] text-slate-500">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" /> {item.location} • {item.duration}
                      </p>
                      <p className="flex items-center justify-between">
                        <span>
                          Stipend:{" "}
                          <strong>
                            {item.stipendType === "Paid"
                              ? item.stipendAmount || "Paid"
                              : "Unpaid"}
                          </strong>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> Apply by {item.deadline}
                        </span>
                      </p>
                    </div>

                    <button
                      disabled={act?.applied}
                      onClick={() => handleAction(item.id, "apply")}
                      className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                        act?.applied
                          ? "bg-emerald-600 text-white"
                          : "bg-blue-600 text-white hover:bg-blue-700"
                      }`}
                    >
                      {act?.applied ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" /> Applied
                        </>
                      ) : (
                        "Apply Now"
                      )}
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
