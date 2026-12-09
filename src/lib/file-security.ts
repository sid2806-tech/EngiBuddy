import net from "net";

export interface VerifiedFileInfo {
  ok: boolean;
  mime: string;
  reason?: string;
}

const EXT_TO_MIME: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".mp4": "video/mp4",
  ".mov": "video/quicktime",
  ".webm": "video/webm",
  ".mkv": "video/x-matroska",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

function hasPrefix(buf: Buffer, bytes: number[], offset = 0): boolean {
  if (buf.length < offset + bytes.length) return false;
  return bytes.every((b, idx) => buf[offset + idx] === b);
}

/**
 * Validates uploaded file buffers using magic-byte signatures rather than trusting
 * client-supplied MIME types or file extensions alone.
 */
export function verifyFileSignature(buf: Buffer, ext: string): VerifiedFileInfo {
  const normalizedExt = ext.toLowerCase();
  const expectedMime = EXT_TO_MIME[normalizedExt];
  if (!expectedMime) {
    return { ok: false, mime: "", reason: "Unsupported file extension." };
  }
  if (buf.length < 4) {
    return { ok: false, mime: "", reason: "File is empty or truncated." };
  }

  switch (normalizedExt) {
    case ".pdf": {
      if (buf.subarray(0, 5).toString("ascii") !== "%PDF-") {
        return { ok: false, mime: "", reason: "Invalid PDF file signature." };
      }
      return { ok: true, mime: expectedMime };
    }
    case ".png": {
      if (!hasPrefix(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
        return { ok: false, mime: "", reason: "Invalid PNG file signature." };
      }
      return { ok: true, mime: expectedMime };
    }
    case ".jpg":
    case ".jpeg": {
      if (!hasPrefix(buf, [0xff, 0xd8, 0xff])) {
        return { ok: false, mime: "", reason: "Invalid JPEG file signature." };
      }
      return { ok: true, mime: expectedMime };
    }
    case ".webp": {
      const riff = buf.subarray(0, 4).toString("ascii") === "RIFF";
      const webp = buf.length >= 12 && buf.subarray(8, 12).toString("ascii") === "WEBP";
      if (!riff || !webp) {
        return { ok: false, mime: "", reason: "Invalid WEBP file signature." };
      }
      return { ok: true, mime: expectedMime };
    }
    case ".docx":
    case ".pptx": {
      if (!hasPrefix(buf, [0x50, 0x4b, 0x03, 0x04])) {
        return { ok: false, mime: "", reason: "Invalid Office OpenXML archive signature." };
      }
      const marker = normalizedExt === ".docx" ? "word/" : "ppt/";
      const hasContentTypes = buf.includes(Buffer.from("[Content_Types].xml", "ascii"));
      const hasKindDir = buf.includes(Buffer.from(marker, "ascii"));
      if (!hasContentTypes && !hasKindDir) {
        return { ok: false, mime: "", reason: `ZIP container does not appear to be a valid ${normalizedExt.toUpperCase()} document.` };
      }
      return { ok: true, mime: expectedMime };
    }
    case ".mp4":
    case ".mov": {
      if (buf.length < 12 || buf.subarray(4, 8).toString("ascii") !== "ftyp") {
        return { ok: false, mime: "", reason: "Invalid MP4/MOV container signature." };
      }
      return { ok: true, mime: expectedMime };
    }
    case ".webm":
    case ".mkv": {
      if (!hasPrefix(buf, [0x1a, 0x45, 0xdf, 0xa3])) {
        return { ok: false, mime: "", reason: "Invalid WebM/MKV EBML signature." };
      }
      return { ok: true, mime: expectedMime };
    }
    case ".txt":
    case ".md": {
      if (buf.includes(0x00)) {
        return { ok: false, mime: "", reason: "Binary content is not allowed in text/markdown files." };
      }
      return { ok: true, mime: expectedMime };
    }
    default:
      return { ok: false, mime: "", reason: "Unsupported file format." };
  }
}

export function sanitizeDownloadFilename(name: string): string {
  const cleaned = name
    .replace(/[\r\n"\\/;]/g, "_")
    .replace(/[^a-zA-Z0-9._ -]/g, "_")
    .trim();
  return cleaned.slice(0, 120) || "document";
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "0.0.0.0" ||
    lower === "::1" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal")
  ) {
    return true;
  }

  const ipVersion = net.isIP(lower);
  if (ipVersion === 4) {
    const parts = lower.split(".").map(Number);
    if (parts[0] === 10 || parts[0] === 127 || parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
  }
  if (ipVersion === 6) {
    if (lower === "::1" || lower.startsWith("fe80:") || lower.startsWith("fc") || lower.startsWith("fd")) {
      return true;
    }
  }
  return false;
}

export function isSafeExternalVideoUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    if (!parsed.hostname || isPrivateOrLoopbackHost(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}
