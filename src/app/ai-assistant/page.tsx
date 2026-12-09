"use client";

import React, { useEffect, useState } from "react";
import {
  Bot,
  Check,
  Copy,
  FileUp,
  MessageSquarePlus,
  Send,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/context/AppContext";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  demoMode?: boolean;
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
}

const MODES = [
  { id: "explain", label: "Explain Simply" },
  { id: "exam", label: "6-Mark Exam Answer" },
  { id: "notes", label: "Unit-Wise Notes" },
  { id: "mcq", label: "Generate MCQs" },
  { id: "diagram", label: "Explain Diagram" },
  { id: "timetable", label: "Revision Timetable" },
  { id: "summarize", label: "Summarize PDF" },
];

const SUGGESTED_QUESTIONS = [
  "Explain Binary Search Tree deletion cases for SPPU 6-mark answer",
  "Generate 5 MCQs on DBMS Normalization & BCNF",
  "Explain 3-phase induction motor slip & torque ratio",
  "Compare Otto cycle vs Diesel cycle with diagrams",
  "Explain IS 456 Limit State under-reinforced RCC beam",
  "Create a 7-day revision timetable for SE Computer",
];

function formatInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return (
        <strong key={i} className="font-bold">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith("*") && tok.endsWith("*") && tok.length > 2) {
      return (
        <em key={i} className="italic">
          {tok.slice(1, -1)}
        </em>
      );
    }
    if (tok.startsWith("`") && tok.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-slate-200/80 px-1 py-0.5 font-mono text-xs dark:bg-slate-700"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

function FormattedContent({ content }: { content: string }) {
  const blocks: Array<{ type: "code" | "lines"; body: string }> = [];
  const fenceRegex = /```[\w-]*\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = fenceRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      blocks.push({ type: "lines", body: content.slice(lastIndex, match.index) });
    }
    blocks.push({ type: "code", body: match[1].replace(/\n$/, "") });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < content.length) {
    blocks.push({ type: "lines", body: content.slice(lastIndex) });
  }

  return (
    <div className="space-y-1.5">
      {blocks.map((block, bIdx) => {
        if (block.type === "code") {
          return (
            <pre
              key={bIdx}
              className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-slate-100 dark:border-slate-700"
            >
              <code>{block.body}</code>
            </pre>
          );
        }

        return block.body.split("\n").map((line, idx) => {
          const trimmed = line.trim();
          const key = `${bIdx}-${idx}`;
          if (!trimmed) return <div key={key} className="h-1" />;
          if (/^\|[-|\s:]+\|$/.test(trimmed)) return null;
          if (trimmed.startsWith("### ")) {
            return (
              <h4 key={key} className="pt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                {formatInline(trimmed.slice(4))}
              </h4>
            );
          }
          if (trimmed.startsWith("> ")) {
            return (
              <div
                key={key}
                className="border-l-2 border-blue-400 pl-3 text-xs text-slate-600 dark:text-slate-300"
              >
                {formatInline(trimmed.slice(2))}
              </div>
            );
          }
          if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
            const cells = trimmed
              .slice(1, -1)
              .split("|")
              .map((c) => c.trim());
            return (
              <div
                key={key}
                className="grid gap-2 rounded-lg bg-white/80 px-2.5 py-1.5 text-xs dark:bg-slate-900/60"
                style={{ gridTemplateColumns: `repeat(${cells.length}, minmax(0, 1fr))` }}
              >
                {cells.map((c, ci) => (
                  <span key={ci}>{formatInline(c)}</span>
                ))}
              </div>
            );
          }
          if (trimmed.startsWith("- ")) {
            return (
              <div key={key} className="flex gap-2 pl-1">
                <span className="mt-0.5 text-blue-500">•</span>
                <span>{formatInline(trimmed.slice(2))}</span>
              </div>
            );
          }
          return <p key={key}>{formatInline(line)}</p>;
        });
      })}
    </div>
  );
}

export default function AiAssistantPage() {
  const { user, toast } = useApp();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("explain");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("engibuddy_ai_chats") || "[]");
      if (Array.isArray(saved) && saved.length > 0) {
        setSessions(saved);
        setActiveId(saved[0].id);
        return;
      }
    } catch {
      // ignore
    }
    const initial: ChatSession = {
      id: `chat-${Date.now()}`,
      title: "New Study Session",
      messages: [
        {
          id: "welcome",
          role: "assistant",
          demoMode: false,
          content:
            "Hi! I am **EngiBuddy AI** — trained locally on **607+ SPPU subjects & 7,269 PYQs** across FE, Computer, IT, AIDS, ENTC, Mechanical, Civil, and Electrical with **zero external API required**. Ask any concept, subject code (`210241`, `302041`), numerical, MCQ quiz, or attach a PDF to summarize!",
        },
      ],
    };
    setSessions([initial]);
    setActiveId(initial.id);
  }, []);

  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem("engibuddy_ai_chats", JSON.stringify(sessions));
    }
  }, [sessions]);

  const activeSession = sessions.find((s) => s.id === activeId) || sessions[0];

  const startNewChat = () => {
    const fresh: ChatSession = {
      id: `chat-${Date.now()}`,
      title: "New Study Session",
      messages: [
        {
          id: `msg-${Date.now()}`,
          role: "assistant",
          demoMode: false,
          content: "Started a fresh study chat! What topic or PDF shall we tackle?",
        },
      ],
    };
    setSessions((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setAttachedFile(null);
  };

  const sendMessage = async (customText?: string) => {
    const text = (customText ?? input).trim();
    if ((!text && !attachedFile) || !activeSession) return;
    if (!user) {
      toast("Please sign in to use EngiBuddy AI.", "error");
      return;
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: attachedFile ? `[Attached: ${attachedFile.name}] ${text || "Summarize this file"}` : text,
    };

    const currentSessionId = activeSession.id;
    setSessions((prev) =>
      prev.map((s) =>
        s.id === currentSessionId
          ? {
              ...s,
              title: s.messages.length <= 1 ? (text || attachedFile?.name || "PDF Study").slice(0, 34) : s.title,
              messages: [...s.messages, userMsg],
            }
          : s
      )
    );
    setInput("");
    setSending(true);

    try {
      let res: Response;
      if (attachedFile) {
        const fd = new FormData();
        fd.append("message", text);
        fd.append("mode", mode);
        fd.append("file", attachedFile);
        res = await fetch("/api/ai/chat", { method: "POST", body: fd });
        setAttachedFile(null);
      } else {
        res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            mode,
            history: activeSession.messages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI request failed");

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: data.reply,
        demoMode: Boolean(data.demoMode),
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === currentSessionId
            ? { ...s, messages: [...s.messages, aiMsg] }
            : s
        )
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to contact EngiBuddy AI", "error");
    } finally {
      setSending(false);
    }
  };

  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast("Copied response to clipboard", "success");
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <AppShell>
      <div className="grid h-[calc(100vh-8.5rem)] grid-cols-1 gap-4 lg:grid-cols-4">
        {/* Chat History Sidebar */}
        <aside className="hidden flex-col rounded-2xl border border-slate-200 bg-white p-4 lg:flex dark:border-slate-800 dark:bg-slate-900">
          <button
            onClick={startNewChat}
            className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
          >
            <MessageSquarePlus className="h-4 w-4" />
            New Chat
          </button>

          <p className="mb-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            Chat History
          </p>
          <div className="flex-1 space-y-1.5 overflow-y-auto">
            {sessions.map((s) => (
              <div
                key={s.id}
                onClick={() => setActiveId(s.id)}
                className={`group flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
                  s.id === activeSession?.id
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                }`}
              >
                <span className="truncate">{s.title}</span>
                {sessions.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const filtered = sessions.filter((x) => x.id !== s.id);
                      setSessions(filtered);
                      if (activeId === s.id && filtered[0]) setActiveId(filtered[0].id);
                    }}
                    className="opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-slate-400 hover:text-red-500" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </aside>

        {/* Main Chat Area */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-3 dark:border-slate-800 dark:bg-slate-900">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-orange-500 text-white">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  EngiBuddy AI Study Assistant
                </h1>
                <p className="text-[11px] text-slate-500">
                  Built-in Offline SPPU Engine • 607+ Subjects &amp; 7,269 PYQs Trained (No API Required)
                </p>
              </div>
            </div>

            <button
              onClick={startNewChat}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold lg:hidden dark:border-slate-700"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" /> New Chat
            </button>
          </div>

          {/* Study Mode Pills */}
          <div className="flex gap-1.5 overflow-x-auto border-b border-slate-100 bg-slate-50/70 px-4 py-2 dark:border-slate-800 dark:bg-slate-800/40">
            {MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  mode === m.id
                    ? "bg-blue-600 text-white"
                    : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {activeSession?.messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-blue-600 text-white whitespace-pre-wrap"
                      : "border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  }`}
                >
                  {m.role === "assistant" ? (
                    <FormattedContent content={m.content} />
                  ) : (
                    <div>{m.content}</div>
                  )}
                  {m.role === "assistant" && (
                    <div className="mt-2 flex justify-end">
                      <button
                        onClick={() => copyText(m.id, m.content)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-700"
                      >
                        {copiedId === m.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-500" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" /> Copy
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800">
                  EngiBuddy AI is thinking...
                </div>
              </div>
            )}
          </div>

          {/* Suggested Prompts */}
          <div className="flex gap-2 overflow-x-auto px-4 pb-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="shrink-0 rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-300"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="border-t border-slate-200 p-3 sm:p-4 dark:border-slate-800"
          >
            {attachedFile && (
              <div className="mb-2 inline-flex items-center gap-2 rounded-lg bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                PDF Attached: {attachedFile.name}
                <button
                  type="button"
                  onClick={() => setAttachedFile(null)}
                  className="text-orange-900 underline"
                >
                  Remove
                </button>
              </div>
            )}
            <div className="flex items-center gap-2">
              <label
                title="Upload PDF to summarize or ask questions"
                className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                <FileUp className="h-4 w-4" />
                <input
                  type="file"
                  accept=".pdf,.txt,.md"
                  onChange={(e) => setAttachedFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>

              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a doubt, paste a syllabus topic, or upload a PDF..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800"
              />

              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
