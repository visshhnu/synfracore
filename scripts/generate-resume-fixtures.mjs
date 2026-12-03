// One-off generator for the Standard Resume Builder's upload-parser test
// fixtures (IP-7 Part F2) — run once, by hand, whenever a fixture needs to
// change; its output is committed to the repo under
// scripts/fixtures/resume-builder/, so scripts/test-resume-parse.mjs never
// needs to regenerate these at test time. `docx` (already a runtime
// dependency, used for the builder's own DOCX export) builds the .docx
// fixture; `pdfkit` is a devDependency used only here, never imported by
// any resume-builder app code.
//
// All fixture content is original and fictional — no real person, no real
// company.
//
// Run with: node scripts/generate-resume-fixtures.mjs

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Document, Packer, Paragraph, TextRun } from "docx";
import PDFDocument from "pdfkit";

const OUT_DIR = join(process.cwd(), "scripts/fixtures/resume-builder");
mkdirSync(OUT_DIR, { recursive: true });

// ───────────────────────── sample.docx — a clean, fully-headered resume ─────────────────────────
async function writeSampleDocx() {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({ children: [new TextRun({ text: "Fictional Candidate", bold: true, size: 32 })] }),
          new Paragraph({ text: "fictional.candidate@example.com | +91 9123456780" }),
          new Paragraph({ text: "" }),
          new Paragraph({ children: [new TextRun({ text: "Summary", bold: true })] }),
          new Paragraph({ text: "Sales Representative with 3 years of experience in lead generation and territory management." }),
          new Paragraph({ text: "" }),
          new Paragraph({ children: [new TextRun({ text: "Skills", bold: true })] }),
          new Paragraph({ text: "Lead Generation, Territory Management, Negotiation" }),
          new Paragraph({ text: "" }),
          new Paragraph({ children: [new TextRun({ text: "Experience", bold: true })] }),
          new Paragraph({ text: "Sales Representative | A regional distribution company | 2022 - Present" }),
          new Paragraph({ text: "- Generated 40+ qualified leads per month through cold calling" }),
          new Paragraph({ text: "- Managed a 12-account territory across two states" }),
          new Paragraph({ text: "" }),
          new Paragraph({ children: [new TextRun({ text: "Education", bold: true })] }),
          new Paragraph({ text: "B.Com, A regional commerce college, 2021" }),
        ],
      },
    ],
  });
  const buffer = await Packer.toBuffer(doc);
  writeFileSync(join(OUT_DIR, "sample.docx"), buffer);
  console.log("Wrote scripts/fixtures/resume-builder/sample.docx");
}

// ───────────────────────── sample.pdf — a real text layer, multi-line ─────────────────────────
function writeSamplePdf() {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => {
      writeFileSync(join(OUT_DIR, "sample.pdf"), Buffer.concat(chunks));
      console.log("Wrote scripts/fixtures/resume-builder/sample.pdf");
      resolve();
    });

    doc.fontSize(18).text("Fictional Nurse Candidate", { align: "left" });
    doc.fontSize(11).text("fictional.nurse@example.com | +91 9123456781");
    doc.moveDown();
    doc.fontSize(14).text("Summary");
    doc.fontSize(11).text("Registered Nurse experienced in patient care and medication administration on a busy medical-surgical unit.");
    doc.moveDown();
    doc.fontSize(14).text("Skills");
    doc.fontSize(11).text("Patient Care, Medication Administration, Care-Plan Documentation");
    doc.moveDown();
    doc.fontSize(14).text("Experience");
    doc.fontSize(11).text("Registered Nurse | A regional hospital | 2021 - Present");
    doc.fontSize(11).text("- Administered medication per physician orders for a 20-bed unit");
    doc.fontSize(11).text("- Maintained accurate charting and care-plan documentation");
    doc.moveDown();
    doc.fontSize(14).text("Education");
    doc.fontSize(11).text("B.Sc Nursing, A regional nursing college, 2020");

    doc.end();
  });
}

// ───────────────────────── scanned.pdf — a page with no real text layer ─────────────────────────
// Draws only vector shapes (no .text() calls at all), which is the actual
// signal uploadParse.ts's scanned-PDF detector checks for: pdf.js's
// getTextContent() returns zero real text items for a page like this, the
// same shape a scanned image-only PDF would produce.
function writeScannedPdf() {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => {
      writeFileSync(join(OUT_DIR, "scanned.pdf"), Buffer.concat(chunks));
      console.log("Wrote scripts/fixtures/resume-builder/scanned.pdf");
      resolve();
    });

    doc.rect(50, 50, 400, 600).stroke();
    doc.circle(250, 350, 100).fill("#cccccc");
    doc.end();
  });
}

await writeSampleDocx();
await writeSamplePdf();
await writeScannedPdf();
