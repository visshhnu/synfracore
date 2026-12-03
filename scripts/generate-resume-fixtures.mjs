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
import { Document, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from "docx";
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

// ───────────────────────── table-resume.docx — table-based layout (IP-7 Part F2 bug fix) ─────────────────────────
// Replicates the real-world bug report's structure, built entirely
// fictional: tables for the header/skills/education blocks, a 2-column
// header row (title cell + date cell on the same row), emoji icons,
// checkmark (✓) bullets typed as plain characters rather than native Word
// list numbering, and Currently Upskilling / Certifications / Languages /
// Declaration sections placed after Experience. This exists so the bug
// (bullets and titles duplicated, dates garbled, sections swallowed into
// the previous job, skill categories flattened) can be reproduced against
// a committed fixture instead of the real resume that triggered it, which
// must never be committed to this repo.
function cell(text, widthPct) {
  return new TableCell({
    width: { size: widthPct, type: WidthType.PERCENTAGE },
    children: [new Paragraph({ text })],
  });
}

function oneColumnTableRow(text) {
  return new TableRow({ children: [new TableCell({ children: [new Paragraph({ text })] })] });
}

async function writeTableResumeDocx() {
  const headerTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          cell("👤 Fictional MIS Candidate", 60),
          cell("📍 Pune, India", 40),
        ],
      }),
      new TableRow({
        children: [
          cell("Senior MIS Executive", 60),
          cell("📧 fictional.mis@example.com", 40),
        ],
      }),
    ],
  });

  const skillsTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      oneColumnTableRow("Technical: Excel, SQL, Power BI"),
      oneColumnTableRow("Soft Skills: Communication, Leadership, Teamwork"),
      oneColumnTableRow("Tools: Power Query, Tableau"),
      // A 2-cell row whose second cell packs several "✓ item" chunks
      // together (round-2 fix item 2) — once row-joined with " — ", this
      // becomes "Workflow — ✓ Excel — ✓ SQL — ✓ Power BI", which must
      // split into 3 separate skill entries ("Excel", "SQL", "Power BI")
      // with every ✓ removed, plus "Workflow" as its own entry — never
      // one blob.
      new TableRow({ children: [cell("Workflow", 30), cell("✓ Excel — ✓ SQL — ✓ Power BI", 70)] }),
      // Round-3 review fix (a): a dash-labelled line whose trailing list
      // is itself comma-separated ("Excel — PSU reports monthly, daily,
      // quarterly, half-yearly and FY") must stay inside the Excel line
      // — "daily"/"quarterly" must never end up as their own skill or
      // inside Core Skills.
      oneColumnTableRow("Excel — PSU reports monthly, daily, quarterly, half-yearly and FY"),
      // Round-4 fix 2: a bare comma list where every token's OWN hyphen
      // must survive exactly — none of these has a label/separator at
      // all (no colon, no em-dash), so "INDEX-MATCH" and "end-to-end"
      // must come out completely untouched, never split on their
      // internal plain hyphen.
      oneColumnTableRow("INDEX-MATCH, VLOOKUP, end-to-end testing"),
    ],
  });

  // Round-3 review fix (b) + round-4 fix 1: each language in its own
  // table cell, next to a globe icon in its own cell, in the SAME row as
  // contact fields in their own cells ("📧 email | 📱 phone | 📍 City |
  // 🌐 Telugu | Hindi | English," all one table row — the exact shape
  // found on the real resume this was reported from). Only the
  // known-language cells may land in Languages, exactly [Telugu, Hindi,
  // English] — email/phone/location must stay out of it entirely and
  // flow into the normal contact fields instead.
  const languagesTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [cell("📧 email", 20), cell("📱 phone", 20), cell("📍 City", 20), cell("🌐 Telugu", 13), cell("Hindi", 13), cell("English", 14)],
      }),
    ],
  });

  const educationTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    // Round-3 review fix (c): the grade ("67%") must land in `details`,
    // never mistaken for the institution when popped off the end of the
    // comma list, so it renders on the SAME line as the degree.
    rows: [oneColumnTableRow("BBA, Krishna University, Andhra Pradesh, 67%, 2021")],
  });

  const jobHeaderRow1 = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({ children: [cell("Senior MIS Executive", 70), cell("Nov 2023 – Present", 30)] })],
  });
  const jobHeaderRow2 = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({ children: [cell("MIS Executive", 70), cell("Apr 2021 – Sep 2023", 30)] })],
  });

  const doc = new Document({
    sections: [
      {
        children: [
          headerTable,
          languagesTable,
          new Paragraph({ text: "" }),
          new Paragraph({ children: [new TextRun({ text: "Core Competencies", bold: true })] }),
          skillsTable,
          new Paragraph({ text: "" }),
          new Paragraph({ children: [new TextRun({ text: "Experience", bold: true })] }),
          jobHeaderRow1,
          // Round-2 fix item 1: arrows inside a bullet must become ", ",
          // never get stripped as if they were decorative emoji.
          new Paragraph({ text: "✓ Streamlined the process: export → cleaning → delivery" }),
          new Paragraph({ text: "✓ Reconciled vendor data monthly across two systems" }),
          new Paragraph({ text: "" }),
          jobHeaderRow2,
          new Paragraph({ text: "✓ Maintained Excel-based MIS dashboards for the sales team" }),
          new Paragraph({ text: "✓ Supported month-end closing with reconciliation reports" }),
          new Paragraph({ text: "" }),
          new Paragraph({ children: [new TextRun({ text: "Currently Upskilling", bold: true })] }),
          new Paragraph({ text: "✓ Advanced Excel certification in progress" }),
          // Round-2 fix item 4: a heading with a trailing qualifier after
          // "—" must still match Certifications, with the qualifier kept
          // as that section's first line rather than discarded.
          new Paragraph({ children: [new TextRun({ text: "Certifications — Planned / In Progress", bold: true })] }),
          new Paragraph({ text: "✓ Tally Prime Certified" }),
          new Paragraph({ children: [new TextRun({ text: "Education", bold: true })] }),
          educationTable,
          // Round-2 fix item 5: a declaration SENTENCE with no
          // "Declaration" heading of its own, leaked into the section
          // right after Education — must still be recognized and
          // dropped, not squashed into the education entry's details.
          new Paragraph({ text: "I hereby declare that all academic details mentioned above are accurate." }),
          new Paragraph({ children: [new TextRun({ text: "Declaration", bold: true })] }),
          new Paragraph({ text: "I hereby declare that the information provided above is true to the best of my knowledge." }),
        ],
      },
    ],
  });
  const buffer = await Packer.toBuffer(doc);
  writeFileSync(join(OUT_DIR, "table-resume.docx"), buffer);
  console.log("Wrote scripts/fixtures/resume-builder/table-resume.docx");
}

await writeSampleDocx();
await writeTableResumeDocx();
await writeSamplePdf();
await writeScannedPdf();
