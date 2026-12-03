// DOCX export for the Standard Resume Builder (IP-7 Part F). This module
// imports the `docx` package at its top — that's fine here because this
// file itself is only ever reached via a dynamic import("@/lib/resume-
// builder/exportDocx") inside a click handler in ResumeBuilderClient.tsx,
// never a static import from the page or the client component's own
// top-level imports. That keeps the ~fairly large docx library out of the
// resume builder page's first-load JS entirely, matching this feature's
// "no network calls, nothing extra at page load" bar — the same lazy-
// import discipline JdMatchClient.tsx already uses for the interview-bank
// and jdMatch modules.
//
// Generation is fully local: `docx`'s Packer builds the .docx file bytes
// in-browser from the Document tree below, no server round-trip.

import { AlignmentType, Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";
import type { ResumeData } from "./types";

function heading(text: string): Paragraph {
  return new Paragraph({ text: text.toUpperCase(), heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 80 } });
}

function bodyLine(text: string): Paragraph {
  return new Paragraph({ children: [new TextRun(text)], spacing: { after: 60 } });
}

// Bold is reserved for the name/title header, section headings, and a
// job/project entry's own title line (`head` below) — never a bullet.
// `bulletLine` below must never set `bold`; if every bullet in an export
// turns up bold, that's a sign upstream parsing created a bogus "entry"
// out of what should have been a bullet (see parsePaste.ts's file header
// for the exact bug this was), not a bug in this export function itself.
function bulletLine(text: string): Paragraph {
  return new Paragraph({ text, bullet: { level: 0 }, spacing: { after: 40 } });
}

export async function buildResumeDocxBlob(data: ResumeData): Promise<Blob> {
  const children: Paragraph[] = [];

  const headerName = [data.fullName, data.title].filter(Boolean).join(" — ");
  if (headerName) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: headerName, bold: true, size: 32 })],
        spacing: { after: 80 },
      })
    );
  }
  const contact = [data.phone, data.email, data.linkedin, data.github, data.location].filter(Boolean).join("  |  ");
  if (contact) {
    children.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: contact, size: 20 })], spacing: { after: 200 } }));
  }

  if (data.summary) {
    children.push(heading("Summary"));
    children.push(bodyLine(data.summary));
  }

  // One bulletLine() per item — never one bodyLine() with the whole list
  // comma-joined — for Skills, Certifications, and the other-sections
  // list below, same reasoning as exportText.ts's listSection(): a
  // categorized "Label: items" line is itself one item, not a sentence.
  if (data.skills.length) {
    children.push(heading("Skills"));
    for (const s of data.skills) children.push(bulletLine(s));
  }

  if (data.experience.length) {
    children.push(heading("Experience"));
    for (const e of data.experience) {
      const head = [e.role, e.company, e.duration].filter(Boolean).join(" — ");
      if (head) children.push(new Paragraph({ children: [new TextRun({ text: head, bold: true })], spacing: { after: 40 } }));
      for (const b of e.bullets) children.push(bulletLine(b));
    }
  }

  if (data.projects.length) {
    children.push(heading("Projects"));
    for (const p of data.projects) {
      const head = [p.name, p.stack].filter(Boolean).join(" — ");
      if (head) children.push(new Paragraph({ children: [new TextRun({ text: head, bold: true })], spacing: { after: 40 } }));
      for (const b of p.bullets) children.push(bulletLine(b));
    }
  }

  if (data.education.length) {
    children.push(heading("Education"));
    for (const e of data.education) {
      const line = [e.degree, e.institution, e.year].filter(Boolean).join(" — ");
      if (line) children.push(bodyLine(line));
      if (e.details) children.push(bodyLine(e.details));
    }
  }

  if (data.certifications.length) {
    children.push(heading("Certifications"));
    for (const c of data.certifications) children.push(bulletLine(c));
  }

  for (const other of data.otherSections) {
    if (other.items.length === 0) continue;
    children.push(heading(other.heading));
    for (const item of other.items) children.push(bulletLine(item));
  }

  const doc = new Document({ sections: [{ children }] });
  return Packer.toBlob(doc);
}
