// Rule-based resume paste import (IP-7 Part F / F2 bug fix). Deliberately
// regex/heuristic only — no AI call, no network request — so
// scripts/test-resume-parse.mjs can assert exact, deterministic output
// against fixed sample pastes, and so the feature keeps working if
// AI_ASSISTANT_ENABLED is ever "false" (see CLAUDE.md's env var list) or
// the user is fully offline.
//
// Strategy: split the pasted text into lines, classify each non-blank line
// as either a section header (one of a known set of header synonyms) or
// content, and buffer content lines under whichever header was last seen.
// A content line seen before any header — most commonly the contact block
// at the very top — is parsed for email/phone/LinkedIn/GitHub/location/
// name/title directly. Anything left over (a line under no recognized
// header, or inside a header whose content doesn't match that section's
// expected shape) goes into `unsorted` rather than being silently dropped
// or guessed into the wrong section — the one deliberate design choice
// this whole parser is built around, named directly in the task spec's
// "Unsorted box".
//
// Table-based .docx bug fix (real-resume report, reproduced with the
// fictional scripts/fixtures/resume-builder/table-resume.docx fixture):
// a table-heavy resume's rows become separate raw-text lines once
// extracted (see uploadParse.ts's docxHtml.ts table walker), and this
// parser previously assumed every non-bulleted line it saw was a brand
// new "entry header" with its own role/company. For a 2-cell header row
// joined into one line ("Senior MIS Executive — Nov 2023 – Present")
// that's fine; for a bare date line that used to land on its own (before
// the table walker started joining cells), the OLD code split it on its
// internal dash and ended up with role === company === the same
// fragment, rendered later as "X — X" — the exact duplicate-title and
// duplicate-bullet bug reported. The date-range extraction and "never
// duplicate when there's only one segment" fixes below are what close
// that gap; the table walker in docxHtml.ts is what stops the date and
// title from landing on separate lines in the first place for a
// well-formed 2-cell row.

import type { ResumeData, ResumeEducation, ResumeExperience, ResumeOtherSection, ResumeProject } from "./types";
import { emptyResumeData } from "./types";

type SectionId = "summary" | "skills" | "experience" | "education" | "projects" | "certifications";

const SECTION_HEADERS: Record<SectionId, RegExp> = {
  summary: /^(professional\s+)?(summary|objective|profile)\s*:?$/i,
  // "Core Competencies" is a common synonym for a skills section on
  // table-based templates — merged into the same bucket as "Skills"
  // rather than needing its own field.
  skills: /^((technical\s+)?skills|core\s+competencies)\s*:?$/i,
  experience: /^(work\s+experience|experience|employment(\s+history)?|professional\s+experience)\s*:?$/i,
  education: /^education(al\s+background)?\s*:?$/i,
  projects: /^(projects|academic\s+projects)\s*:?$/i,
  certifications: /^(certifications?|licenses?(\s*&?\s*certifications?)?)\s*:?$/i,
};

// Headings that are real, worth keeping, but don't map to any existing
// ResumeData field — bucketed into `otherSections` by their own heading
// text instead of inventing a new field every time a template uses a
// section name this parser hasn't seen before. Checked after the fixed
// SECTION_HEADERS above, so a future ambiguous name doesn't shadow one of
// the real fields.
const OTHER_SECTION_HEADER_RE = /^(currently\s+upskilling|upskilling|training|languages?)\s*:?$/i;

// A Declaration section ("I hereby declare that the information above is
// true...") is boilerplate every candidate repeats and genuinely not
// needed on a private-sector resume — recognized and dropped on purpose
// (not left to be misparsed into whatever section preceded it), with the
// drop surfaced to the UI via ParseResult.declarationDropped so it can
// show a one-time tip rather than silently vanishing.
const DECLARATION_HEADER_RE = /^declaration\s*:?$/i;

const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
const PHONE_RE = /(\+?\d[\d\s().-]{8,}\d)/;
const LINKEDIN_RE = /(linkedin\.com\/\S+)/i;
const GITHUB_RE = /(github\.com\/\S+)/i;
// "City, State/Country" — a comma is what actually distinguishes a
// location line from a job-title line in the contact block, since job
// titles essentially never contain a comma and locations almost always do.
const LOCATION_RE = /^[A-Za-z][A-Za-z.\s]{1,28}(,\s*[A-Za-z][A-Za-z.\s]{1,28}){1,2}$/;
const NAME_RE = /^[A-Z][a-zA-Z.'-]*(\s+[A-Z][a-zA-Z.'-]*){0,3}$/;
// Looser than NAME_RE on purpose — a title can run longer and include a
// handful of lowercase connector words ("Manager of Operations"), which a
// person's name essentially never does.
const TITLE_RE = /^[A-Z][\w.'-]*(\s+(?:[A-Z][\w.'-]*|of|and|the|for|in|&))*$/;

// ✓/✔/☑ are real bullet markers on templates that use a checkmark glyph
// instead of a native Word bullet list — recognizing them here is what
// stops a checkmarked line from being misread as a brand-new entry header
// (the root cause of the duplicate-title/duplicate-bullet bug: see the
// file header comment).
const BULLET_PREFIX_RE = /^[-*•●▪➤>✓✔☑]\s*/;

// Common pictograph/symbol ranges used as decorative resume icons
// (📞📧🎓👤📍 etc.) — deliberately excludes U+2611/2713/2714 (☑✓✔), which
// are handled as bullet markers above, not stripped as decoration.
const EMOJI_RE = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{2610}\u{2612}-\u{2712}\u{2715}-\u{27BF}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}\u{FE0F}]/gu;

function stripEmoji(line: string): string {
  return line.replace(EMOJI_RE, "").replace(/[ \t]{2,}/g, " ").trim();
}

function detectHeader(line: string): SectionId | null {
  for (const [id, re] of Object.entries(SECTION_HEADERS) as [SectionId, RegExp][]) {
    if (re.test(line)) return id;
  }
  return null;
}

function stripBullet(line: string): string {
  return line.trim().replace(BULLET_PREFIX_RE, "").trim();
}

// A month name followed by a year, or a bare year — the building block
// both ends of a date range are made of.
const DATE_PART = "(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?\\s+)?\\d{4}|present|current|till\\s+date|now|ongoing";
const DATE_RANGE_RE = new RegExp(`(${DATE_PART})\\s*(?:[-–—]|\\bto\\b)\\s*(${DATE_PART})`, "i");

// Extracts a whole "start – end" date range as one atomic token (e.g.
// "Nov 2023 – Present") and returns the line with that exact substring
// removed, trimmed of any separator left dangling at the cut point. This
// MUST run before the generic role/company pipe-or-dash split below —
// splitting "Senior MIS Executive — Nov 2023 – Present" on every dash
// without first carving out the date range would break "Nov 2023 –
// Present" into two separate fragments and, worse, feed each fragment
// through the same "only one segment left → don't duplicate" logic in a
// way that still loses the actual range.
function extractDateRange(line: string): { duration: string; rest: string } {
  const m = line.match(DATE_RANGE_RE);
  if (!m) return { duration: "", rest: line };
  const duration = m[0].trim();
  const rest = (line.slice(0, m.index) + line.slice((m.index ?? 0) + m[0].length))
    .replace(/[|–—]\s*$/, "")
    .replace(/^\s*[|–—]/, "")
    .trim();
  return { duration, rest };
}

// Splits a header line into its role/company (or name/stack) segments by
// pipe or dash — but only AFTER extractDateRange has already carved the
// date range out, so a date's own internal dash never gets treated as a
// field separator.
function splitHeaderSegments(line: string): string[] {
  return line.split(/\s*[|–—]\s*/).map((p) => p.trim()).filter(Boolean);
}

// Peels a year off the end, then an institution off the new end, and
// treats whatever's left as the degree — rather than assigning segments
// left-to-right, which breaks a degree name that itself contains a comma
// ("B.Tech, Computer Science") into the wrong fields. Handles both a
// dash/pipe-joined single line (from a table-row join) and a plain
// comma-separated paste line (falls back to splitting on commas only when
// there's no pipe/dash at all, so a comma inside an already-pipe-split
// segment — e.g. "B.Tech, Computer Science" as one segment — stays intact).
function parseEducationLine(line: string, id: string): ResumeEducation {
  const dashSegments = splitHeaderSegments(line);
  const parts = dashSegments.length > 1 ? dashSegments : line.split(/\s*,\s*/).map((p) => p.trim()).filter(Boolean);

  let year = "";
  const yearIdx = parts.findIndex((p) => /\b(19|20)\d{2}\b/.test(p) && p.length <= 20);
  if (yearIdx !== -1) {
    year = parts[yearIdx];
    parts.splice(yearIdx, 1);
  }
  const institution = parts.length > 1 ? (parts.pop() as string) : "";
  const degree = parts.join(", ");
  return { id, degree, institution, year, details: "" };
}

function splitEducation(lines: string[]): ResumeEducation[] {
  const entries: ResumeEducation[] = [];
  let idx = 0;
  for (const raw of lines) {
    const line = stripBullet(raw);
    if (!line) continue;
    entries.push(parseEducationLine(line, `edu-${idx++}`));
  }
  return entries;
}

// A "header line" is a content line that isn't a bullet (no leading
// bullet marker, including the checkmark variants above) — experience/
// project entries open with a non-bulleted company/role or project-name
// line, followed by bulleted detail lines.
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
      const { duration, rest } = extractDateRange(headerLine);
      const parts = splitHeaderSegments(rest);
      // Never assign the same text to both role and company — the exact
      // mechanism behind the "Senior MIS Executive — Senior MIS
      // Executive" duplicate-title bug: a header line with only one real
      // segment (common once the date has been carved out above) must
      // leave company blank, not fall back to repeating the role.
      const role = parts[0] ?? "";
      const company = parts.length > 1 ? parts[1] : "";
      return { id, company, role, duration, bullets: [] };
    },
    (entry, bullet) => entry.bullets.push(bullet)
  );
}

function splitProjects(lines: string[]): ResumeProject[] {
  return splitBlocks<ResumeProject>(
    lines,
    (headerLine, id) => {
      const parts = splitHeaderSegments(headerLine);
      const name = parts[0] ?? "";
      const stack = parts.length > 1 ? parts[1] : "";
      return { id, name, stack, bullets: [] };
    },
    (entry, bullet) => entry.bullets.push(bullet)
  );
}

// A "Label: items" skills line (e.g. "Technical: Excel, SQL, Power BI")
// is kept as one categorized entry rather than exploded into bare,
// decontextualized tokens — the fix for skill categories flattening into
// one undifferentiated comma blob. A bare comma/pipe list with no label
// still splits into individual tokens, same as before.
const LABELLED_SKILL_RE = /^([\w][\w\s/&-]{1,40}):\s*(.+)$/;

function buildSkills(lines: string[]): string[] {
  return lines.flatMap((raw) => {
    const line = stripBullet(raw);
    if (!line) return [];
    const labelled = line.match(LABELLED_SKILL_RE);
    if (labelled) return [`${labelled[1].trim()}: ${labelled[2].trim()}`];
    return line.split(/[,|]/).map((s) => s.trim()).filter(Boolean);
  });
}

export interface ParseResult {
  data: ResumeData;
  // How many lines/entries landed under each recognized header, for a
  // short "we found X, Y, Z" summary the UI shows right after import.
  sectionCounts: Record<SectionId, number>;
  // True when a Declaration section was found and its content discarded —
  // the UI shows a one-time tip ("not needed for private-sector jobs")
  // when this is true, rather than the text silently disappearing with no
  // explanation.
  declarationDropped: boolean;
}

export function parsePaste(raw: string): ParseResult {
  const data = emptyResumeData();
  const lines = raw.replace(/\r\n/g, "\n").split("\n");

  const buffers: Record<SectionId, string[]> = {
    summary: [], skills: [], experience: [], education: [], projects: [], certifications: [],
  };
  const otherBuffers = new Map<string, string[]>();
  let activeSection: SectionId | { other: string } | "declaration" | null = null;
  let declarationDropped = false;
  let contactLinesSeen = false;

  for (const rawLine of lines) {
    // Emoji stripped first, before any header/content classification —
    // otherwise a decorative-icon-prefixed heading like "🏆 Certifications"
    // never matches SECTION_HEADERS' `^` anchor and its content silently
    // falls through into whatever section came before it (the exact
    // "sections turned into bullets of the previous job" bug).
    const trimmed = stripEmoji(rawLine);
    if (!trimmed) continue;

    const header = detectHeader(trimmed);
    if (header) {
      activeSection = header;
      continue;
    }
    const otherMatch = trimmed.match(OTHER_SECTION_HEADER_RE);
    if (otherMatch) {
      const label = trimmed.replace(/:?\s*$/, "");
      if (!otherBuffers.has(label)) otherBuffers.set(label, []);
      activeSection = { other: label };
      continue;
    }
    if (DECLARATION_HEADER_RE.test(trimmed)) {
      activeSection = "declaration";
      declarationDropped = true;
      continue;
    }

    if (activeSection === "declaration") {
      // Deliberately discarded — never pushed to `unsorted`, since this
      // is an intentional drop, not a parsing failure.
      continue;
    }

    if (!activeSection) {
      // Before any header: a table-row join can put more than one
      // contact-block field on the same line ("Fictional MIS Candidate —
      // Pune, India"), so every contact-zone line is split into segments
      // first — a plain line with no separator just yields one segment,
      // which is exactly the old single-line behavior.
      for (const segment of splitHeaderSegments(trimmed)) {
        const email = segment.match(EMAIL_RE)?.[0];
        const phone = segment.match(PHONE_RE)?.[0];
        const linkedin = segment.match(LINKEDIN_RE)?.[0];
        const github = segment.match(GITHUB_RE)?.[0];
        if (email) { data.email = email; contactLinesSeen = true; continue; }
        if (phone) { data.phone = phone.trim(); contactLinesSeen = true; continue; }
        if (linkedin) { data.linkedin = linkedin; contactLinesSeen = true; continue; }
        if (github) { data.github = github; contactLinesSeen = true; continue; }
        if (!data.location && LOCATION_RE.test(segment)) { data.location = segment; contactLinesSeen = true; continue; }
        if (!contactLinesSeen && !data.fullName && NAME_RE.test(segment)) {
          // The very first plausible "name-shaped" segment before any
          // contact info or header is treated as the candidate's name —
          // a narrow, deliberately conservative heuristic (1-4 words,
          // every word starting with a capital letter) so it doesn't
          // misfire on an actual sentence, which almost always has a
          // lowercase-starting word somewhere.
          data.fullName = segment;
          contactLinesSeen = true;
          continue;
        }
        if (data.fullName && !data.title && TITLE_RE.test(segment) && !/\d/.test(segment)) {
          // The headline job title — the second title-cased, comma-free,
          // date-free segment to show up in the contact zone once a name
          // is already known.
          data.title = segment;
          continue;
        }
        data.unsorted.push(segment);
      }
      continue;
    }

    if (typeof activeSection === "object") {
      otherBuffers.get(activeSection.other)!.push(trimmed);
      continue;
    }

    buffers[activeSection].push(trimmed);
  }

  data.summary = buffers.summary.join(" ").trim();
  data.skills = buildSkills(buffers.skills);
  data.certifications = buffers.certifications.map(stripBullet).filter(Boolean);
  data.experience = splitExperience(buffers.experience);
  data.education = splitEducation(buffers.education);
  data.projects = splitProjects(buffers.projects);
  data.otherSections = [...otherBuffers.entries()]
    .map(([heading, items]): ResumeOtherSection => ({ heading, items: items.map(stripBullet).filter(Boolean) }))
    .filter((section) => section.items.length > 0);

  const sectionCounts: Record<SectionId, number> = {
    summary: buffers.summary.length,
    skills: data.skills.length,
    experience: data.experience.length,
    education: data.education.length,
    projects: data.projects.length,
    certifications: data.certifications.length,
  };

  return { data, sectionCounts, declarationDropped };
}
