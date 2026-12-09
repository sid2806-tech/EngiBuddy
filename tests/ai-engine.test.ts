import { describe, it } from "node:test";
import assert from "node:assert/strict";
import zlib from "node:zlib";
import {
  extractTextFromUploadedDocument,
  generateLocalAiReply,
} from "@/lib/engibuddy-ai";

describe("EngiBuddy Local Zero-API AI Engine", () => {
  it("answers across FE and all 7 SPPU branches without external APIs", () => {
    const cases: Array<{
      query: string;
      mode: string;
      branch: string;
      year: string;
      expectRegex: RegExp;
    }> = [
      {
        query: "Explain He-Ne laser and optical fiber numerical aperture",
        mode: "explain",
        branch: "FE",
        year: "FE",
        expectRegex: /Numerical Aperture|Total Internal Reflection/i,
      },
      {
        query: "Explain Theory of Computation Turing Machine vs PDA",
        mode: "exam",
        branch: "Computer",
        year: "TE",
        expectRegex: /Chomsky Hierarchy|Turing Machine/i,
      },
      {
        query: "Compare TCP vs UDP with 3-way handshake",
        mode: "diagram",
        branch: "IT",
        year: "TE",
        expectRegex: /SYN-ACK|3-Way Handshake/i,
      },
      {
        query: "Explain A* search and bias variance tradeoff in Machine Learning",
        mode: "notes",
        branch: "AIDS",
        year: "BE",
        expectRegex: /Admissible|Bias-Variance/i,
      },
      {
        query: "Radix-2 FFT twiddle factor and sampling theorem",
        mode: "explain",
        branch: "ENTC",
        year: "TE",
        expectRegex: /N log₂N|Nyquist/i,
      },
      {
        query: "302042 critical radius of insulation and LMTD counter flow",
        mode: "explain",
        branch: "Mechanical",
        year: "TE",
        expectRegex: /k \/ h|Counter-flow/i,
      },
      {
        query: "Explain Terzaghi bearing capacity and soil phase diagram",
        mode: "notes",
        branch: "Civil",
        year: "TE",
        expectRegex: /Terzaghi|S\s*[·.]\s*e\s*=\s*w\s*[·.]\s*G/i,
      },
      {
        query: "Buck vs Boost converter output voltage equation",
        mode: "mcq",
        branch: "Electrical",
        year: "TE",
        expectRegex: /V_in \/ \(1 - D\)|48 V/i,
      },
    ];

    for (const c of cases) {
      const res = generateLocalAiReply({
        message: c.query,
        mode: c.mode,
        studentBranch: c.branch,
        studentYear: c.year,
      });
      assert.match(
        res.reply,
        c.expectRegex,
        `Failed branch check for ${c.branch}: ${c.query}`
      );
      assert.ok(res.trainedSubjectsCount >= 600);
    }
  });

  it("carries topic context across conversation follow-ups and builds branch-aware timetables", () => {
    const followUp = generateLocalAiReply({
      message: "Give MCQs on this",
      mode: "mcq",
      history: [
        { role: "user", content: "Explain DBMS Normalization BCNF and 3NF" },
        { role: "assistant", content: "BCNF requires every determinant to be a superkey." },
      ],
      studentBranch: "Computer",
      studentYear: "TE",
    });
    assert.match(followUp.reply, /BCNF|ACID|superkey/i);

    const tt = generateLocalAiReply({
      message: "Make a 7 day study plan for SE Mechanical",
      mode: "timetable",
      studentBranch: "Computer",
      studentYear: "BE",
    });
    assert.match(tt.reply, /SE Mechanical/i);
    assert.match(tt.reply, /Day 1.*Day 7/s);
  });

  it("resolves imported SPPU subject codes even without a dedicated concept card", () => {
    const res = generateLocalAiReply({
      message: "Give study guide for 417524D OPTIMIZATION ALGORITHMS",
      mode: "explain",
      studentBranch: "AIDS",
      studentYear: "BE",
    });
    assert.match(res.reply, /OPTIMIZATION ALGORITHMS/i);
    assert.match(res.reply, /417524D/);
  });

  it("decompresses FlateDecode PDF streams and summarizes uploaded documents", () => {
    const streamSource =
      "BT /F1 12 Tf 72 720 Td (Dijkstra algorithm computes shortest paths in weighted graphs with non-negative edges.) Tj ET";
    const compressed = zlib.deflateSync(Buffer.from(streamSource, "latin1"));
    const pdfBuf = Buffer.concat([
      Buffer.from("%PDF-1.4\n1 0 obj << /Length " + compressed.length + " /Filter /FlateDecode >>\nstream\n", "latin1"),
      compressed,
      Buffer.from("\nendstream\nendobj\n", "latin1"),
    ]);

    const extracted = extractTextFromUploadedDocument(pdfBuf, ".pdf");
    assert.match(extracted, /Dijkstra algorithm computes shortest paths/i);

    const summary = generateLocalAiReply({
      message: "Summarize this PDF",
      mode: "summarize",
      pdfText: extracted,
      studentBranch: "Computer",
      studentYear: "SE",
    });
    assert.match(summary.reply, /Dijkstra/i);
  });
});
