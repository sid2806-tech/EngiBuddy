import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session-user";
import { readDb, readUploadedFile, saveUploadedFile, writeDb } from "@/lib/store";
import { sanitizeDownloadFilename, verifyFileSignature } from "@/lib/file-security";
import { enforceRateLimit } from "@/lib/rate-limit";

const DRIVE_ID_RE = /^[a-zA-Z0-9_-]{10,80}$/;

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const limited = enforceRateLimit(req, {
    scope: "material_file",
    limit: 60,
    windowMs: 5 * 60 * 1000,
  });
  if (limited) return limited;

  const { id } = await context.params;
  const { searchParams } = new URL(req.url);
  const download = searchParams.get("download") === "true";

  const db = readDb();
  const material = db.materials.find((m) => m.id === id);
  if (!material) {
    return NextResponse.json({ error: "Material not found" }, { status: 404 });
  }

  const user = await getCurrentUser();
  if (
    material.status !== "approved" &&
    (!user || (user.role !== "admin" && user.id !== material.uploaderId))
  ) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }

  let fileBuf: Buffer | null = material.storagePath
    ? readUploadedFile(material.storagePath)
    : null;

  // On-demand fetch & cache for verified Google Drive PYQ PDFs
  if (!fileBuf && material.driveFileId && DRIVE_ID_RE.test(material.driveFileId)) {
    try {
      const upstream = await fetch(
        `https://drive.usercontent.google.com/download?id=${material.driveFileId}&export=download`,
        { redirect: "follow" }
      );
      if (upstream.ok) {
        const candidate = Buffer.from(await upstream.arrayBuffer());
        const dotIdx = material.fileName.lastIndexOf(".");
        const ext = dotIdx >= 0 ? material.fileName.slice(dotIdx).toLowerCase() : ".pdf";
        const sig = verifyFileSignature(candidate, ext);
        if (sig.ok && candidate.length <= 25 * 1024 * 1024) {
          const cachedName = saveUploadedFile(material.fileName || `${material.driveFileId}.pdf`, candidate);
          material.storagePath = cachedName;
          material.fileMime = sig.mime;
          material.fileSize = candidate.length;
          writeDb(db);
          fileBuf = candidate;
        }
      }
    } catch {
      // Fallback handled below
    }
  }

  if (!fileBuf) {
    return NextResponse.json({ error: "File not available" }, { status: 404 });
  }

  if (download) {
    material.downloads += 1;
    writeDb(db);
  }

  const contentType = material.fileMime || "application/pdf";
  const safeName = sanitizeDownloadFilename(material.fileName);
  const disposition = download
    ? `attachment; filename="${safeName}"`
    : `inline; filename="${safeName}"`;

  const securityHeaders: Record<string, string> = {
    "Content-Type": contentType,
    "Content-Disposition": disposition,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, max-age=60",
  };
  if (!download && !contentType.startsWith("video/")) {
    securityHeaders["X-Frame-Options"] = "SAMEORIGIN";
    securityHeaders["Content-Security-Policy"] =
      contentType === "application/pdf"
        ? "default-src 'none'; object-src 'self'; frame-ancestors 'self'"
        : "sandbox; frame-ancestors 'self'";
  }

  const rangeHeader = req.headers.get("range");
  if (rangeHeader && !download) {
    const total = fileBuf.length;
    const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
    if (match) {
      const start = Number(match[1]);
      const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
      if (start < total && end >= start) {
        const chunk = fileBuf.subarray(start, end + 1);
        return new NextResponse(new Uint8Array(chunk), {
          status: 206,
          headers: {
            "Content-Type": contentType,
            "Content-Range": `bytes ${start}-${end}/${total}`,
            "Accept-Ranges": "bytes",
            "Content-Length": String(chunk.length),
            "X-Content-Type-Options": "nosniff",
          },
        });
      }
    }
  }

  return new NextResponse(new Uint8Array(fileBuf), {
    status: 200,
    headers: {
      ...securityHeaders,
      "Accept-Ranges": "bytes",
      "Content-Length": String(fileBuf.length),
    },
  });
}
