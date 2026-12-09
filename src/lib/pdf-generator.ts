/**
 * Generates a valid, standards-compliant single/multi-page PDF buffer
 * without requiring heavy native binary dependencies.
 */
function escapePdfText(input: string): string {
  return input
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text: string, maxChars = 78): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > maxChars) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = (current + " " + word).trim();
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function createSimplePdfBuffer(params: {
  title: string;
  subtitle?: string;
  sections: { heading: string; body: string[] }[];
  footer?: string;
}): Buffer {
  const lines: { text: string; size: number; bold?: boolean }[] = [];

  lines.push({ text: params.title, size: 18, bold: true });
  if (params.subtitle) {
    lines.push({ text: params.subtitle, size: 11 });
  }
  lines.push({ text: " ", size: 10 });

  for (const section of params.sections) {
    lines.push({ text: section.heading, size: 13, bold: true });
    for (const para of section.body) {
      for (const wrapped of wrapText(para, 82)) {
        lines.push({ text: wrapped, size: 10 });
      }
    }
    lines.push({ text: " ", size: 8 });
  }

  if (params.footer) {
    lines.push({ text: "--------------------------------------------------------------------------------", size: 9 });
    lines.push({ text: params.footer, size: 9 });
  }

  // Paginate lines (approx 44 lines per page)
  const pages: typeof lines[] = [];
  for (let i = 0; i < lines.length; i += 44) {
    pages.push(lines.slice(i, i + 44));
  }
  if (pages.length === 0) pages.push([{ text: params.title, size: 16, bold: true }]);

  const objects: string[] = [];
  // 1: Catalog, 2: Pages, 3: Font Regular, 4: Font Bold
  const fontRegularObj = 3;
  const fontBoldObj = 4;

  const pageObjNums: number[] = [];
  let nextObjNum = 5;

  const pageStreams: { pageObj: number; contentObj: number; stream: string }[] = [];

  for (const pageLines of pages) {
    const pageObj = nextObjNum++;
    const contentObj = nextObjNum++;
    pageObjNums.push(pageObj);

    let y = 760;
    const ops: string[] = ["BT"];
    for (const line of pageLines) {
      const font = line.bold ? "/F2" : "/F1";
      ops.push(`${font} ${line.size} Tf`);
      ops.push(`1 0 0 1 48 ${y} Tm`);
      ops.push(`(${escapePdfText(line.text)}) Tj`);
      y -= line.size + 5;
    }
    ops.push("ET");
    const stream = ops.join("\n");
    pageStreams.push({ pageObj, contentObj, stream });
  }

  objects[1] = `1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`;
  objects[2] = `2 0 obj\n<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(" ")}] /Count ${pageObjNums.length} >>\nendobj\n`;
  objects[fontRegularObj] = `3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`;
  objects[fontBoldObj] = `4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n`;

  for (const ps of pageStreams) {
    objects[ps.pageObj] = `${ps.pageObj} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${ps.contentObj} 0 R >>\nendobj\n`;
    const byteLen = Buffer.byteLength(ps.stream, "utf8");
    objects[ps.contentObj] = `${ps.contentObj} 0 obj\n<< /Length ${byteLen} >>\nstream\n${ps.stream}\nendstream\nendobj\n`;
  }

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (let i = 1; i < objects.length; i++) {
    offsets[i] = Buffer.byteLength(pdf, "utf8");
    pdf += objects[i];
  }

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return Buffer.from(pdf, "utf8");
}
