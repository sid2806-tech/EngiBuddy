import { NextResponse } from "next/server";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/session-user";
import { readDb, saveUploadedFile, writeDb } from "@/lib/store";
import { uploadMaterialSchema } from "@/lib/validation";
import { isSafeExternalVideoUrl, verifyFileSignature } from "@/lib/file-security";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { sanitizeText } from "@/lib/http-security";
import { logSecurityEvent } from "@/lib/security-log";

const DOC_EXTENSIONS = new Set([".pdf", ".docx", ".pptx", ".png", ".jpg", ".jpeg", ".webp"]);
const VIDEO_EXTENSIONS = new Set([".mp4", ".webm", ".mov", ".mkv"]);
const MAX_DOC_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const year = searchParams.get("year");
  const branch = searchParams.get("branch");
  const semester = searchParams.get("semester");
  const subject = searchParams.get("subject");
  const unit = searchParams.get("unit");
  const materialType = searchParams.get("materialType");
  const query = searchParams.get("q")?.trim().toLowerCase().slice(0, 120);
  const mine = searchParams.get("mine") === "true";

  const user = await getCurrentUser();
  const db = readDb();

  let list = db.materials.filter((m) => {
    if (mine && user) {
      return m.uploaderId === user.id;
    }
    if (m.status === "approved") return true;
    if (user && (user.role === "admin" || m.uploaderId === user.id)) {
      return mine;
    }
    return false;
  });

  if (year && year !== "All") list = list.filter((m) => m.year === year);
  if (branch && branch !== "All") list = list.filter((m) => m.branch === branch);
  if (semester && semester !== "All") {
    list = list.filter((m) => m.semester === Number(semester));
  }
  if (subject && subject !== "All") {
    list = list.filter((m) =>
      m.subject.toLowerCase().includes(subject.toLowerCase())
    );
  }
  if (unit && unit !== "All") list = list.filter((m) => m.unit === unit);
  if (materialType && materialType !== "All") {
    list = list.filter((m) => m.materialType === materialType);
  }
  if (query) {
    list = list.filter(
      (m) =>
        m.title.toLowerCase().includes(query) ||
        m.subject.toLowerCase().includes(query) ||
        (m.subjectCode || "").toLowerCase().includes(query) ||
        (m.examSession || "").toLowerCase().includes(query) ||
        m.description.toLowerCase().includes(query) ||
        m.uploaderName.toLowerCase().includes(query)
    );
  }

  list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  // Redact internal storagePath & uploaderId from public API responses
  const publicMaterials = list.map(({ storagePath, uploaderId: _uid, ...rest }) => {
    void _uid;
    return {
      ...rest,
      hasFile: Boolean(storagePath || rest.driveFileId),
    };
  });

  const userBookmarks = user ? db.bookmarks[user.id] || [] : [];
  const topContributors = mine
    ? db.users
        .filter((u) => u.role === "student")
        .sort((a, b) => b.contributorPoints - a.contributorPoints)
        .slice(0, 5)
        .map((u, idx) => ({
          id: `rank-${idx + 1}`,
          name: u.name,
          branch: u.branch,
          year: u.year,
          contributorPoints: u.contributorPoints,
        }))
    : undefined;

  return NextResponse.json({
    materials: publicMaterials,
    bookmarks: userBookmarks,
    ...(topContributors ? { topContributors } : {}),
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to upload study materials." },
      { status: 401 }
    );
  }

  const limited = enforceRateLimit(req, {
    scope: "material_upload",
    identifier: user.id,
    limit: user.role === "admin" ? 60 : 15,
    windowMs: 60 * 60 * 1000,
    userId: user.id,
  });
  if (limited) return limited;

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const rawVideoUrl = String(formData.get("videoUrl") || "").trim();
    const rawDuration = String(formData.get("duration") || "").trim();

    const payload = {
      title: String(formData.get("title") || ""),
      description: String(formData.get("description") || ""),
      university: String(formData.get("university") || "SPPU"),
      year: String(formData.get("year") || ""),
      branch: String(formData.get("branch") || ""),
      semester: formData.get("semester"),
      subject: String(formData.get("subject") || ""),
      subjectCode: String(formData.get("subjectCode") || ""),
      examSession: String(formData.get("examSession") || ""),
      unit: String(formData.get("unit") || ""),
      materialType: String(formData.get("materialType") || ""),
      videoUrl: rawVideoUrl,
      duration: rawDuration,
    };

    const parsed = uploadMaterialSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid material metadata" },
        { status: 400 }
      );
    }

    const isVideoLecture = parsed.data.materialType === "Video Lectures";
    if (isVideoLecture && user.role !== "admin") {
      logSecurityEvent({
        type: "rbac_denied",
        ip: getClientIp(req),
        userId: user.id,
        path: "/api/materials",
        detail: "Non-admin attempted to upload Video Lectures",
      });
      return NextResponse.json(
        { error: "Only admins can publish Video Lectures. Students can upload Notes and Study Materials to earn points." },
        { status: 403 }
      );
    }

    let fileName = "";
    let fileMime = "";
    let fileSize = 0;
    let storagePath = "";

    if (isVideoLecture && rawVideoUrl && (!file || file.size === 0)) {
      if (!isSafeExternalVideoUrl(rawVideoUrl)) {
        logSecurityEvent({
          type: "upload_rejected",
          ip: getClientIp(req),
          userId: user.id,
          path: "/api/materials",
          detail: "Rejected unsafe external video URL",
        });
        return NextResponse.json(
          { error: "Video URL must be a valid public HTTPS URL." },
          { status: 400 }
        );
      }
      fileName = `${parsed.data.title.slice(0, 40).replace(/[^a-zA-Z0-9-_ ]/g, "").trim() || "video-lecture"}.url`;
      fileMime = "video/external";
      fileSize = 0;
      storagePath = "";
    } else {
      if (!file || file.size === 0) {
        return NextResponse.json(
          {
            error: isVideoLecture
              ? "Attach a video file (.mp4, .webm, .mov) or provide a Video URL."
              : "Please attach a PDF, DOCX, PPTX, or image file.",
          },
          { status: 400 }
        );
      }

      const maxBytes = isVideoLecture ? MAX_VIDEO_BYTES : MAX_DOC_BYTES;
      if (file.size > maxBytes) {
        return NextResponse.json(
          {
            error: isVideoLecture
              ? "Video file size must be 100 MB or less."
              : "File size must be 15 MB or less.",
          },
          { status: 400 }
        );
      }

      const dotIdx = file.name.lastIndexOf(".");
      const ext = dotIdx >= 0 ? file.name.slice(dotIdx).toLowerCase() : "";
      const allowedSet = isVideoLecture ? VIDEO_EXTENSIONS : DOC_EXTENSIONS;
      if (!allowedSet.has(ext)) {
        logSecurityEvent({
          type: "upload_rejected",
          ip: getClientIp(req),
          userId: user.id,
          path: "/api/materials",
          detail: `Disallowed file extension: ${ext || "none"}`,
        });
        return NextResponse.json(
          {
            error: isVideoLecture
              ? "Allowed video formats: MP4, WEBM, MOV, MKV."
              : "Allowed formats: PDF, DOCX, PPTX, PNG, JPG, WEBP.",
          },
          { status: 400 }
        );
      }

      const bytes = Buffer.from(await file.arrayBuffer());
      const sigCheck = verifyFileSignature(bytes, ext);
      if (!sigCheck.ok) {
        logSecurityEvent({
          type: "upload_rejected",
          ip: getClientIp(req),
          userId: user.id,
          path: "/api/materials",
          detail: `Magic-byte check failed for ${ext}: ${sigCheck.reason}`,
        });
        return NextResponse.json(
          { error: sigCheck.reason || "Invalid file content signature." },
          { status: 400 }
        );
      }

      storagePath = saveUploadedFile(file.name, bytes);
      fileName = file.name;
      // Derive MIME strictly from verified magic-byte signature, never client file.type
      fileMime = sigCheck.mime;
      fileSize = file.size;
    }

    const db = readDb();
    const isAutoApproved = user.role === "admin";
    const newMaterial = {
      id: `mat-${crypto.randomUUID().slice(0, 8)}`,
      title: sanitizeText(parsed.data.title, 160),
      description: sanitizeText(parsed.data.description, 600),
      university: sanitizeText(parsed.data.university, 100),
      year: parsed.data.year,
      branch: parsed.data.branch as typeof db.materials[0]["branch"],
      semester: parsed.data.semester,
      subject: sanitizeText(parsed.data.subject, 120),
      ...(parsed.data.subjectCode
        ? { subjectCode: sanitizeText(parsed.data.subjectCode, 30) }
        : {}),
      ...(parsed.data.examSession
        ? { examSession: sanitizeText(parsed.data.examSession, 40) }
        : {}),
      unit: sanitizeText(parsed.data.unit, 60),
      materialType: parsed.data.materialType as typeof db.materials[0]["materialType"],
      fileName,
      fileMime,
      fileSize,
      storagePath,
      ...(rawVideoUrl ? { videoUrl: rawVideoUrl } : {}),
      ...(rawDuration ? { duration: sanitizeText(rawDuration, 40) } : {}),
      isOfficial: user.role === "admin",
      uploaderId: user.id,
      uploaderName: user.name,
      status: isAutoApproved ? ("approved" as const) : ("pending" as const),
      downloads: 0,
      isDemo: false,
      createdAt: new Date().toISOString(),
    };

    db.materials.unshift(newMaterial);
    writeDb(db);

    const { storagePath: _sp, uploaderId: _uid, ...safeMaterial } = newMaterial;
    void _sp;
    void _uid;

    return NextResponse.json(
      {
        material: { ...safeMaterial, hasFile: Boolean(storagePath) },
        message: isAutoApproved
          ? `${parsed.data.materialType} published directly to the Study Library.`
          : "Material uploaded securely! Status: Pending Review. You will earn +25 contributor points upon admin approval.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Material upload error:", err);
    return NextResponse.json({ error: "Failed to upload material" }, { status: 500 });
  }
}
