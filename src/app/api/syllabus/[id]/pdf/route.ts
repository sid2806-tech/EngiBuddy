import { NextResponse } from "next/server";
import { readDb } from "@/lib/store";
import { createSimplePdfBuffer } from "@/lib/pdf-generator";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = readDb();
  const subject = db.syllabus.find((s) => s.id === id);
  if (!subject) {
    return NextResponse.json({ error: "Syllabus subject not found" }, { status: 404 });
  }

  const pdfBuffer = createSimplePdfBuffer({
    title: `${subject.code} - ${subject.name}`,
    subtitle: `${subject.university} | ${subject.year} ${subject.branch} | Semester ${subject.semester} | Credits: ${subject.credits} | ${subject.pattern}`,
    sections: subject.units.map((u) => ({
      heading: `Unit ${u.unitNumber}: ${u.title} (${u.hours} Hrs)`,
      body: [
        `Topics: ${u.topics.join("; ")}`,
        `Important Topics: ${u.importantTopics.join(", ") || "See unit outline"}`,
        `PYQ Mapping: ${u.pyqYears.join(", ") || "N/A"}`,
      ],
    })),
    footer: "EngiBuddy — SPPU Engineering Study Companion",
  });

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${subject.code}-SPPU-Syllabus.pdf"`,
    },
  });
}
