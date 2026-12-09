"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Award, CheckCircle2, Printer, Share2 } from "lucide-react";
import { EngiBuddyLogo } from "@/components/Logo";
import type { Certificate } from "@/types";

export default function CertificateVerificationPage() {
  const params = useParams<{ id: string }>();
  const [cert, setCert] = useState<Certificate | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [verifyUrl, setVerifyUrl] = useState("");
  const [disclaimer, setDisclaimer] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!params?.id) return;
    fetch(`/api/certificates/${params.id}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Not found");
        setCert(d.certificate);
        setQrDataUrl(d.qrDataUrl);
        setVerifyUrl(d.verifyUrl);
        setDisclaimer(d.disclaimer);
      })
      .catch((err) => setError(err.message));
  }, [params?.id]);

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <h1 className="text-xl font-bold text-slate-900">Certificate Not Found</h1>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
        <Link
          href="/internship-hub"
          className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white"
        >
          Back to Internship Hub
        </Link>
      </div>
    );
  }

  if (!cert) {
    return <div className="p-10 text-center text-sm">Verifying certificate...</div>;
  }

  const linkedInUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
    cert.courseTitle
  )}&organizationName=EngiBuddy&certId=${encodeURIComponent(cert.id)}&certUrl=${encodeURIComponent(
    verifyUrl
  )}`;

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-8">
      <div className="mx-auto mb-4 flex max-w-4xl flex-wrap items-center justify-between gap-2 print:hidden">
        <Link href="/internship-hub" className="text-sm font-semibold text-blue-600">
          ← Back to Internship Hub
        </Link>
        <div className="flex gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white"
          >
            <Printer className="h-4 w-4" /> Download / Print PDF
          </button>
          <a
            href={linkedInUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A66C2] px-4 py-2 text-xs font-bold text-white"
          >
            <Share2 className="h-4 w-4" /> Add to LinkedIn
          </a>
        </div>
      </div>

      {/* Printable Certificate Frame */}
      <div className="mx-auto max-w-4xl rounded-3xl border-8 border-blue-700 bg-white p-8 shadow-xl sm:p-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <EngiBuddyLogo />
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" /> Verified Certificate
          </div>
        </div>

        <div className="py-10 text-center">
          <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
            <Award className="h-8 w-8" />
          </div>
          <p className="text-xs font-bold tracking-[0.2em] text-orange-500 uppercase">
            Course Completion Certificate
          </p>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            {cert.studentName}
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            has successfully completed all video lessons, practical projects, and the final
            assessment for
          </p>
          <h2 className="mt-3 text-xl font-extrabold text-blue-700 sm:text-2xl">
            {cert.courseTitle}
          </h2>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            Skill Level: {cert.courseLevel} • Completion Date:{" "}
            {new Date(cert.issuedAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
          <div className="text-xs text-slate-600">
            <p>
              <strong>Certificate ID:</strong> {cert.id}
            </p>
            <p className="mt-1 max-w-md text-[11px] text-slate-400">{disclaimer}</p>
          </div>
          {qrDataUrl && (
            <div className="text-center">
              <Image
                src={qrDataUrl}
                alt="Certificate Verification QR"
                width={96}
                height={96}
                unoptimized
                className="h-24 w-24"
              />
              <span className="text-[10px] text-slate-400">Scan to verify</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
