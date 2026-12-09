import fs from "node:fs";
import path from "node:path";

const DB_PATH = path.join(process.cwd(), ".data", "db.json");
const OUT_PATH = path.join(process.cwd(), "src", "lib", "ai-subject-catalog.ts");

const STOPWORDS = new Set([
  "and",
  "of",
  "the",
  "for",
  "in",
  "to",
  "with",
  "using",
  "its",
  "ele",
  "elective",
  "i",
  "ii",
  "iii",
  "iv",
  "v",
  "vi",
  "cai",
  "aid",
  "csc",
  "com",
  "itt",
  "cds",
  "cvl",
  "mec",
  "eng",
  "engg",
]);

const KNOWN_ACRONYMS = {
  "discrete mathematics": ["dm", "discrete structures"],
  "fundamentals of data structures": ["fds", "dsa"],
  "data structures & algorithms": ["dsa", "fds"],
  "data structures and algorithms": ["dsa", "fds"],
  "object oriented programming": ["oop", "oops"],
  "computer graphics": ["cg"],
  "digital electronics & logic design": ["deld", "dld", "de"],
  "digital electronics and logic design": ["deld", "dld", "de"],
  "database management systems": ["dbms"],
  "database management system": ["dbms"],
  "theory of computation": ["toc"],
  "operating systems": ["os"],
  "computer networks": ["cn"],
  "computer network": ["cn"],
  "software engineering": ["se"],
  "design & analysis of algorithms": ["daa"],
  "design and analysis of algorithms": ["daa"],
  "high performance computing": ["hpc"],
  "artificial intelligence": ["ai"],
  "machine learning": ["ml"],
  "deep learning": ["dl"],
  "natural language processing": ["nlp"],
  "information & cyber security": ["ics", "cyber security", "security"],
  "software testing & quality assurance": ["stqa"],
  "human computer interface": ["hci"],
  "engineering mathematics iii": ["m3", "maths 3", "em3"],
  "engineering mathematics - iii": ["m3", "maths 3", "em3"],
  "engineering maths iii": ["m3", "maths 3", "em3"],
  "digital signal processing": ["dsp"],
  "signals and systems": ["ss"],
  "electronics devices and circuits": ["edc"],
  "power electronics": ["pe"],
  "vlsi design & technology": ["vlsi"],
  "control system": ["cs"],
  "control system - i": ["cs1", "control systems"],
  "strength of materials": ["som", "mos"],
  "fluid mechanics": ["fm"],
  "thermodynamics": ["td", "thermo"],
  "applied thermodynamics": ["atd"],
  "heat transfer": ["ht"],
  "theory of machine": ["tom"],
  "theory of machine - ii": ["tom2", "tom"],
  "dynamics of machinery": ["dom"],
  "design of machine elements": ["dme"],
  "concrete technology": ["ct"],
  "geotechnical engineering": ["geotech"],
  "foundation engineering": ["fe"],
  "structural design": ["sd"],
  "power system": ["ps"],
  "switchgear & protection": ["sgp"],
  "network analysis": ["na"],
};

function cleanSubjectName(raw) {
  return String(raw || "")
    .replace(/\s+/g, " ")
    .replace(/[_-]+$/g, "")
    .trim();
}

function normalizeKey(raw) {
  return cleanSubjectName(raw)
    .toLowerCase()
    .replace(/[-_]\s*ele(?:ctive)?\s*[-_a-z0-9]*/gi, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function buildTokens(name, codes, branches) {
  const tokens = new Set();
  const base = normalizeKey(name);
  for (const word of base.split(/\s+/)) {
    if (word.length >= 2 && !STOPWORDS.has(word)) {
      tokens.add(word);
    }
  }
  const initials = base
    .split(/\s+/)
    .filter((w) => w.length > 0 && !STOPWORDS.has(w))
    .map((w) => w[0])
    .join("");
  if (initials.length >= 2 && initials.length <= 6) {
    tokens.add(initials);
  }
  for (const [phrase, aliases] of Object.entries(KNOWN_ACRONYMS)) {
    if (base.includes(phrase)) {
      for (const a of aliases) tokens.add(a);
    }
  }
  for (const c of codes) {
    if (c) tokens.add(c.toLowerCase());
  }
  for (const b of branches) {
    tokens.add(b.toLowerCase());
  }
  return Array.from(tokens);
}

function main() {
  if (!fs.existsSync(DB_PATH)) {
    console.error("Database not found at", DB_PATH);
    process.exit(1);
  }
  const db = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
  const materials = Array.isArray(db.materials) ? db.materials : [];
  const syllabus = Array.isArray(db.syllabus) ? db.syllabus : [];

  const groups = new Map();

  for (const m of materials) {
    if (m.status && m.status !== "approved") continue;
    const subject = cleanSubjectName(m.subject);
    if (!subject) continue;
    const key = normalizeKey(subject);
    if (!key) continue;

    if (!groups.has(key)) {
      groups.set(key, {
        key,
        subject,
        codes: new Set(),
        branches: new Set(),
        years: new Set(),
        semesters: new Set(),
        patterns: new Set(),
        examSessions: new Set(),
        paperCount: 0,
      });
    }
    const g = groups.get(key);
    // Prefer mixed-case cleaner display title if current is all caps
    if (g.subject === g.subject.toUpperCase() && subject !== subject.toUpperCase()) {
      g.subject = subject;
    }
    if (m.subjectCode) g.codes.add(String(m.subjectCode).trim());
    if (m.branch) g.branches.add(String(m.branch).trim());
    if (m.year) g.years.add(String(m.year).trim());
    if (m.semester) g.semesters.add(Number(m.semester));
    if (m.pattern) g.patterns.add(String(m.pattern).trim());
    if (m.examSession) g.examSessions.add(String(m.examSession).trim());
    g.paperCount += 1;
  }

  for (const s of syllabus) {
    const subject = cleanSubjectName(s.name || s.subjectName);
    if (!subject) continue;
    const key = normalizeKey(subject);
    if (!key) continue;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        subject,
        codes: new Set(),
        branches: new Set(),
        years: new Set(),
        semesters: new Set(),
        patterns: new Set(),
        examSessions: new Set(),
        paperCount: 0,
      });
    }
    const g = groups.get(key);
    if (s.code || s.subjectCode) g.codes.add(String(s.code || s.subjectCode).trim());
    if (s.branch) g.branches.add(String(s.branch).trim());
    if (s.year) g.years.add(String(s.year).trim());
    if (s.semester) g.semesters.add(Number(s.semester));
  }

  const subjects = Array.from(groups.values())
    .map((g) => {
      const codes = Array.from(g.codes).slice(0, 8);
      const branches = Array.from(g.branches);
      return {
        key: g.key,
        subject: g.subject,
        codes,
        branches,
        years: Array.from(g.years),
        semesters: Array.from(g.semesters).sort((a, b) => a - b),
        patterns: Array.from(g.patterns).sort(),
        examSessions: Array.from(g.examSessions).slice(0, 12),
        paperCount: g.paperCount,
        tokens: buildTokens(g.subject, codes, branches),
      };
    })
    .sort((a, b) => b.paperCount - a.paperCount);

  const catalog = {
    generatedAt: new Date().toISOString(),
    totalMaterialsIndexed: materials.length,
    totalSubjects: subjects.length,
    subjects,
  };

  const tsContent = `import type { CatalogSubjectEntry } from "@/lib/ai-knowledge/types";

export interface SubjectCatalogFile {
  generatedAt: string;
  totalMaterialsIndexed: number;
  totalSubjects: number;
  subjects: CatalogSubjectEntry[];
}

export const SUBJECT_CATALOG: SubjectCatalogFile = ${JSON.stringify(catalog)};
`;

  fs.writeFileSync(OUT_PATH, tsContent, "utf8");
  const sizeKb = Math.round(fs.statSync(OUT_PATH).size / 1024);
  console.log(
    `Trained SPPU AI subject catalog: ${subjects.length} unique subjects from ${materials.length} materials (${sizeKb} KB) -> ${OUT_PATH}`
  );
}

main();
