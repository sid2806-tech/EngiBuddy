import fs from "fs";
import path from "path";
import crypto from "crypto";
import type {
  Advertisement,
  Certificate,
  CommunityPost,
  Course,
  CourseProgress,
  Internship,
  InternshipAction,
  MaterialReport,
  MockTest,
  PaymentRecord,
  StudyMaterial,
  SyllabusSubject,
  TestAttempt,
  UserProfile,
} from "@/types";
import {
  SEED_ADS,
  SEED_ATTEMPTS,
  SEED_COURSES,
  SEED_INTERNSHIPS,
  SEED_MATERIALS,
  SEED_MOCK_TESTS,
  SEED_POSTS,
  SEED_SYLLABUS,
  SEED_USERS,
} from "@/lib/seed-data";
import { hashPassword } from "@/lib/auth";
import { createSimplePdfBuffer } from "@/lib/pdf-generator";

export interface StoredUser extends UserProfile {
  passwordHash: string;
}

export interface DatabaseState {
  users: StoredUser[];
  materials: StudyMaterial[];
  bookmarks: Record<string, string[]>; // userId -> materialIds
  reports: MaterialReport[];
  syllabus: SyllabusSubject[];
  courses: Course[];
  courseProgress: CourseProgress[];
  certificates: Certificate[];
  internships: Internship[];
  internshipActions: InternshipAction[];
  mockTests: MockTest[];
  testAttempts: TestAttempt[];
  posts: CommunityPost[];
  ads: Advertisement[];
  payments: PaymentRecord[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const DB_PATH = path.join(DATA_DIR, "db.json");

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function seedMaterialPdfs(materials: StudyMaterial[]) {
  ensureDirs();
  for (const mat of materials) {
    if (!mat.storagePath) continue;
    const filePath = path.join(UPLOADS_DIR, path.basename(mat.storagePath));
    if (!fs.existsSync(filePath)) {
      const pdfBuf = createSimplePdfBuffer({
        title: mat.title,
        subtitle: `EngiBuddy Study Library | ${mat.university} | ${mat.year} ${mat.branch} Sem ${mat.semester} | ${mat.subject}`,
        sections: [
          {
            heading: "Document Overview",
            body: [
              mat.description,
              `Material Type: ${mat.materialType} | Unit: ${mat.unit}`,
              `Uploaded by: ${mat.uploaderName} | Status: ${mat.status.toUpperCase()}`,
            ],
          },
          {
            heading: "Key Exam Revision Notes",
            body: [
              "1. Focus on core definitions, standard derivations, and time/space complexity tables.",
              "2. Review repeated SPPU In-Sem (30 marks) and End-Sem (70 marks) question patterns.",
              "3. Practice neat labeled diagrams and step-by-step numerical dry runs.",
              "4. Cross-check unit topics and PYQ weightage in the EngiBuddy Syllabus Explorer.",
            ],
          },
        ],
        footer: "EngiBuddy - Your Engineering Study Buddy",
      });
      fs.writeFileSync(filePath, pdfBuf);
      mat.fileSize = pdfBuf.length;
    }
  }
}

function createInitialDb(): DatabaseState {
  const adminPassword =
    process.env.ENGIBUDDY_ADMIN_PASSWORD ||
    (process.env.NODE_ENV === "production"
      ? crypto.randomBytes(18).toString("base64url")
      : "Admin@123");
  const studentPassword =
    process.env.ENGIBUDDY_STUDENT_PASSWORD || "Student@123";

  const users: StoredUser[] = SEED_USERS.map((u) => ({
    ...u,
    passwordHash:
      u.role === "admin"
        ? hashPassword(adminPassword)
        : hashPassword(studentPassword),
  }));

  const materials = SEED_MATERIALS.map((m) => ({ ...m }));
  seedMaterialPdfs(materials);

  return {
    users,
    materials,
    bookmarks: {},
    reports: [],
    syllabus: SEED_SYLLABUS,
    courses: SEED_COURSES,
    courseProgress: [],
    certificates: [],
    internships: SEED_INTERNSHIPS,
    internshipActions: [],
    mockTests: SEED_MOCK_TESTS,
    testAttempts: SEED_ATTEMPTS,
    posts: SEED_POSTS,
    ads: SEED_ADS,
    payments: [],
  };
}

export function readDb(): DatabaseState {
  ensureDirs();
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, "utf8");
  const parsed = JSON.parse(raw) as DatabaseState;
  seedMaterialPdfs(parsed.materials);
  return parsed;
}

export function writeDb(state: DatabaseState): void {
  ensureDirs();
  const tmpPath = `${DB_PATH}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), "utf8");
  fs.renameSync(tmpPath, DB_PATH);
}

export function saveUploadedFile(fileName: string, buffer: Buffer): string {
  ensureDirs();
  const safeBase = path
    .basename(fileName)
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(0, 80);
  const uniqueName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${safeBase}`;
  const fullPath = path.join(UPLOADS_DIR, uniqueName);
  fs.writeFileSync(fullPath, buffer);
  return uniqueName;
}

export function readUploadedFile(storagePath: string): Buffer | null {
  ensureDirs();
  const safeName = path.basename(storagePath);
  const fullPath = path.join(UPLOADS_DIR, safeName);
  if (!fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath);
}

export function sanitizeUser(user: StoredUser): UserProfile {
  const { passwordHash: _removed, ...profile } = user;
  void _removed;
  return profile;
}

export function createLocalDbBackup(): string {
  ensureDirs();
  const backupsDir = path.join(DATA_DIR, "backups");
  if (!fs.existsSync(backupsDir)) {
    fs.mkdirSync(backupsDir, { recursive: true });
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupPath = path.join(backupsDir, `db-backup-${stamp}.json`);
  if (fs.existsSync(DB_PATH)) {
    fs.copyFileSync(DB_PATH, backupPath);
  } else {
    const state = readDb();
    fs.writeFileSync(backupPath, JSON.stringify(state, null, 2), "utf8");
  }
  return backupPath;
}
