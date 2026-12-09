import zlib from "node:zlib";
import { SUBJECT_CATALOG } from "@/lib/ai-subject-catalog";
import { ALL_TOPIC_KNOWLEDGE, type CatalogSubjectEntry, type TopicKnowledge } from "@/lib/ai-knowledge";
import { sanitizeText } from "@/lib/http-security";
import { readDb } from "@/lib/store";

const FOLLOWUP_PATTERNS =
  /^(?:give|show|make|create|generate|explain|draw|write)?\s*(?:more|another|next|again|yes|ok|okay|elaborate|\d+\s+mcqs?|mcqs?|diagrams?|notes?|6.?marks?|exam\s+answers?|pyqs?|compare|summary|summarize|this|on\s+this|about\s+this|that|same\s+topic)\b/i;

const QUERY_STOPWORDS = new Set([
  "the", "is", "are", "was", "were", "a", "an", "and", "or", "for", "of", "in", "on", "to",
  "with", "by", "from", "what", "how", "why", "when", "where", "which", "explain", "define",
  "write", "note", "notes", "short", "brief", "detail", "detailed", "tell", "me", "about",
  "give", "create", "make", "generate", "sppu", "engineering", "question", "questions",
  "answer", "answers", "mark", "marks", "unit", "exam", "simply", "please", "compare",
  "difference", "between", "vs", "show", "draw", "diagram", "summarize", "summary", "pdf",
  "this", "that", "these", "it", "mcq", "mcqs", "more", "another",
]);

function decodePdfLiteralString(raw: string): string {
  return raw
    .replace(/\\n/g, " ")
    .replace(/\\r/g, " ")
    .replace(/\\t/g, " ")
    .replace(/\\\(/g, "(")
    .replace(/\\\)/g, ")")
    .replace(/\\\\/g, "\\")
    .replace(/\\[0-7]{1,3}/g, " ");
}

function extractTextFromPdfStreamText(chunk: string): string[] {
  const out: string[] = [];
  // Match `(text) Tj` or `[(text1) -20 (text2)] TJ`
  const literalRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*(?:Tj|'|")/g;
  let m: RegExpExecArray | null;
  while ((m = literalRegex.exec(chunk)) !== null) {
    const cleaned = decodePdfLiteralString(m[1]).replace(/[^\x20-\x7E]/g, " ").trim();
    if (cleaned.length >= 2) out.push(cleaned);
  }

  const tjArrayRegex = /\[((?:[^[\]]|\n)*?)\]\s*TJ/g;
  while ((m = tjArrayRegex.exec(chunk)) !== null) {
    const inner = m[1];
    const parts: string[] = [];
    const innerStrRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)/g;
    let sm: RegExpExecArray | null;
    while ((sm = innerStrRegex.exec(inner)) !== null) {
      parts.push(decodePdfLiteralString(sm[1]));
    }
    const joined = parts.join("").replace(/[^\x20-\x7E]/g, " ").replace(/\s+/g, " ").trim();
    if (joined.length >= 2) out.push(joined);
  }
  return out;
}

/**
 * Pure-Node PDF and plain-text extractor. Decompresses FlateDecode streams
 * without external binary tools or paid cloud APIs.
 */
export function extractTextFromUploadedDocument(buf: Buffer, ext: string): string {
  if (ext === ".txt" || ext === ".md") {
    return sanitizeText(
      buf.toString("utf8").replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n"),
      6000
    );
  }

  const rawLatin = buf.toString("latin1");
  const collected: string[] = [];

  // 1. Decompress FlateDecode streams inside PDF and parse Tj/TJ operators
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match: RegExpExecArray | null;
  let streamsChecked = 0;

  while ((match = streamRegex.exec(rawLatin)) !== null && streamsChecked < 80) {
    streamsChecked++;
    const rawStream = Buffer.from(match[1], "latin1");
    let decodedChunk = "";
    try {
      decodedChunk = zlib.inflateSync(rawStream).toString("latin1");
    } catch {
      // Also try raw deflate or uncompressed stream
      try {
        decodedChunk = zlib.inflateRawSync(rawStream).toString("latin1");
      } catch {
        decodedChunk = rawStream.toString("latin1");
      }
    }

    const lines = extractTextFromPdfStreamText(decodedChunk);
    if (lines.length > 0) {
      collected.push(lines.join(" "));
    }
    if (collected.join("\n").length > 7000) break;
  }

  let extracted = collected.join("\n").replace(/\s{2,}/g, " ").trim();

  // 2. Fallback: extract readable natural sentences if PDF uses custom font streams
  if (extracted.length < 40) {
    const asciiRuns = rawLatin.match(/[A-Za-z][A-Za-z0-9 ,.;:()/%+-]{14,}/g) || [];
    const filtered = asciiRuns.filter(
      (line) =>
        !/^(obj|endobj|stream|endstream|FlateDecode|Type|Font|Catalog|Pages|MediaBox|Filter|Length|XRef|Producer|Creator)/i.test(
          line.trim()
        ) &&
        !/\/(Font|Filter|Type|Parent|Resources|Contents|ExtGState|XObject)/i.test(line)
    );
    extracted = filtered.slice(0, 60).join(". ");
  }

  return sanitizeText(extracted, 6000);
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+.#-]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !QUERY_STOPWORDS.has(w));
}

function normalizePhrase(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function scoreTopic(
  topic: TopicKnowledge,
  queryLower: string,
  tokens: string[],
  studentBranch?: string,
  studentYear?: string
): number {
  let score = 0;
  const normQuery = normalizePhrase(queryLower);

  // Exact subject alias or code match
  for (const alias of topic.subjectAliases) {
    const a = normalizePhrase(alias);
    if (!a) continue;
    if (normQuery === a) {
      score += 40;
    } else if (normQuery.includes(a) && a.length >= 3) {
      score += 18;
    } else if (tokens.includes(a)) {
      score += 14;
    }
  }

  // Exact keyword phrase match
  for (const kw of topic.keywords) {
    const k = normalizePhrase(kw);
    if (!k) continue;
    if (normQuery.includes(k)) {
      score += k.includes(" ") ? 24 : 12;
    }
  }

  // Title token overlap
  const titleLower = normalizePhrase(topic.title);
  const subjectLower = normalizePhrase(topic.subject);
  const searchable = `${titleLower} ${subjectLower} ${topic.definition.toLowerCase()} ${topic.corePoints.join(" ").toLowerCase()}`;

  for (const tok of tokens) {
    if (titleLower.includes(tok)) score += 9;
    if (subjectLower.includes(tok)) score += 6;
    if (searchable.includes(tok)) score += 2;
  }

  // Mild personalization tie-breaker for the student's branch/year
  if (score > 0 && studentBranch && topic.branches.includes(studentBranch as never)) {
    score += 2.5;
  }
  if (score > 0 && studentYear && topic.years.includes(studentYear as never)) {
    score += 1.5;
  }

  return score;
}

function scoreCatalogSubject(
  entry: CatalogSubjectEntry,
  queryLower: string,
  tokens: string[],
  studentBranch?: string,
  studentYear?: string
): number {
  let score = 0;
  const normQuery = normalizePhrase(queryLower);
  const normSubject = normalizePhrase(entry.subject);

  if (normQuery.includes(normSubject) && normSubject.length >= 4) {
    score += 32;
  }

  // Exact subject code match (e.g. 210241, 310251, PCC-203-CSC)
  for (const code of entry.codes) {
    const c = code.toLowerCase();
    if (c && queryLower.includes(c)) {
      score += 45;
    }
  }

  for (const tok of tokens) {
    if (entry.tokens.includes(tok)) score += 10;
    else if (normSubject.includes(tok) && tok.length >= 3) score += 6;
  }

  if (score > 0 && studentBranch && entry.branches.includes(studentBranch)) {
    score += 3;
  }
  if (score > 0 && studentYear && entry.years.includes(studentYear)) {
    score += 2;
  }

  return score;
}

function resolveEffectiveQuery(
  message: string,
  history: { role: string; content: string }[]
): { effectiveQuery: string; inferredFromHistory: boolean } {
  const trimmed = message.trim();
  const meaningfulTokens = tokenize(trimmed);

  // If the user sends a short follow-up like "give 5 MCQs on this" or "show diagram",
  // pull topic context from the last user/assistant messages.
  if (
    history.length > 0 &&
    (FOLLOWUP_PATTERNS.test(trimmed) || meaningfulTokens.length <= 1)
  ) {
    const prevContext = history
      .slice(-4)
      .map((h) => h.content.slice(0, 260))
      .join(" ");
    return {
      effectiveQuery: `${trimmed} ${prevContext}`,
      inferredFromHistory: true,
    };
  }

  return { effectiveQuery: trimmed, inferredFromHistory: false };
}

function detectRequestedBranchYear(
  query: string,
  defaultBranch?: string,
  defaultYear?: string
): { branch: string; year: string } {
  const q = query.toLowerCase();
  let year = defaultYear || "SE";
  if (/\b(fe|first year)\b/i.test(q)) year = "FE";
  else if (/\b(se|second year)\b/i.test(q)) year = "SE";
  else if (/\b(te|third year)\b/i.test(q)) year = "TE";
  else if (/\b(be|final year|fourth year)\b/i.test(q)) year = "BE";

  let branch = defaultBranch || "Computer";
  if (/\b(computer|comp|cs|cse)\b/i.test(q)) branch = "Computer";
  else if (/\b(it|information technology)\b/i.test(q)) branch = "IT";
  else if (/\b(aids|ai&ds|ai ds|artificial intelligence and data)\b/i.test(q)) branch = "AIDS";
  else if (/\b(entc|e&tc|ece|electronics)\b/i.test(q)) branch = "ENTC";
  else if (/\b(mech|mechanical)\b/i.test(q)) branch = "Mechanical";
  else if (/\b(civil)\b/i.test(q)) branch = "Civil";
  else if (/\b(elec|electrical)\b/i.test(q)) branch = "Electrical";

  return { branch, year };
}

function findMatchingLiveResources(queryTokens: string[], subjectHint?: string) {
  const db = readDb();
  const tokens = Array.from(
    new Set([
      ...queryTokens,
      ...(subjectHint ? tokenize(subjectHint) : []),
    ])
  ).slice(0, 8);

  if (tokens.length === 0) {
    return { notes: [], syllabus: [] };
  }

  const matchedNotes = db.materials
    .filter((m) => {
      if (m.status !== "approved" || m.materialType === "Question Papers") return false;
      const hay = `${m.title} ${m.subject} ${m.subjectCode || ""}`.toLowerCase();
      return tokens.some((t) => hay.includes(t));
    })
    .slice(0, 4);

  const matchedSyllabus = db.syllabus
    .filter((s) => {
      const hay = `${s.name} ${s.code} ${s.units.map((u) => u.title).join(" ")}`.toLowerCase();
      return tokens.some((t) => hay.includes(t));
    })
    .slice(0, 2);

  return { notes: matchedNotes, syllabus: matchedSyllabus };
}

function formatPyqFooter(subjects: CatalogSubjectEntry[], liveNotesCount: number): string {
  if (subjects.length === 0) return "";
  const lines = ["\n### Matched SPPU PYQ & Subject Index"];
  for (const s of subjects.slice(0, 3)) {
    const codeText = s.codes.length > 0 ? `\`${s.codes.slice(0, 4).join(", ")}\`` : "SPPU Subject";
    const sessions =
      s.examSessions.length > 0
        ? ` • Recent Sessions: ${s.examSessions.slice(0, 4).join(", ")}`
        : "";
    lines.push(
      `- **${s.subject}** (${codeText}) — ${s.branches.join("/")} (${s.years.join("/")}) • **${s.paperCount} PYQ PDFs** available in **Subject-Wise PYQs**${sessions}`
    );
  }
  if (liveNotesCount > 0) {
    lines.push(`- Plus **${liveNotesCount} uploaded study note(s)** found in your Study Material Library.`);
  }
  return lines.join("\n");
}

function buildPdfSummaryResponse(
  message: string,
  pdfText: string,
  matchedTopics: TopicKnowledge[],
  matchedSubjects: CatalogSubjectEntry[]
): string {
  const sentences = pdfText
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 25 && s.length <= 280);

  const keyLines = sentences
    .filter((s) =>
      /\b(is defined|refers to|theorem|algorithm|law|equation|formula|principle|advantage|disadvantage|application|complexity|step|unit)\b/i.test(
        s
      )
    )
    .slice(0, 5);

  const fallbackBullets = (keyLines.length >= 2 ? keyLines : sentences.slice(0, 5)).slice(0, 5);
  const wordCount = pdfText.split(/\s+/).filter(Boolean).length;

  const out: string[] = [
    `### Document Summary & SPPU Study Extraction`,
    `> **Analyzed Document:** ${wordCount} extracted words${message ? ` • Prompt: "${sanitizeText(message, 90)}"` : ""}`,
  ];

  if (fallbackBullets.length > 0) {
    out.push("\n**Key Points Extracted from Your Document:**");
    fallbackBullets.forEach((b, idx) => {
      out.push(`${idx + 1}. ${b}`);
    });
  } else {
    out.push(
      "\n**Extracted Text Preview:**\n> " + sanitizeText(pdfText.slice(0, 450), 450)
    );
  }

  if (matchedTopics.length > 0) {
    const t = matchedTopics[0];
    out.push(
      `\n### Related Trained Subject Knowledge: ${t.title} (${t.subject})`,
      `- **Definition:** ${t.definition}`,
      `- **Exam Tip:** ${t.examTip}`
    );
    if (t.formulasOrSpecs?.length) {
      out.push(`- **Key Formula / Complexity:** \`${t.formulasOrSpecs[0]}\``);
    }
  }

  if (matchedSubjects.length > 0) {
    out.push(formatPyqFooter(matchedSubjects, 0));
  }

  out.push(
    "\n*Tip: Ask follow-ups like `Generate MCQs on this`, `Convert to 6-mark exam answer`, or `Draw diagram`.*"
  );
  return out.join("\n");
}

function buildTimetableResponse(
  query: string,
  studentBranch?: string,
  studentYear?: string,
  matchedSubjects?: CatalogSubjectEntry[]
): string {
  const { branch, year } = detectRequestedBranchYear(query, studentBranch, studentYear);
  const catalogForStudent = SUBJECT_CATALOG.subjects.filter(
    (s) => s.branches.includes(branch) && (year === "FE" || s.years.includes(year))
  );

  const focusSubjects =
    matchedSubjects && matchedSubjects.length > 0
      ? matchedSubjects.slice(0, 5)
      : catalogForStudent.slice(0, 5);

  const subNames =
    focusSubjects.length > 0
      ? focusSubjects.map((s) => (s.codes[0] ? `${s.subject} (${s.codes[0]})` : s.subject))
      : ["Core Subject 1", "Core Subject 2", "Core Subject 3", "Core Subject 4", "Elective / Lab"];

  const pick = (i: number) => subNames[i % subNames.length];

  return [
    `### 7-Day SPPU Exam Revision Timetable — ${year} ${branch} Engineering`,
    `Trained on your **${year} ${branch}** SPPU curriculum (${catalogForStudent.length || SUBJECT_CATALOG.totalSubjects} indexed subjects):`,
    "",
    "| Day | Morning (2.5 hrs — Concepts & Unit 1-3) | Evening (2 hrs — PYQ Solving) | Night (45 mins — Formulas & Diagrams) |",
    "|---|---|---|---|",
    `| **Day 1** | ${pick(0)} (Unit 1 & 2 Definitions + Theorems) | Solve 2023–2024 INSEM Papers | Highlight 2-mark formulas & definitions |`,
    `| **Day 2** | ${pick(1)} (Core Algorithms / Derivations) | Last 3 End-Sem PYQ Numericals | Trace block diagrams & dry runs |`,
    `| **Day 3** | ${pick(2)} (Unit 3 & 4 Architecture) | Solve May/Apr Question Papers | Comparison tables & complexity sheet |`,
    `| **Day 4** | ${pick(3)} (Unit 5 & 6 Applied Problems) | Timed 70-Mark Mock Attempt | Weak question re-practice |`,
    `| **Day 5** | ${pick(4)} (Full Unit 1–6 Rapid Pass) | Cross-check answers with Notes | Flashcard formula drill |`,
    `| **Day 6** | ${pick(0)} & ${pick(1)} Hard Numericals | Unseen 2022–2024 PYQ Mix | ASCII diagrams & labeling check |`,
    `| **Day 7** | Full Syllabus Rapid Scan (${year} ${branch}) | 1 Timed Past Paper Sprint | Early rest before exam morning |`,
    "",
    "**Subject Codes Ready in Subject-Wise PYQs:**",
    ...focusSubjects.slice(0, 5).map((s) => `- **${s.subject}** (${s.codes[0] || "SPPU"}) — **${s.paperCount}** past papers`),
  ].join("\n");
}

function buildCatalogOnlyResponse(
  query: string,
  mode: string,
  matchedSubjects: CatalogSubjectEntry[],
  liveNotesCount: number,
  studentBranch?: string,
  studentYear?: string
): string {
  const { branch, year } = detectRequestedBranchYear(query, studentBranch, studentYear);

  if (matchedSubjects.length === 0) {
    const branchTop = SUBJECT_CATALOG.subjects
      .filter((s) => s.branches.includes(branch))
      .slice(0, 8);

    return [
      `### EngiBuddy SPPU Local AI (${SUBJECT_CATALOG.totalSubjects} Subjects Trained • Zero External API)`,
      `I could not find an exact topic match for **"${sanitizeText(query, 80)}"**, so here is your trained **${year} ${branch}** curriculum & how to ask me directly:`,
      "",
      "**Top Subjects Loaded for Your Branch:**",
      ...branchTop.map(
        (s) =>
          `- **${s.subject}** (${s.codes.slice(0, 2).join(", ") || s.years.join("/")}) — ${s.paperCount} PYQ PDFs`
      ),
      "",
      "**Try Asking Me:**",
      "- `Explain BST deletion cases` or `Compare TCP vs UDP`",
      "- `Explain 3-phase induction motor slip` or `What is Terzaghi bearing capacity?`",
      "- `6-mark exam answer on Otto vs Diesel cycle` or `Derive Routh-Hurwitz criterion`",
      "- Switch mode to **Generate MCQs**, **Revision Timetable**, or attach any `.pdf` / `.txt` note to summarize!",
    ].join("\n");
  }

  const primary = matchedSubjects[0];
  const codeBadge = primary.codes.length > 0 ? primary.codes.join(", ") : "SPPU Core";
  const sessionsList =
    primary.examSessions.length > 0
      ? primary.examSessions.join(" • ")
      : "End-Sem & INSEM papers available";

  if (mode === "mcq") {
    return [
      `### Practice Questions — ${primary.subject} (${codeBadge})`,
      "",
      `1. **Which SPPU exam structure applies to \`${primary.subject}\` (${primary.years.join("/")} ${primary.branches.join("/")})?**`,
      `   - A) Only 10-mark essay`,
      `   - B) **INSEM (Unit 1 & 2, 30M) + End-Sem (Unit 3–6 / Full, 70M)** *(Correct)*`,
      `   - C) Oral exam only`,
      `   - D) Lab quiz only`,
      `   *Explanation:* SPPU 2019/2024 patterns split evaluation into 30-mark INSEM and 70-mark End-Sem.`,
      "",
      `2. **To score full 6–8 marks on a theory question in \`${primary.subject}\`, what sequence should your answer follow?**`,
      `   - A) Single paragraph summary`,
      `   - B) **Formal Definition (2M) → Block Diagram / Derivation (2–3M) → Steps / Comparison → Applications (1–2M)** *(Correct)*`,
      `   - C) Code snippet only without diagram`,
      `   - D) Definition repeated twice`,
      `   *Explanation:* Structured diagrams, formulas, and applications capture all SPPU rubric checkpoints.`,
      "",
      `*Tip: Ask about a specific concept inside **${primary.subject}** (e.g. an algorithm, theorem, cycle, circuit, or law) for deep technical MCQs!*`,
      formatPyqFooter(matchedSubjects, liveNotesCount),
    ].join("\n");
  }

  return [
    `### ${primary.subject} (${codeBadge}) — SPPU Study Guide`,
    `- **Branches & Years:** ${primary.branches.join(", ")} (${primary.years.join(", ")}) • Patterns: ${primary.patterns.join(", ") || "SPPU"}`,
    `- **Imported Question Papers:** **${primary.paperCount} PYQs** (${sessionsList})`,
    "",
    "**Recommended SPPU Study Blueprint:**",
    "1. **Unit 1 & 2 (INSEM Focus):** Master core definitions, governing equations, and classification tables first.",
    "2. **Unit 3–6 (End-Sem High Weightage):** Focus on step-by-step derivations, numericals, and neat labeled block diagrams.",
    "3. **PYQ Pattern Check:** Open **Subject-Wise PYQs** and search `" +
      (primary.codes[0] || primary.subject) +
      "` to practice repeating 6–8 mark questions across consecutive semesters.",
    "",
    "*Ask me a specific topic from this subject (for example, a theorem, derivation, numerical formula, circuit, or algorithm) for a full 6-mark answer, ASCII diagram, or MCQ quiz!*",
    formatPyqFooter(matchedSubjects, liveNotesCount),
  ].join("\n");
}

function formatTopicReply(
  topic: TopicKnowledge,
  secondaryTopics: TopicKnowledge[],
  mode: string,
  matchedSubjects: CatalogSubjectEntry[],
  liveNotesCount: number,
  pdfContext?: string
): string {
  const headerPrefix = pdfContext
    ? `> **Attached Document Context** (${pdfContext.length} chars analyzed alongside trained knowledge)\n\n`
    : "";

  if (mode === "mcq") {
    const allMcqs = [topic, ...secondaryTopics]
      .flatMap((t) => t.mcqs.map((q) => ({ ...q, topicTitle: t.subject })))
      .slice(0, 5);

    const lines = [
      `${headerPrefix}### Practice MCQs: ${topic.title} (${topic.subject})`,
      "",
    ];
    allMcqs.forEach((m, idx) => {
      lines.push(`${idx + 1}. **${m.question}** *(${m.topicTitle})*`);
      m.options.forEach((opt, oi) => {
        const letter = String.fromCharCode(65 + oi);
        if (oi === m.correctIndex) {
          lines.push(`   - ${letter}) **${opt}** *(Correct)*`);
        } else {
          lines.push(`   - ${letter}) ${opt}`);
        }
      });
      lines.push(`   *Explanation:* ${m.explanation}`);
      lines.push("");
    });
    lines.push(formatPyqFooter(matchedSubjects, liveNotesCount));
    return lines.join("\n");
  }

  if (mode === "diagram") {
    const lines = [
      `${headerPrefix}### Diagram & Visual Trace: ${topic.title}`,
      `*${topic.subject} • ${topic.unitHint}*`,
      "",
      topic.diagram
        ? "```text\n" + topic.diagram + "\n```"
        : `> Concept Flow: Input Parameters ──► ${topic.title} Core Mechanism ──► Verified Engineering Output`,
      "",
      "**Key Structural Points to Label in Exam:**",
      ...topic.corePoints.map((p) => `- ${p}`),
    ];
    if (topic.formulasOrSpecs?.length) {
      lines.push("", "**Key Formulas / Complexities:**");
      topic.formulasOrSpecs.forEach((f) => lines.push(`- \`${f}\``));
    }
    lines.push(formatPyqFooter(matchedSubjects, liveNotesCount));
    return lines.join("\n");
  }

  if (mode === "exam") {
    const lines = [
      `${headerPrefix}### 6–8 Mark SPPU Exam Answer: ${topic.title}`,
      `*Subject: ${topic.subject} • ${topic.unitHint}*`,
      "",
      `**1. Definition (2 Marks):**\n${topic.definition}`,
      "",
      "**2. Labeled Diagram / Flow (2 Marks):**",
      topic.diagram ? "```text\n" + topic.diagram + "\n```" : `*Draw a neat block diagram illustrating ${topic.title}.*`,
      "",
      "**3. Core Working / Rules / Derivation (2–3 Marks):**",
      ...topic.corePoints.map((pt, i) => `${i + 1}. ${pt}`),
    ];

    if (topic.formulasOrSpecs?.length) {
      lines.push("", "**4. Key Equations & Complexities:**");
      topic.formulasOrSpecs.forEach((f) => lines.push(`- \`${f}\``));
    }

    if (topic.comparison) {
      lines.push(
        "",
        "| " + topic.comparison.headers.join(" | ") + " |",
        "|" + topic.comparison.headers.map(() => "---").join("|") + "|",
        ...topic.comparison.rows.map((r) => "| " + r.join(" | ") + " |")
      );
    }

    lines.push(
      "",
      `**5. Applications & Exam Tip (1 Mark):**`,
      ...topic.applications.map((a) => `- ${a}`),
      `- **SPPU Tip:** ${topic.examTip}`,
      formatPyqFooter(matchedSubjects, liveNotesCount)
    );
    return lines.join("\n");
  }

  if (mode === "notes") {
    const lines = [
      `${headerPrefix}### Unit Revision Notes: ${topic.title}`,
      `*${topic.subject} • ${topic.unitHint} • Branches: ${topic.branches.join(", ")}*`,
      "",
      `- **Summary Definition:** ${topic.definition}`,
      `- **Intuition:** ${topic.intuition}`,
      "",
      "**High-Yield Exam Bullets:**",
      ...topic.corePoints.map((p) => `- ${p}`),
    ];
    if (topic.formulasOrSpecs?.length) {
      lines.push("", "**Formula & Complexity Cheat Sheet:**");
      topic.formulasOrSpecs.forEach((f) => lines.push(`- \`${f}\``));
    }
    if (topic.comparison) {
      lines.push(
        "",
        "| " + topic.comparison.headers.join(" | ") + " |",
        "|" + topic.comparison.headers.map(() => "---").join("|") + "|",
        ...topic.comparison.rows.map((r) => "| " + r.join(" | ") + " |")
      );
    }
    lines.push("", `**SPPU Exam Tip:** ${topic.examTip}`, formatPyqFooter(matchedSubjects, liveNotesCount));
    return lines.join("\n");
  }

  // Default: "explain"
  const lines = [
    `${headerPrefix}### ${topic.title}`,
    `*${topic.subject} • ${topic.unitHint}*`,
    "",
    `**Simple Intuition:** ${topic.intuition}`,
    "",
    `**Formal Definition:** ${topic.definition}`,
    "",
    "**Key Engineering Breakdown:**",
    ...topic.corePoints.map((p) => `- ${p}`),
  ];

  if (topic.diagram) {
    lines.push("", "**Visual Diagram / Trace:**", "```text\n" + topic.diagram + "\n```");
  }

  if (topic.formulasOrSpecs?.length) {
    lines.push("", "**Important Formulas & Complexities:**");
    topic.formulasOrSpecs.forEach((f) => lines.push(`- \`${f}\``));
  }

  if (topic.comparison) {
    lines.push(
      "",
      "| " + topic.comparison.headers.join(" | ") + " |",
      "|" + topic.comparison.headers.map(() => "---").join("|") + "|",
      ...topic.comparison.rows.map((r) => "| " + r.join(" | ") + " |")
    );
  }

  lines.push(
    "",
    `**Applications:** ${topic.applications.join(" • ")}`,
    `**Exam Tip:** ${topic.examTip}`,
    formatPyqFooter(matchedSubjects, liveNotesCount),
    "",
    "*Ask follow-ups like `Give MCQs on this`, `6-mark exam answer`, or `Unit-wise notes`!*"
  );

  return lines.join("\n");
}

export interface LocalAiResult {
  reply: string;
  matchedTopics: string[];
  matchedSubjects: string[];
  trainedSubjectsCount: number;
}

export function generateLocalAiReply(params: {
  message: string;
  mode: string;
  pdfText?: string;
  history?: { role: string; content: string }[];
  studentBranch?: string;
  studentYear?: string;
}): LocalAiResult {
  const { message, mode, pdfText, history = [], studentBranch, studentYear } = params;
  const { effectiveQuery } = resolveEffectiveQuery(message, history);
  const combinedText = `${effectiveQuery} ${pdfText ? pdfText.slice(0, 1200) : ""}`.trim();
  const queryLower = combinedText.toLowerCase();
  const tokens = tokenize(combinedText);

  const scoredTopics = ALL_TOPIC_KNOWLEDGE.map((topic) => ({
    topic,
    score: scoreTopic(topic, queryLower, tokens, studentBranch, studentYear),
  }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  const primaryTopic = scoredTopics[0]?.score >= 8 ? scoredTopics[0].topic : undefined;
  const secondaryTopics = scoredTopics.slice(1, 3).map((x) => x.topic);

  const scoredSubjects = SUBJECT_CATALOG.subjects
    .map((entry) => ({
      entry,
      score: scoreCatalogSubject(entry, queryLower, tokens, studentBranch, studentYear),
    }))
    .filter((x) => x.score >= 8)
    .sort((a, b) => b.score - a.score);

  const matchedSubjects = scoredSubjects.slice(0, 4).map((x) => x.entry);
  const liveResources = findMatchingLiveResources(tokens, primaryTopic?.subject || matchedSubjects[0]?.subject);

  if (mode === "timetable") {
    return {
      reply: buildTimetableResponse(combinedText, studentBranch, studentYear, matchedSubjects),
      matchedTopics: scoredTopics.slice(0, 3).map((x) => x.topic.title),
      matchedSubjects: matchedSubjects.map((s) => s.subject),
      trainedSubjectsCount: SUBJECT_CATALOG.totalSubjects,
    };
  }

  if (pdfText && (mode === "summarize" || message.toLowerCase().includes("summarize"))) {
    return {
      reply: buildPdfSummaryResponse(
        message,
        pdfText,
        scoredTopics.slice(0, 2).map((x) => x.topic),
        matchedSubjects
      ),
      matchedTopics: scoredTopics.slice(0, 2).map((x) => x.topic.title),
      matchedSubjects: matchedSubjects.map((s) => s.subject),
      trainedSubjectsCount: SUBJECT_CATALOG.totalSubjects,
    };
  }

  if (primaryTopic) {
    return {
      reply: formatTopicReply(
        primaryTopic,
        secondaryTopics,
        mode,
        matchedSubjects,
        liveResources.notes.length,
        pdfText
      ),
      matchedTopics: [primaryTopic.title, ...secondaryTopics.map((t) => t.title)],
      matchedSubjects: matchedSubjects.map((s) => s.subject),
      trainedSubjectsCount: SUBJECT_CATALOG.totalSubjects,
    };
  }

  if (pdfText) {
    return {
      reply: buildPdfSummaryResponse(message, pdfText, [], matchedSubjects),
      matchedTopics: [],
      matchedSubjects: matchedSubjects.map((s) => s.subject),
      trainedSubjectsCount: SUBJECT_CATALOG.totalSubjects,
    };
  }

  return {
    reply: buildCatalogOnlyResponse(
      message,
      mode,
      matchedSubjects,
      liveResources.notes.length,
      studentBranch,
      studentYear
    ),
    matchedTopics: [],
    matchedSubjects: matchedSubjects.map((s) => s.subject),
    trainedSubjectsCount: SUBJECT_CATALOG.totalSubjects,
  };
}
