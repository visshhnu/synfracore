// DOCX export for the Standard Resume Builder, reproducing exactly the
// same layout rules as components/resume-builder/ResumeTemplate.tsx
// (resume builder round 3): Calibri/Arial, 11pt body, 16pt bold name,
// black caps section headings with a thin bottom rule, a job/project
// title bold on the left with its dates right-aligned via a real right
// tab stop, company/location italic on the next line, small round
// bullets, A4 page with ~0.7in margins, and section order driven by
// lib/resume-builder/templateConfig.ts so "Experienced" and "Fresher"
// differ only in order, never in style.
//
// This module imports the `docx` package at its top — that's fine here
// because this file itself is only ever reached via a dynamic
// import("@/lib/resume-builder/exportDocx") inside a click handler in
// ResumeBuilderClient.tsx, never a static import from the page or the
// client component's own top-level imports. That keeps the ~fairly large
// docx library out of the resume builder page's first-load JS entirely,
// matching this feature's "no network calls, nothing extra at page load"
// bar — the same lazy-import discipline JdMatchClient.tsx already uses
// for the interview-bank and jdMatch modules.
//
// Generation is fully local: `docx`'s Packer builds the .docx file bytes
// in-browser from the Document tree below, no server round-trip.

import {
  AlignmentType,
  BorderStyle,
  convertInchesToTwip,
  Document,
  Packer,
  Paragraph,
  TabStopType,
  TextRun,
} from "docx";
import type { ResumeData, ResumeEducation, ResumeExperience, ResumeProject, TemplateId } from "./types";
import { SECTION_ORDER, type SectionKey } from "./templateConfig";
import { groupSkills, formatSkillGroupLines } from "./skillsGrouping";

const FONT = "Calibri";
const BODY_SIZE = 22; // half-points — 11pt
const CONTACT_SIZE = 21; // 10.5pt
const NAME_SIZE = 32; // 16pt

const PAGE_MARGIN_IN = 0.7;
const PAGE_WIDTH_IN = 8.27; // A4
const PAGE_HEIGHT_IN = 11.69;
const TAB_RIGHT_TWIP = convertInchesToTwip(PAGE_WIDTH_IN - 2 * PAGE_MARGIN_IN);

function heading(text: string): Paragraph {
  // Black caps heading with a thin bottom rule — the DOCX equivalent of
  // ResumeTemplate.tsx's SectionHeading border-bottom.
  return new Paragraph({
    children: [new TextRun({ text: text.toUpperCase(), bold: true, font: FONT, size: BODY_SIZE })],
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "000000", space: 2 } },
    spacing: { before: 200, after: 80 },
  });
}

function bodyLine(text: string): Paragraph {
  return new Paragraph({ children: [new TextRun({ text, font: FONT, size: BODY_SIZE })], spacing: { after: 40 } });
}

// Bold is reserved for the name/title header, section headings, and a
// job/project entry's own title line — never a bullet. `bulletLine`
// below must never set `bold`; if every bullet in an export turns up
// bold, that's a sign upstream parsing created a bogus "entry" out of
// what should have been a bullet (see parsePaste.ts's file header for
// the exact bug this was), not a bug in this export function itself.
// Uses docx's built-in bullet numbering, which renders as a small,
// filled round bullet by default — no custom numbering definition needed
// to get that look.
function bulletLine(text: string): Paragraph {
  return new Paragraph({ children: [new TextRun({ text, font: FONT, size: BODY_SIZE })], bullet: { level: 0 }, spacing: { after: 30 } });
}

// Title bold on the left, dates right-aligned via a real right tab stop
// at the page's usable width — not two separate paragraphs, and not
// plain spaces, so the dates actually line up regardless of title
// length, the same way a real resume's tab-stopped header line does.
function jobHeaderLine(title: string, dates: string): Paragraph {
  const children = [new TextRun({ text: title, bold: true, font: FONT, size: BODY_SIZE })];
  if (dates) children.push(new TextRun({ text: `\t${dates}`, font: FONT, size: BODY_SIZE }));
  return new Paragraph({
    children,
    tabStops: [{ type: TabStopType.RIGHT, position: TAB_RIGHT_TWIP }],
    spacing: { before: 100, after: 0 },
  });
}

function sublineItalic(text: string): Paragraph {
  return new Paragraph({ children: [new TextRun({ text, italics: true, font: FONT, size: BODY_SIZE })], spacing: { after: 40 } });
}

// Same right tab stop as jobHeaderLine, but neither side bold — used for
// an education entry, where the degree/institution/grade all stay on one
// plain line with only the year right-aligned (round-3 review fix (c)).
function plainTabLine(left: string, right: string): Paragraph {
  const children = [new TextRun({ text: left, font: FONT, size: BODY_SIZE })];
  if (right) children.push(new TextRun({ text: `\t${right}`, font: FONT, size: BODY_SIZE }));
  return new Paragraph({
    children,
    tabStops: [{ type: TabStopType.RIGHT, position: TAB_RIGHT_TWIP }],
    spacing: { before: 100, after: 0 },
  });
}

function experienceEntry(e: ResumeExperience): Paragraph[] {
  const out = [jobHeaderLine(e.role, e.duration)];
  if (e.company) out.push(sublineItalic(e.company));
  out.push(...e.bullets.map(bulletLine));
  return out;
}

function projectEntry(p: ResumeProject): Paragraph[] {
  const out = [jobHeaderLine(p.name, "")];
  if (p.stack) out.push(sublineItalic(p.stack));
  out.push(...p.bullets.map(bulletLine));
  return out;
}

function educationEntry(e: ResumeEducation): Paragraph[] {
  const left = [e.degree, e.institution].filter(Boolean).join(", ") + (e.details ? ` | ${e.details}` : "");
  return [plainTabLine(left, e.year)];
}

function renderSection(key: SectionKey, data: ResumeData): Paragraph[] {
  const languages = data.otherSections.find((s) => s.heading.toLowerCase() === "languages");

  switch (key) {
    case "summary":
      return data.summary ? [heading("Summary"), bodyLine(data.summary)] : [];
    case "skills":
      return data.skills.length > 0
        ? [heading("Skills"), ...formatSkillGroupLines(groupSkills(data.skills)).map(bodyLine)]
        : [];
    case "experience":
      return data.experience.length > 0 ? [heading("Experience"), ...data.experience.flatMap(experienceEntry)] : [];
    case "projects":
      return data.projects.length > 0 ? [heading("Projects"), ...data.projects.flatMap(projectEntry)] : [];
    case "projectsAndInternships":
      return data.projects.length + data.experience.length > 0
        ? [heading("Projects/Internships"), ...data.experience.flatMap(experienceEntry), ...data.projects.flatMap(projectEntry)]
        : [];
    case "certifications":
      return data.certifications.length > 0 ? [heading("Certifications"), ...data.certifications.map(bulletLine)] : [];
    case "education":
      return data.education.length > 0 ? [heading("Education"), ...data.education.flatMap(educationEntry)] : [];
    case "languages":
      return languages && languages.items.length > 0 ? [heading("Languages"), bodyLine(languages.items.join(", "))] : [];
    default:
      return [];
  }
}

export async function buildResumeDocxBlob(data: ResumeData, template: TemplateId): Promise<Blob> {
  const children: Paragraph[] = [];

  if (data.fullName) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.LEFT,
        children: [new TextRun({ text: data.fullName, bold: true, font: FONT, size: NAME_SIZE })],
        spacing: { after: 40 },
      })
    );
  }
  if (data.title) {
    children.push(new Paragraph({ children: [new TextRun({ text: data.title, font: FONT, size: BODY_SIZE })], spacing: { after: 40 } }));
  }
  const contact = [data.phone, data.email, data.location, data.linkedin, data.github].filter(Boolean).join("  |  ");
  if (contact) {
    children.push(new Paragraph({ children: [new TextRun({ text: contact, font: FONT, size: CONTACT_SIZE })], spacing: { after: 160 } }));
  }

  for (const key of SECTION_ORDER[template]) children.push(...renderSection(key, data));

  // Headings this parser recognized but that have no fixed slot in
  // either template's order (e.g. "Currently Upskilling") still render,
  // after the ordered sections, so nothing is silently dropped from the
  // export.
  for (const other of data.otherSections) {
    if (other.heading.toLowerCase() === "languages" || other.items.length === 0) continue;
    children.push(heading(other.heading), ...other.items.map(bulletLine));
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: convertInchesToTwip(PAGE_WIDTH_IN), height: convertInchesToTwip(PAGE_HEIGHT_IN) },
            margin: {
              top: convertInchesToTwip(PAGE_MARGIN_IN),
              bottom: convertInchesToTwip(PAGE_MARGIN_IN),
              left: convertInchesToTwip(PAGE_MARGIN_IN),
              right: convertInchesToTwip(PAGE_MARGIN_IN),
            },
          },
        },
        children,
      },
    ],
    styles: { default: { document: { run: { font: FONT, size: BODY_SIZE } } } },
  });
  return Packer.toBlob(doc);
}
