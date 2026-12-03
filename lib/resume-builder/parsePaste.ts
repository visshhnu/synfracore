// Rule-based resume paste import (IP-7 Part F). Deliberately regex/heuristic
// only — no AI call, no network request — so scripts/test-resume-parse.mjs
// can assert exact, deterministic output against fixed sample pastes, and
// so the feature keeps working if AI_ASSISTANT_ENABLED is ever "false" (see
// CLAUDE.md's env var list) or the user is fully offline.
//
// Strategy: split the pasted text into lines, classify each non-blank line
// as either a section header (one of a known set of header synonyms) or
// content, and buffer content lines under whichever header was last seen.
// A content line seen before any header — most commonly the contact block
// at the very top — is parsed for email/phone/LinkedIn/GitHub directly.
// Anything left over (a line under no recognized header, or inside a
// header whose content doesn't match that section's expected shape) goes
// into `unsorted` rather than being silently dropped or guessed into the
// wrong section — the one deliberate design choice this whole parser is
// built around, named directly in the task spec's "Unsorted box".

import type { ResumeData, ResumeEducation, ResumeExperience, ResumeProject } from "./types";
import { emptyResumeData } from "./types";

type SectionId = "summary" | "skills" | "experience" | "education" | "projects" | "certifications";

const SECTION_HEADERS: Record<SectionId, RegExp> = {
  summary: /^(professional\s+)?(summary|objective|profile)\s*:?$/i,
  skills: /^(technical\s+)?skills\s*:?$/i,
  experience: /^(work\s+experience|experience|employment(\s+history)?|professional\s+experience)\s*:?$/i,
  education: /^education(al\s+background)?\s*:?$/i,
  projects: /^(projects|academic\s+projects)\s*:?$/i,
  certifications: /^(certifications?|licenses?(\s*&?\s*certifications?)?)\s*:?$/i,
};

const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
const PHONE_RE = /(\+?\d[\d\s().-]{8,}\d)/;
const LINKEDIN_RE = /(linkedin\.com\/\S+)/i;
const GITHUB_RE = /(github\.com\/\S+)/i;
const BULLET_PREFIX_RE = /^[-*•●▪➤>]\s*/;

function detectHeader(line: string): SectionId | null {
  const trimmed = line.trim();
  for (const [id, re] of Object.entries(SECTION_HEADERS) as [SectionId, RegExp][]) {
    if (re.test(trimmed)) return id;
  }
  return null;
}

function stripBullet(line: string): string {
  return line.trim().replace(BULLET_PREFIX_RE, "").trim();
}

// A "degree line" names a common degree abbreviation/word — used to split
// the education section's buffered lines into one entry per degree rather
// than lumping every line into one ResumeEducation.
const DEGREE_RE = /\b(b\.?tech|b\.?sc|b\.?e\.?|b\.?com|b\.?a\.?|m\.?tech|m\.?sc|m\.?b\.?a|m\.?a\.?|ph\.?d|diploma|bachelor|master|associate)\b/i;

function splitEducation(lines: string[]): ResumeEducation[] {
  const entries: ResumeEducation[] = [];
  let current: ResumeEducation | null = null;
  let idx = 0;
  for (const raw of lines) {
    const line = stripBullet(raw);
    if (!line) continue;
    if (DEGREE_RE.test(line) || !current) {
      current = { id: `edu-${idx++}`, degree: line, institution: "", year: "", details: "" };
      entries.push(current);
    } else if (!current.institution) {
      current.institution = line;
    } else if (!current.year && /\b(19|20)\d{2}\b/.test(line)) {
      current.year = line;
    } else {
      current.details = current.details ? `${current.details} ${line}` : line;
    }
  }
  return entries;
}

// A "role line" is a content line that isn't a bullet (no leading bullet
// marker) — experience/project entries open with a non-bulleted
// company/role or project-name line, followed by bulleted detail lines.
function splitBlocks<T>(
  lines: string[],
  makeEntry: (headerLine: string, id: string) => T,
  addBullet: (entry: T, bullet: string) => void
): T[] {
  const entries: T[] = [];
  let current: T | null = null;
  let idx = 0;
  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const isBullet = BULLET_PREFIX_RE.test(trimmed);
    if (!isBullet) {
      current = makeEntry(trimmed, `blk-${idx++}`);
      entries.push(current);
    } else if (current) {
      addBullet(current, stripBullet(trimmed));
    } else {
      // A bulleted line before any header line in this section — still a
      // real bullet, just with no named entry yet. Starts an entry with an
      // empty header rather than dropping the content.
      current = makeEntry("", `blk-${idx++}`);
      entries.push(current);
      addBullet(current, stripBullet(trimmed));
    }
  }
  return entries;
}

function splitExperience(lines: string[]): ResumeExperience[] {
  return splitBlocks<ResumeExperience>(
    lines,
    (headerLine, id) => {
      // Common pasted shape: "Role, Company — Duration" or "Company | Role | Duration".
      const parts = headerLine.split(/\s*[|–—]\s*/).map((p) => p.trim()).filter(Boolean);
      const duration = parts.find((p) => /\d{4}/.test(p)) ?? "";
      const rest = parts.filter((p) => p !== duration);
      return { id, company: rest[1] ?? rest[0] ?? "", role: rest[0] ?? "", duration, bullets: [] };
    },
    (entry, bullet) => entry.bullets.push(bullet)
  );
}

function splitProjects(lines: string[]): ResumeProject[] {
  return splitBlocks<ResumeProject>(
    lines,
    (headerLine, id) => {
      const parts = headerLine.split(/\s*[|–—]\s*/).map((p) => p.trim()).filter(Boolean);
      return { id, name: parts[0] ?? "", stack: parts[1] ?? "", bullets: [] };
    },
    (entry, bullet) => entry.bullets.push(bullet)
  );
}

export interface ParseResult {
  data: ResumeData;
  // How many lines landed under each recognized header, for a short
  // "we found X, Y, Z" summary the UI shows right after import.
  sectionCounts: Record<SectionId, number>;
}

export function parsePaste(raw: string): ParseResult {
  const data = emptyResumeData();
  const lines = raw.replace(/\r\n/g, "\n").split("\n");

  const buffers: Record<SectionId, string[]> = {
    summary: [], skills: [], experience: [], education: [], projects: [], certifications: [],
  };
  let activeSection: SectionId | null = null;
  let contactLinesSeen = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const header = detectHeader(trimmed);
    if (header) {
      activeSection = header;
      continue;
    }

    if (!activeSection) {
      // Before any header: try contact-info extraction first (name, email,
      // phone, links commonly sit at the very top with no header of their
      // own), and only fall through to `unsorted` if nothing matches.
      const email = trimmed.match(EMAIL_RE)?.[0];
      const phone = trimmed.match(PHONE_RE)?.[0];
      const linkedin = trimmed.match(LINKEDIN_RE)?.[0];
      const github = trimmed.match(GITHUB_RE)?.[0];
      if (email) data.email = email;
      if (phone) data.phone = phone.trim();
      if (linkedin) data.linkedin = linkedin;
      if (github) data.github = github;
      if (email || phone || linkedin || github) {
        contactLinesSeen = true;
        continue;
      }
      if (!contactLinesSeen && !data.fullName && /^[A-Z][a-zA-Z.'-]*(\s+[A-Z][a-zA-Z.'-]*){0,3}$/.test(trimmed)) {
        // The very first plausible "name-shaped" line before any contact
        // info or header is treated as the candidate's name — a narrow,
        // deliberately conservative heuristic (1-4 words, every word
        // starting with a capital letter) so it doesn't misfire on an
        // actual sentence, which almost always has a lowercase-starting
        // word somewhere ("Random note that belongs nowhere" fails this
        // check on "note"/"that"/"belongs"/"nowhere").
        data.fullName = trimmed;
        contactLinesSeen = true;
        continue;
      }
      data.unsorted.push(trimmed);
      continue;
    }

    buffers[activeSection].push(trimmed);
  }

  data.summary = buffers.summary.join(" ").trim();
  data.skills = buffers.skills
    .flatMap((l) => stripBullet(l).split(/[,|]/))
    .map((s) => s.trim())
    .filter(Boolean);
  data.certifications = buffers.certifications.map(stripBullet).filter(Boolean);
  data.experience = splitExperience(buffers.experience);
  data.education = splitEducation(buffers.education);
  data.projects = splitProjects(buffers.projects);

  const sectionCounts: Record<SectionId, number> = {
    summary: buffers.summary.length,
    skills: data.skills.length,
    experience: data.experience.length,
    education: data.education.length,
    projects: data.projects.length,
    certifications: data.certifications.length,
  };

  return { data, sectionCounts };
}
