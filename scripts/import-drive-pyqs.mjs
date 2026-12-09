import fs from "fs";
import path from "path";

const ROOT_FOLDER_ID = "1YY67n2kC_RXi80XlqCTLyjD7JX34fmOT";
const DB_PATH = path.join(process.cwd(), ".data", "db.json");

const BRANCH_MAP = {
  "Computer Engineering": "Computer",
  "IT Engineering": "IT",
  "Artificial Intelligence and Data Science": "AIDS",
  "E & TC Engineering": "ENTC",
  "Mechanical Engineering": "Mechanical",
  "Civil Engineering": "Civil",
  "Electrical Engineering": "Electrical",
};

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function parseEntries(html) {
  const results = [];
  const blockRegex =
    /id="entry-([^"]+)"[\s\S]*?<a href="([^"]+)"[\s\S]*?flip-entry-title">([^<]+)<\/div>/g;
  let m;
  while ((m = blockRegex.exec(html)) !== null) {
    const [, id, href, rawTitle] = m;
    results.push({
      id: id.trim(),
      title: decodeHtml(rawTitle),
      isFolder: href.includes("/folders/"),
    });
  }
  return results;
}

async function fetchFolder(id, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(
        `https://drive.google.com/embeddedfolderview?id=${id}#list`
      );
      if (res.ok) {
        return parseEntries(await res.text());
      }
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
  }
  return [];
}

function parseSubjectFolder(folderName) {
  // Formats: "03_210241_Discrete Mathematics", "03_PCC-203-CSC_Discrete Mathematics", or plain subject name
  const cleaned = folderName.trim();
  const match = /^\d+_([A-Za-z0-9-]+)_(.+)$/.exec(cleaned);
  if (match) {
    return {
      subjectCode: match[1].trim(),
      subject: match[2].trim(),
    };
  }
  const noPrefix = cleaned.replace(/^\d+[_.\s-]+/, "").trim();
  return {
    subjectCode: "",
    subject: noPrefix || cleaned,
  };
}

function inferSemester(year, subjectCode) {
  const numeric = /^(\d{6})$/.exec(subjectCode);
  if (numeric) {
    const fifthDigit = numeric[1][4];
    if (year === "SE") return fifthDigit === "5" ? 4 : 3;
    if (year === "TE") return fifthDigit === "5" ? 6 : 5;
    if (year === "BE") return fifthDigit === "5" ? 8 : 7;
  }
  if (year === "FE") return 1;
  if (year === "SE") return 3;
  if (year === "TE") return 5;
  return 7;
}

function parseExamSession(fileName, isInsemFolder) {
  const base = fileName.replace(/\.pdf$/i, "");
  const isInsem = isInsemFolder || /insem|in-sem/i.test(base);
  const dateMatch =
    /(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s*[-_ ]*\s*(20\d{2})/i.exec(
      base
    );
  const sessionLabel = dateMatch
    ? `${dateMatch[1]} ${dateMatch[2]}`
    : "";
  if (isInsem && sessionLabel) return `INSEM ${sessionLabel}`;
  if (isInsem) return "INSEM";
  return sessionLabel || "End-Sem";
}

function formatPaperTitle(subject, fileName, examSession) {
  const cleanFile = fileName.replace(/\.pdf$/i, "").replace(/^\d+_/, "");
  if (examSession) {
    return `${subject} (${examSession})`;
  }
  return cleanFile;
}

async function mapWithConcurrency(items, concurrency, fn) {
  const results = [];
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const i = idx++;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, worker)
  );
  return results;
}

if (!fs.existsSync(DB_PATH)) {
  console.error("Database .data/db.json not found. Start the app or run a test once first.");
  process.exit(1);
}

const db = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
const existingDriveIds = new Set(
  db.materials.map((m) => m.driveFileId).filter(Boolean)
);

console.log("Scanning Google Drive root folder...");
const rootEntries = await fetchFolder(ROOT_FOLDER_ID);
const branchFolders = rootEntries.filter(
  (e) => e.isFolder && BRANCH_MAP[e.title]
);

const subjectTasks = [];

for (const bDir of branchFolders) {
  const branch = BRANCH_MAP[bDir.title];
  const yearDirs = await fetchFolder(bDir.id);
  for (const yDir of yearDirs) {
    const year = yDir.title.toUpperCase().trim();
    if (!["FE", "SE", "TE", "BE"].includes(year)) continue;
    const patternDirs = await fetchFolder(yDir.id);
    for (const pDir of patternDirs) {
      if (!pDir.isFolder) continue;
      const pattern = pDir.title.trim();
      const subDirs = await fetchFolder(pDir.id);
      for (const sDir of subDirs) {
        if (!sDir.isFolder) continue;
        subjectTasks.push({
          branch,
          year,
          pattern,
          subjectFolder: sDir,
        });
      }
    }
  }
}

console.log(`Discovered ${subjectTasks.length} subject folders across ${branchFolders.length} branches. Fetching PDFs...`);

const importedMaterials = [];

await mapWithConcurrency(subjectTasks, 10, async (task) => {
  const { subjectCode, subject } = parseSubjectFolder(task.subjectFolder.title);
  const semester = inferSemester(task.year, subjectCode);
  const entries = await fetchFolder(task.subjectFolder.id);

  const directPdfs = entries.filter(
    (e) => !e.isFolder && /\.pdf$/i.test(e.title)
  );
  const insemDirs = entries.filter(
    (e) => e.isFolder && /insem|in-sem/i.test(e.title)
  );

  for (const pdf of directPdfs) {
    if (existingDriveIds.has(pdf.id)) continue;
    existingDriveIds.add(pdf.id);
    const examSession = parseExamSession(pdf.title, false);
    importedMaterials.push({
      id: `pyq-${pdf.id}`,
      title: formatPaperTitle(subject, pdf.title, examSession),
      description: `${task.pattern} • ${examSession} Question Paper`,
      university: "SPPU",
      year: task.year,
      branch: task.branch,
      semester,
      subject,
      ...(subjectCode ? { subjectCode } : {}),
      examSession,
      pattern: task.pattern,
      unit: "Full Subject",
      materialType: "Question Papers",
      fileName: pdf.title,
      fileMime: "application/pdf",
      fileSize: 0,
      storagePath: "",
      driveFileId: pdf.id,
      isOfficial: true,
      uploaderId: "usr-admin-demo",
      uploaderName: "EngiBuddy PYQ Archive",
      status: "approved",
      downloads: 0,
      isDemo: false,
      createdAt: new Date().toISOString(),
    });
  }

  for (const inDir of insemDirs) {
    const inEntries = await fetchFolder(inDir.id);
    for (const pdf of inEntries.filter((e) => !e.isFolder && /\.pdf$/i.test(e.title))) {
      if (existingDriveIds.has(pdf.id)) continue;
      existingDriveIds.add(pdf.id);
      const examSession = parseExamSession(pdf.title, true);
      importedMaterials.push({
        id: `pyq-${pdf.id}`,
        title: formatPaperTitle(subject, pdf.title, examSession),
        description: `${task.pattern} • ${examSession} Question Paper`,
        university: "SPPU",
        year: task.year,
        branch: task.branch,
        semester,
        subject,
        ...(subjectCode ? { subjectCode } : {}),
        examSession,
        pattern: task.pattern,
        unit: "Unit 1 & 2 (INSEM)",
        materialType: "Question Papers",
        fileName: pdf.title,
        fileMime: "application/pdf",
        fileSize: 0,
        storagePath: "",
        driveFileId: pdf.id,
        isOfficial: true,
        uploaderId: "usr-admin-demo",
        uploaderName: "EngiBuddy PYQ Archive",
        status: "approved",
        downloads: 0,
        isDemo: false,
        createdAt: new Date().toISOString(),
      });
    }
  }
});

db.materials.push(...importedMaterials);
const tmpPath = `${DB_PATH}.import.tmp`;
fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
fs.renameSync(tmpPath, DB_PATH);

console.log(`Imported ${importedMaterials.length} PYQ PDFs. Total materials in DB: ${db.materials.length}`);
