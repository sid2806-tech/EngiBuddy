import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { readDb } from "@/lib/store";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = readDb();
  const cert = db.certificates.find((c) => c.id === id);

  if (!cert) {
    return NextResponse.json({ error: "Certificate ID not found" }, { status: 404 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const verifyUrl = `${appUrl}/certificates/${cert.id}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, { width: 160, margin: 1 });

  return NextResponse.json({
    certificate: cert,
    verifyUrl,
    qrDataUrl,
    disclaimer:
      "Verified Course Completion Certificate issued by EngiBuddy.",
  });
}
