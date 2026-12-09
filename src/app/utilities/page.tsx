"use client";

import React, { useEffect, useState } from "react";
import {
  Calculator,
  CalendarClock,
  CheckSquare,
  ClipboardList,
  GraduationCap,
  Percent,
  Plus,
  Trash2,
  UserCheck,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";

const GRADE_POINTS: Record<string, number> = {
  "O (10)": 10,
  "A+ (9)": 9,
  "A (8)": 8,
  "B+ (7)": 7,
  "B (6)": 6,
  "C (5)": 5,
  "P (4)": 4,
  "F (0)": 0,
};

export default function UtilitiesPage() {
  const [tab, setTab] = useState<
    "sgpa" | "cgpa" | "percentage" | "attendance" | "backlog" | "planner" | "countdown" | "assignments"
  >("sgpa");

  // SGPA state
  const [subjects, setSubjects] = useState([
    { name: "Data Structures", credits: 4, grade: "A+ (9)" },
    { name: "OOP", credits: 3, grade: "O (10)" },
    { name: "Discrete Math", credits: 4, grade: "A (8)" },
  ]);

  // CGPA state
  const [semesters, setSemesters] = useState([
    { sem: "Sem 1", credits: 22, sgpa: 8.4 },
    { sem: "Sem 2", credits: 22, sgpa: 8.7 },
  ]);

  // Percentage state
  const [cgpaInput, setCgpaInput] = useState("8.55");
  const [obtainedMarks, setObtainedMarks] = useState("420");
  const [maxMarks, setMaxMarks] = useState("500");

  // Attendance state
  const [attended, setAttended] = useState(34);
  const [totalClasses, setTotalClasses] = useState(48);

  // Persistent trackers
  const [backlogs, setBacklogs] = useState<{ id: string; subject: string; cleared: boolean }[]>([]);
  const [newBacklog, setNewBacklog] = useState("");

  const [tasks, setTasks] = useState<{ id: string; title: string; done: boolean }[]>([]);
  const [newTask, setNewTask] = useState("");

  const [examName, setExamName] = useState("SPPU End-Sem Theory Exam");
  const [examDate, setExamDate] = useState("2027-01-18");

  const [assignments, setAssignments] = useState<
    { id: string; subject: string; title: string; due: string; done: boolean }[]
  >([]);
  const [asgSub, setAsgSub] = useState("");
  const [asgTitle, setAsgTitle] = useState("");
  const [asgDue, setAsgDue] = useState("2026-12-20");

  useEffect(() => {
    try {
      const b = localStorage.getItem("eb_backlogs");
      if (b) setBacklogs(JSON.parse(b));
      const p = localStorage.getItem("eb_planner");
      if (p) setTasks(JSON.parse(p));
      const a = localStorage.getItem("eb_assignments");
      if (a) setAssignments(JSON.parse(a));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("eb_backlogs", JSON.stringify(backlogs));
  }, [backlogs]);
  useEffect(() => {
    localStorage.setItem("eb_planner", JSON.stringify(tasks));
  }, [tasks]);
  useEffect(() => {
    localStorage.setItem("eb_assignments", JSON.stringify(assignments));
  }, [assignments]);

  // Calculations
  const totalCredits = subjects.reduce((s, x) => s + Number(x.credits || 0), 0);
  const weightedPoints = subjects.reduce(
    (s, x) => s + Number(x.credits || 0) * (GRADE_POINTS[x.grade] ?? 0),
    0
  );
  const sgpa = totalCredits > 0 ? (weightedPoints / totalCredits).toFixed(2) : "0.00";

  const cgpaCredits = semesters.reduce((s, x) => s + Number(x.credits || 0), 0);
  const cgpaPoints = semesters.reduce(
    (s, x) => s + Number(x.credits || 0) * Number(x.sgpa || 0),
    0
  );
  const cgpa = cgpaCredits > 0 ? (cgpaPoints / cgpaCredits).toFixed(2) : "0.00";

  // SPPU CGPA to Percentage formula (10-point scale reference): (CGPA - 0.75) * 10
  const numCgpa = Number(cgpaInput) || 0;
  const sppuPct = numCgpa > 0 ? Math.max(0, (numCgpa - 0.75) * 10).toFixed(2) : "0.00";
  const directPct =
    Number(maxMarks) > 0
      ? ((Number(obtainedMarks) / Number(maxMarks)) * 100).toFixed(2)
      : "0.00";

  const currentAttPct =
    totalClasses > 0 ? ((attended / totalClasses) * 100).toFixed(1) : "0.0";
  const classesNeededFor75 =
    totalClasses > 0 && attended / totalClasses < 0.75
      ? Math.ceil((0.75 * totalClasses - attended) / 0.25)
      : 0;
  const safeToBunk =
    totalClasses > 0 && attended / totalClasses >= 0.75
      ? Math.floor(attended / 0.75 - totalClasses)
      : 0;

  const daysLeft = Math.max(
    0,
    Math.ceil((new Date(examDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  );

  const TABS = [
    { id: "sgpa", label: "SGPA Calculator", icon: Calculator },
    { id: "cgpa", label: "CGPA Calculator", icon: GraduationCap },
    { id: "percentage", label: "Percentage", icon: Percent },
    { id: "attendance", label: "Attendance", icon: UserCheck },
    { id: "backlog", label: "Backlog Tracker", icon: ClipboardList },
    { id: "planner", label: "Study Planner", icon: CheckSquare },
    { id: "countdown", label: "Exam Countdown", icon: CalendarClock },
    { id: "assignments", label: "Assignments", icon: ClipboardList },
  ] as const;

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Student Academic Utilities
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            SPPU SGPA/CGPA calculators, attendance advisor, backlog & assignment trackers.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  tab === t.id
                    ? "bg-blue-600 text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          {tab === "sgpa" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold">SPPU Credit-Based SGPA Calculator</h2>
                <div className="rounded-2xl bg-blue-50 px-4 py-2 text-right dark:bg-blue-950/50">
                  <span className="text-xs font-semibold text-slate-500">Calculated SGPA</span>
                  <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">
                    {sgpa}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {subjects.map((sub, idx) => (
                  <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                    <input
                      value={sub.name}
                      onChange={(e) => {
                        const copy = [...subjects];
                        copy[idx].name = e.target.value;
                        setSubjects(copy);
                      }}
                      placeholder="Subject Name"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm sm:col-span-6 dark:border-slate-700 dark:bg-slate-800"
                    />
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={sub.credits}
                      onChange={(e) => {
                        const copy = [...subjects];
                        copy[idx].credits = Number(e.target.value);
                        setSubjects(copy);
                      }}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm sm:col-span-2 dark:border-slate-700 dark:bg-slate-800"
                    />
                    <select
                      value={sub.grade}
                      onChange={(e) => {
                        const copy = [...subjects];
                        copy[idx].grade = e.target.value;
                        setSubjects(copy);
                      }}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm sm:col-span-3 dark:border-slate-700 dark:bg-slate-800"
                    >
                      {Object.keys(GRADE_POINTS).map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => setSubjects(subjects.filter((_, i) => i !== idx))}
                      className="flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-400 hover:text-red-500 sm:col-span-1 dark:border-slate-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={() =>
                  setSubjects([...subjects, { name: "New Subject", credits: 3, grade: "A (8)" }])
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600"
              >
                <Plus className="h-4 w-4" /> Add Subject
              </button>
            </div>
          )}

          {tab === "cgpa" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Cumulative CGPA Calculator</h2>
                <div className="rounded-2xl bg-blue-50 px-4 py-2 text-right dark:bg-blue-950/50">
                  <span className="text-xs font-semibold text-slate-500">Overall CGPA</span>
                  <p className="text-2xl font-extrabold text-blue-600">{cgpa}</p>
                </div>
              </div>
              {semesters.map((s, idx) => (
                <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <input
                    value={s.sem}
                    onChange={(e) => {
                      const copy = [...semesters];
                      copy[idx].sem = e.target.value;
                      setSemesters(copy);
                    }}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm sm:col-span-5 dark:border-slate-700 dark:bg-slate-800"
                  />
                  <input
                    type="number"
                    value={s.credits}
                    onChange={(e) => {
                      const copy = [...semesters];
                      copy[idx].credits = Number(e.target.value);
                      setSemesters(copy);
                    }}
                    placeholder="Credits"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm sm:col-span-3 dark:border-slate-700 dark:bg-slate-800"
                  />
                  <input
                    type="number"
                    step="0.01"
                    max={10}
                    min={0}
                    value={s.sgpa}
                    onChange={(e) => {
                      const copy = [...semesters];
                      copy[idx].sgpa = Number(e.target.value);
                      setSemesters(copy);
                    }}
                    placeholder="SGPA"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm sm:col-span-3 dark:border-slate-700 dark:bg-slate-800"
                  />
                  <button
                    onClick={() => setSemesters(semesters.filter((_, i) => i !== idx))}
                    className="flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-400 hover:text-red-500 sm:col-span-1 dark:border-slate-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button
                onClick={() =>
                  setSemesters([
                    ...semesters,
                    { sem: `Sem ${semesters.length + 1}`, credits: 22, sgpa: 8.5 },
                  ])
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-4 w-4" /> Add Semester
              </button>
            </div>
          )}

          {tab === "percentage" && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-800/60">
                <h3 className="text-sm font-bold">SPPU CGPA to Percentage</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Formula: (CGPA − 0.75) × 10 (Verify official university circular for your batch)
                </p>
                <input
                  type="number"
                  step="0.01"
                  value={cgpaInput}
                  onChange={(e) => setCgpaInput(e.target.value)}
                  className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
                <p className="mt-4 text-2xl font-extrabold text-blue-600">{sppuPct}%</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-800/60">
                <h3 className="text-sm font-bold">Marks to Percentage</h3>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={obtainedMarks}
                    onChange={(e) => setObtainedMarks(e.target.value)}
                    placeholder="Obtained"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                  <input
                    type="number"
                    value={maxMarks}
                    onChange={(e) => setMaxMarks(e.target.value)}
                    placeholder="Total"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <p className="mt-4 text-2xl font-extrabold text-orange-500">{directPct}%</p>
              </div>
            </div>
          )}

          {tab === "attendance" && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">75% Attendance Calculator</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Classes Attended</label>
                  <input
                    type="number"
                    min={0}
                    value={attended}
                    onChange={(e) => setAttended(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Total Classes Conducted</label>
                  <input
                    type="number"
                    min={1}
                    value={totalClasses}
                    onChange={(e) => setTotalClasses(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>
              <div className="rounded-2xl bg-blue-50 p-4 dark:bg-blue-950/40">
                <p className="text-lg font-extrabold text-blue-700 dark:text-blue-300">
                  Current Attendance: {currentAttPct}%
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {classesNeededFor75 > 0
                    ? `Attend the next ${classesNeededFor75} lectures continuously to reach 75%.`
                    : `You are safely above 75%! You can miss up to ${safeToBunk} upcoming lectures.`}
                </p>
              </div>
            </div>
          )}

          {tab === "backlog" && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">Backlog Tracker</h2>
              <div className="flex gap-2">
                <input
                  value={newBacklog}
                  onChange={(e) => setNewBacklog(e.target.value)}
                  placeholder="Subject name (e.g. Engineering Mathematics III)"
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
                <button
                  onClick={() => {
                    if (!newBacklog.trim()) return;
                    setBacklogs([
                      ...backlogs,
                      { id: String(Date.now()), subject: newBacklog.trim(), cleared: false },
                    ]);
                    setNewBacklog("");
                  }}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white"
                >
                  Add
                </button>
              </div>
              {backlogs.length === 0 ? (
                <p className="text-sm text-emerald-600 font-semibold">Zero active backlogs tracked!</p>
              ) : (
                <div className="space-y-2">
                  {backlogs.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                    >
                      <span className={b.cleared ? "line-through text-slate-400" : "font-semibold"}>
                        {b.subject}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            setBacklogs(
                              backlogs.map((x) =>
                                x.id === b.id ? { ...x, cleared: !x.cleared } : x
                              )
                            )
                          }
                          className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700"
                        >
                          {b.cleared ? "Cleared" : "Mark Cleared"}
                        </button>
                        <button
                          onClick={() => setBacklogs(backlogs.filter((x) => x.id !== b.id))}
                          className="text-slate-400 hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "planner" && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">Daily Study Planner</h2>
              <div className="flex gap-2">
                <input
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="e.g. Revise FDS Unit 3 QuickSort & Solve 2023 PYQ"
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
                <button
                  onClick={() => {
                    if (!newTask.trim()) return;
                    setTasks([
                      ...tasks,
                      { id: String(Date.now()), title: newTask.trim(), done: false },
                    ]);
                    setNewTask("");
                  }}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white"
                >
                  Add Goal
                </button>
              </div>
              <div className="space-y-2">
                {tasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                  >
                    <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                      <input
                        type="checkbox"
                        checked={t.done}
                        onChange={() =>
                          setTasks(
                            tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x))
                          )
                        }
                      />
                      <span className={t.done ? "line-through text-slate-400" : ""}>{t.title}</span>
                    </label>
                    <button
                      onClick={() => setTasks(tasks.filter((x) => x.id !== t.id))}
                      className="text-slate-400 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "countdown" && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">Exam Countdown</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  value={examName}
                  onChange={(e) => setExamName(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
                <input
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-orange-500 p-6 text-white">
                <p className="text-xs font-bold uppercase tracking-wider">{examName}</p>
                <p className="mt-1 text-4xl font-extrabold">{daysLeft} Days Remaining</p>
              </div>
            </div>
          )}

          {tab === "assignments" && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">Lab & Assignment Tracker</h2>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                <input
                  value={asgSub}
                  onChange={(e) => setAsgSub(e.target.value)}
                  placeholder="Subject"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
                <input
                  value={asgTitle}
                  onChange={(e) => setAsgTitle(e.target.value)}
                  placeholder="Assignment Title"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm sm:col-span-2 dark:border-slate-700 dark:bg-slate-800"
                />
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={asgDue}
                    onChange={(e) => setAsgDue(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                  <button
                    onClick={() => {
                      if (!asgTitle.trim()) return;
                      setAssignments([
                        ...assignments,
                        {
                          id: String(Date.now()),
                          subject: asgSub || "General",
                          title: asgTitle.trim(),
                          due: asgDue,
                          done: false,
                        },
                      ]);
                      setAsgTitle("");
                    }}
                    className="rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white"
                  >
                    Add
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                {assignments.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                  >
                    <div>
                      <p className={`text-sm font-bold ${a.done ? "line-through text-slate-400" : ""}`}>
                        {a.subject}: {a.title}
                      </p>
                      <p className="text-xs text-slate-500">Due: {a.due}</p>
                    </div>
                    <button
                      onClick={() =>
                        setAssignments(
                          assignments.map((x) => (x.id === a.id ? { ...x, done: !x.done } : x))
                        )
                      }
                      className={`rounded-lg px-3 py-1 text-xs font-bold ${
                        a.done ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {a.done ? "Submitted" : "Mark Done"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
