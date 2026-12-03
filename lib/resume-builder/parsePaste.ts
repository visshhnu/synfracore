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

// A standalone "8+ Years Experience" badge-style tag, common right under
// the name/title in the contact zone — dropped rather than treated as a
// title/location/unsorted line, and its number compared against whatever
// the summary itself claims (SUMMARY_YEARS_RE below) to flag a mismatch
// rather than silently trusting whichever one was seen first.
const HEADER_YEARS_TAG_RE = /^(\d+)\+?\s*years?\s*(of\s+)?experience$/i;
const SUMMARY_YEARS_RE = /(\d+)\+?\s*years?\s*(of\s+)?experience/i;

// ✓/✔/☑ are real bullet markers on templates that use a checkmark glyph
// instead of a native Word bullet list — recognizing them here is what
// stops a checkmarked line from being misread as a brand-new entry header
// (the root cause of the duplicate-title/duplicate-bullet bug: see the
// file header comment).
const BULLET_PREFIX_RE = /^[-*•●▪➤>✓✔☑]\s*/;
const CHECKMARK_RE = /[✓✔☑]/g;

// Any line with more than one checkmark, or exactly one that ISN'T the
// line's own leading bullet marker, is a table cell where ✓ was used as an
// inline item separator rather than a bullet ("A — ✓ B — ✓ C") — split on
// every checkmark into separate lines BEFORE anything else runs, so each
// item becomes its own line (and, for skills, its own entry) with the ✓
// gone. A single leading checkmark is left alone; that's a real bullet
// line and stays intact for BULLET_PREFIX_RE to recognize later.
function expandInlineCheckmarks(lines: string[]): string[] {
  const out: string[] = [];
  for (const raw of lines) {
    const trimmed = raw.trim();
    const marks = [...trimmed.matchAll(CHECKMARK_RE)];
    const isSingleLeadingBullet = marks.length === 1 && BULLET_PREFIX_RE.test(trimmed);
    if (marks.length > 0 && !isSingleLeadingBullet) {
      const pieces = trimmed
        .split(CHECKMARK_RE)
        .map((p) => p.trim().replace(/^[|–—]\s*/, "").replace(/[|–—]\s*$/, "").trim())
        .filter(Boolean);
      out.push(...pieces);
    } else {
      out.push(raw);
    }
  }
  return out;
}

// Extended_Pictographic covers the vast majority of real emoji/pictograph
// icons used as resume decoration (📧📱📍🌐🎓🏆 etc.); U+2713 (✓) is the
// one common checkmark variant it does NOT cover (✔/☑ already are), added
// explicitly. → ➜ ⇒ are deliberately NOT part of this set — they're
// meaningful punctuation on a resume ("export → cleaning → delivery") and
// get converted to ", " instead of silently vanishing, which simple emoji
// stripping would otherwise do to them along with everything else in the
// arrow/symbol Unicode blocks.
const EMOJI_RE = /\p{Extended_Pictographic}|[\u{2713}\u{FE0F}]/gu;
const ARROW_TO_COMMA_RE = /\s*[→➜⇒]\s*/g;

function stripEmojiChars(s: string): string {
  return s.replace(ARROW_TO_COMMA_RE, ", ").replace(EMOJI_RE, "").replace(/[ \t]{2,}/g, " ").trim();
}

// A recognized leading bullet marker (any of BULLET_PREFIX_RE's
// characters, checkmarks included) is protected from the general emoji
// strip below — stripping it here, before splitBlocks ever sees the line,
// would make a real checkmark-bulleted line indistinguishable from a
// brand-new entry header again, undoing the fix this whole file exists
// for. Everything else in the line still gets the full emoji/arrow
// treatment.
function stripEmoji(line: string): string {
  const bulletMatch = line.match(BULLET_PREFIX_RE);
  if (bulletMatch) {
    return bulletMatch[0] + stripEmojiChars(line.slice(bulletMatch[0].length));
  }
  return stripEmojiChars(line);
}

// "I hereby declare ..." (or "I, <name>, hereby declare ...") is the
// standard declaration sentence — recognized and dropped wherever it
// shows up, not just under a "Declaration" heading, since on the real
// resume that prompted this fix it had leaked into the end of the
// Education section with no heading of its own.
const DECLARATION_SENTENCE_RE = /^i\s*(,[^,]*,\s*)?hereby\s+declare\b/i;

// A globe icon (🌐, specifically — not any decorative emoji, which would
// also catch a "📧 contact-line") marks a languages row with no
// "Languages" heading of its own (common right under the header table).
const GLOBE_RE = /\u{1F310}️?/u;

// In-repo known-language list (round-3 fix): lets a lone language name
// land in Languages even with no globe icon and no heading at all — the
// case a table template splits into "put each language in its own
// cell" produces, since the table-row join (docxHtml.ts) then joins
// those cells with " — ", not a comma/pipe the old globe-only regex
// recognized. Deliberately a flat, generous list, not exhaustive — add
// to it rather than build a full locale database for this.
const KNOWN_LANGUAGES = new Set([
  "english", "hindi", "telugu", "tamil", "kannada", "malayalam", "marathi",
  "bengali", "gujarati", "punjabi", "urdu", "odia", "oriya", "assamese",
  "sanskrit", "konkani", "sindhi", "kashmiri", "bhojpuri", "maithili",
  "arabic", "french", "german", "spanish", "portuguese", "italian",
  "russian", "chinese", "mandarin", "japanese", "korean", "dutch",
  "swedish", "turkish", "persian", "nepali", "sinhala", "burmese", "thai",
  "vietnamese", "indonesian", "malay", "swahili", "polish", "greek",
  "hebrew",
]);

// Round-4 fix: a segment only ever counts as a language when it's an
// exact match against KNOWN_LANGUAGES — never "whatever sits next to a
// globe icon," which is what let a real resume's header row ("📧 email |
// 📱 phone | 📍 City | 🌐 Telugu | Hindi | English," all one table row)
// dump its email/phone/city into Languages too. "@"/digit checks are
// redundant against a list with neither, but kept explicit since that's
// exactly the shape of value (an email, a phone number) this must never
// accept, and a segment that already matches one of this line's own
// contact fields is rejected on principle even if it somehow collided
// with a language name.
function isKnownLanguage(s: string, contactValues: Set<string>): boolean {
  const t = s.trim().toLowerCase();
  if (!t || /[@\d]/.test(t)) return false;
  if (contactValues.has(t)) return false;
  return KNOWN_LANGUAGES.has(t);
}

export interface LanguageExtraction {
  languages: string[];
  // Whatever's left after pulling the known languages out — fed back
  // into normal line processing (contact zone, section buffer) rather
  // than silently dropped, so "📧 email | 📱 phone | 📍 City | 🌐 Telugu
  // | Hindi | English" still populates email/phone/location normally in
  // addition to Languages.
  remainder: string[];
}

// Splits a (possibly table-row-joined, possibly globe-prefixed) line into
// language names — returns null when the line doesn't look like a
// languages row at all, so callers can fall through to normal processing
// unchanged. With no globe icon present, every segment must
// independently be a known language (the lone-cell case, "Telugu" with
// nothing else on its line) — a mixed line with no globe is left alone
// entirely, so an unrelated dash/pipe-joined line is never misread as
// languages just because one word happens to match. With a globe icon,
// only the segments that are themselves known languages are pulled out;
// everything else on that row is returned as `remainder` for normal
// processing, never discarded and never accepted into Languages just for
// sitting next to the icon.
function extractLanguageNames(line: string, contactValues: Set<string>): LanguageExtraction | null {
  const hasGlobe = GLOBE_RE.test(line);
  const withoutGlobe = line.replace(GLOBE_RE, "");
  const segments = withoutGlobe.split(/\s*[|,–—]\s*/).map((s) => stripEmoji(s)).filter(Boolean);
  if (segments.length === 0) return null;
  if (hasGlobe) {
    const languages = segments.filter((s) => isKnownLanguage(s, contactValues));
    if (languages.length === 0) return null;
    const remainder = segments.filter((s) => !isKnownLanguage(s, contactValues));
    return { languages, remainder };
  }
  return segments.every((s) => isKnownLanguage(s, contactValues)) ? { languages: segments, remainder: [] } : null;
}

// Accepts a heading with a trailing qualifier after "—", "-", "|" or "/"
// ("CERTIFICATIONS — PLANNED / IN PROGRESS") by testing the exact heading
// regex against the text before the FIRST such separator, and returns
// whatever follows as `suffix` — content that belongs to the section, not
// a second, unrelated line, so it's fed back in as that section's first
// line rather than discarded.
const HEADING_SUFFIX_RE = /^(.+?)\s*[-–—|/]\s*(.+)$/;

function matchHeading(line: string, re: RegExp): { matched: boolean; label: string; suffix: string } {
  if (re.test(line)) return { matched: true, label: line.replace(/:?\s*$/, "").trim(), suffix: "" };
  const m = line.match(HEADING_SUFFIX_RE);
  if (m && re.test(m[1].trim())) {
    return { matched: true, label: m[1].trim().replace(/:?\s*$/, "").trim(), suffix: m[2].trim() };
  }
  return { matched: false, label: "", suffix: "" };
}

function detectHeader(line: string): { id: SectionId; suffix: string } | null {
  for (const [id, re] of Object.entries(SECTION_HEADERS) as [SectionId, RegExp][]) {
    const r = matchHeading(line, re);
    if (r.matched) return { id, suffix: r.suffix };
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
// A grade/percentage/CGPA token ("67%", "8.5 CGPA") is pulled out
// separately from the institution/location segments, so it never gets
// mistaken for the institution when popped as "whatever's last" — a
// trailing "67%" is a grade, not a place name, regardless of where in
// the comma list it happens to land.
const GRADE_RE = /^\d{1,3}(\.\d+)?\s*%$|^\d(\.\d+)?\s*(cgpa|gpa)$/i;

function parseEducationLine(line: string, id: string): ResumeEducation {
  const dashSegments = splitHeaderSegments(line);
  const parts = dashSegments.length > 1 ? dashSegments : line.split(/\s*,\s*/).map((p) => p.trim()).filter(Boolean);

  let year = "";
  const yearIdx = parts.findIndex((p) => /\b(19|20)\d{2}\b/.test(p) && p.length <= 20);
  if (yearIdx !== -1) {
    year = parts[yearIdx];
    parts.splice(yearIdx, 1);
  }
  let grade = "";
  const gradeIdx = parts.findIndex((p) => GRADE_RE.test(p.trim()));
  if (gradeIdx !== -1) {
    grade = parts[gradeIdx];
    parts.splice(gradeIdx, 1);
  }
  const institution = parts.length > 1 ? (parts.pop() as string) : "";
  const degree = parts.join(", ");
  return { id, degree, institution, year, details: grade };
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

// A "Label: items" or "Label — items" skills line (e.g. "Technical:
// Excel, SQL, Power BI" or "Excel — PSU reports monthly, daily,
// quarterly, half-yearly and FY") is kept as ONE categorized entry,
// trailing comma list and all, rather than exploded into bare,
// decontextualized tokens — the fix for skill categories flattening into
// one undifferentiated comma blob, and specifically for a trailing list
// like "monthly, daily, quarterly" getting shattered into separate
// "skills" that were never meant to stand alone. A bare comma/pipe list
// with no label still splits into individual tokens, same as before.
//
// Deliberately narrow about what counts as a label, round-4 fix: the
// label is 1-3 plain words (letters/digits/underscore, "/", "&" — never
// a hyphen), and the separator is EITHER an em-dash (—, never a plain
// hyphen "-" or en-dash "–") or a colon. This is what stops a plain
// hyphen inside an ordinary token — "INDEX-MATCH", "end-to-end",
// "half-yearly" — from ever being misread as a label/items separator:
// none of those match `WORD_LABEL` (a hyphen inside a word isn't a word
// boundary this pattern accepts), so the line falls straight through to
// the plain comma/pipe split below, same as any other unlabelled skill.
const WORD_LABEL = "[\\w/&]+(?:\\s+[\\w/&]+){0,2}";
const COLON_LABELLED_SKILL_RE = new RegExp(`^(${WORD_LABEL})\\s*:\\s*(.+)$`);
const DASH_LABELLED_SKILL_RE = new RegExp(`^(${WORD_LABEL})\\s+—\\s+(.*,.*)$`);

function buildSkills(lines: string[]): string[] {
  return lines.flatMap((raw) => {
    const line = stripBullet(raw);
    if (!line) return [];
    const colonMatch = line.match(COLON_LABELLED_SKILL_RE);
    if (colonMatch) return [`${colonMatch[1].trim()}: ${colonMatch[2].trim()}`];
    const dashMatch = line.match(DASH_LABELLED_SKILL_RE);
    if (dashMatch) return [`${dashMatch[1].trim()}: ${dashMatch[2].trim()}`];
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
  // Set when a standalone "N+ Years Experience" header tag was found and
  // dropped, and the summary separately states a different number of
  // years — the UI shows a tip naming both numbers rather than silently
  // picking one, since there's no way to know which is current.
  experienceYearsConflict: { headerYears: number; summaryYears: number } | null;
}

export function parsePaste(raw: string): ParseResult {
  const data = emptyResumeData();
  const lines = expandInlineCheckmarks(raw.replace(/\r\n/g, "\n").split("\n"));

  const buffers: Record<SectionId, string[]> = {
    summary: [], skills: [], experience: [], education: [], projects: [], certifications: [],
  };
  const otherBuffers = new Map<string, string[]>();
  let activeSection: SectionId | { other: string } | "declaration" | null = null;
  let declarationDropped = false;
  let contactLinesSeen = false;
  let headerYearsTag: number | null = null;

  for (const rawLine of lines) {
    let rawTrimmed = rawLine.trim();
    if (!rawTrimmed) continue;

    // A declaration SENTENCE is dropped wherever it appears, not just
    // under a "Declaration" heading — on the real resume that prompted
    // this fix, it had leaked into the end of a different section with
    // no heading of its own announcing it.
    if (DECLARATION_SENTENCE_RE.test(rawTrimmed)) {
      declarationDropped = true;
      continue;
    }

    // A languages row — "🌐 Telugu | Hindi | English" on one line, each
    // language in its own table cell joined by docxHtml.ts's row-join
    // into "🌐 — Telugu — Hindi — English", or even a single lone cell
    // that's just "Telugu" with no icon and no heading at all — is
    // recognized directly by content, regardless of whatever section is
    // currently active, since none of these carry a "Languages" heading
    // of their own on this kind of template. Only the segments that are
    // themselves known languages ever get pulled out (round-4 fix) —
    // email/phone/location sitting in the same row next to a globe icon
    // stay out of Languages and flow into the rest of this line's normal
    // processing below as `remainder`.
    const contactValues = new Set(
      [data.email, data.phone, data.location, data.linkedin, data.github]
        .filter(Boolean)
        .map((v) => v.toLowerCase())
    );
    const languageResult = extractLanguageNames(rawTrimmed, contactValues);
    if (languageResult) {
      if (!otherBuffers.has("Languages")) otherBuffers.set("Languages", []);
      otherBuffers.get("Languages")!.push(...languageResult.languages);
      if (languageResult.remainder.length === 0) continue;
      rawTrimmed = languageResult.remainder.join(" | ");
    }

    // Emoji stripped next, before any header/content classification —
    // otherwise a decorative-icon-prefixed heading like "🏆 Certifications"
    // never matches SECTION_HEADERS' `^` anchor and its content silently
    // falls through into whatever section came before it (the exact
    // "sections turned into bullets of the previous job" bug).
    const trimmed = stripEmoji(rawTrimmed);
    if (!trimmed) continue;

    const header = detectHeader(trimmed);
    if (header) {
      activeSection = header.id;
      if (header.suffix) buffers[header.id].push(header.suffix);
      continue;
    }
    const otherMatch = matchHeading(trimmed, OTHER_SECTION_HEADER_RE);
    if (otherMatch.matched) {
      if (!otherBuffers.has(otherMatch.label)) otherBuffers.set(otherMatch.label, []);
      activeSection = { other: otherMatch.label };
      if (otherMatch.suffix) otherBuffers.get(otherMatch.label)!.push(otherMatch.suffix);
      continue;
    }
    const declMatch = matchHeading(trimmed, DECLARATION_HEADER_RE);
    if (declMatch.matched) {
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
        const yearsTag = segment.match(HEADER_YEARS_TAG_RE);
        if (yearsTag) { headerYearsTag = parseInt(yearsTag[1], 10); continue; }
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

  let experienceYearsConflict: ParseResult["experienceYearsConflict"] = null;
  if (headerYearsTag !== null) {
    const summaryYears = data.summary.match(SUMMARY_YEARS_RE)?.[1];
    if (summaryYears !== undefined && parseInt(summaryYears, 10) !== headerYearsTag) {
      experienceYearsConflict = { headerYears: headerYearsTag, summaryYears: parseInt(summaryYears, 10) };
    }
  }

  return { data, sectionCounts, declarationDropped, experienceYearsConflict };
}
