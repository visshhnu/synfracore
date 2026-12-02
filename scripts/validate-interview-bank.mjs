// Guardrail for lib/data/interview-bank/*.ts (docs/plans/interview-pack-plan.md
// §3 "Validator"). A bad entry here isn't just a content typo — a dangling
// lesson key breaks the "Study this" link on a prerendered page with no
// runtime error to catch it, and a duplicated id silently makes two
// questions collide under the same React key / anchor. Fails loudly instead.
//
// Checks, across every lib/data/interview-bank/*.ts role file (excluding
// types.ts and the index.ts barrel that re-exports interviewRoles):
//   1. No duplicate `id` across the whole bank (not just within one role file).
//   2. Every `lesson` {academy,technology,section} is a real key in
//      lib/content/index.ts's contentRegistry — same source of truth
//      generate-content-registry.mjs itself writes to.
//   3. Per role: at least 15 fresher / 15 mid / 10 senior questions, and at
//      least 4 "ai-era" topic questions.
//   4. Every `answer` is 80-220 words (split on whitespace). Every `lookFor`
//      has 2-4 items.
//   5. Filler guard, checked per bank FILE as a whole (question + answer +
//      lookFor text combined), not per answer: "genuinely" must not appear
//      at all; "actual"/"actually" and "specifically" may each appear at
//      most twice in the entire file. No `question` may contain any of the
//      three, regardless of the file-wide count. This is the standard the
//      original 5 banks already met naturally — "genuinely" and
//      "specifically" were themselves the replacement words a prior fix
//      used for the original "actual"/"actually" tic, which just moved the
//      same problem under new names at the old, much looser per-answer
//      limit (≤1 per answer still let a 40-45 question file carry dozens).
//   6. Article check, across question + answer + lookFor + followUp text:
//      flags "a" directly before a vowel-letter word and "an" directly
//      before a consonant-letter word — the mechanical letter rule, not a
//      pronunciation judgment. ARTICLE_ALLOWLIST carries the words where
//      spelling and sound disagree (acronyms whose letter-name starts with
//      a vowel sound — an HR, an SQL, an LLM, an SLA — silent-h words like
//      an hourly/an honest, and vowel-letter words with a leading
//      consonant sound like a user/a utility/a one-off). Caught 16
//      real errors on first run, all pre-existing — most traceable to an
//      earlier filler-word deletion removing a word standing between the
//      article and its noun (e.g. "an actual failure" -> "an failure").
//   7. Skills-coverage check (JD-1), against lib/interview/skills.ts:
//      every skill's `targets` entry must be a real (role, topic) pair
//      somewhere in the banks — a typo'd target would otherwise silently
//      match zero questions in the JD Match UI. Separately, every real
//      bank (role, topic) pair must be reachable by at least one skill's
//      targets, with one exemption: a topic literally named "ai-era" is
//      allowed to go unreached, since the "ai-tools" skill in skills.ts
//      already reaches it for every role by design.
//
// Loads each bank file by actually executing it (esbuild -> CJS -> require),
// the same loadModule pattern generate-content-registry.mjs uses — a regex
// scan over the source wouldn't catch a question that's structurally wrong
// in a way TypeScript's own type-checking wouldn't flag either (e.g. an
// answer string built from a bad template literal).
//
// Run with: npm run validate:interview-bank

import { readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const BANK_DIR = join(ROOT, "lib/data/interview-bank");
const REGISTRY_PATH = join(ROOT, "lib/content/index.ts");

// Checked per bank file as a whole, against the file-wide cap below — not
// per answer. maxPerFile: 0 means the term may never appear anywhere in
// the file, question or answer alike.
const FILLER_PATTERNS = [
  ['"genuinely"', /\bgenuinely\b/gi, 0],
  ['"actual"/"actually"', /\bactual(ly)?\b/gi, 2],
  ['"specifically"', /\bspecifically\b/gi, 2],
];

// ICD-10-CM code validation (IP-6 §B, extended IP-6-review) — every code
// with a decimal point written anywhere in any bank must be a real
// billable code at full specificity, and every bare 3-character category
// mentioned must be a real category. Both come from data/icd10cm/, parsed
// directly from CMS's FY 2027 order file (see data/icd10cm/README.md) —
// never hand-typed, so a fabricated or mistyped code fails loudly instead
// of silently shipping. The TSVs also carry each code/category's official
// long description, which backs a second check: a `code` field line
// shaped "label: CODE description" (the format home-health-coder's
// scenario/task answers use, e.g. "M1021: Z47.1 Aftercare following joint
// replacement surgery") must have its description match the official one
// exactly, case- and whitespace-insensitive — catching a code cited
// correctly but mislabeled with the wrong meaning, which the plain
// code-exists check alone can't catch.
const ICD10_DIR = join(ROOT, "data/icd10cm");

function loadTsvMap(filename) {
  const map = new Map();
  for (const line of readFileSync(join(ICD10_DIR, filename), "utf8").trim().split("\n")) {
    const tabIdx = line.indexOf("\t");
    if (tabIdx === -1) continue;
    map.set(line.slice(0, tabIdx), line.slice(tabIdx + 1));
  }
  return map;
}

const billableDescriptions = loadTsvMap("fy2027-billable-codes.tsv");
const categoryDescriptions = loadTsvMap("fy2027-categories.tsv");
const billableCodes = new Set(billableDescriptions.keys());
const icd10Categories = new Set(categoryDescriptions.keys());
const DOTTED_CODE_RE = /\b[A-Z]\d{2}\.\w{1,4}\b/g;
const BARE_CATEGORY_RE = /\b[A-Z]\d{2}\b/g;
// A line like "M1021: Z47.1 Aftercare following joint replacement
// surgery" — captures the code and everything after it on the line as
// the claimed description.
const CODE_DESCRIPTION_LINE_RE = /^.+?:\s*([A-Z]\d{2}(?:\.\w{1,4})?)\s+(.+)$/;

function normalizeDesc(s) {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

function checkIcd10Codes(text, label) {
  const violations = [];
  if (!text) return violations;
  for (const m of text.matchAll(DOTTED_CODE_RE)) {
    if (!billableCodes.has(m[0])) violations.push(`${label} cites "${m[0]}" — not a valid FY2027 billable ICD-10-CM code`);
  }
  for (const m of text.matchAll(BARE_CATEGORY_RE)) {
    if (!icd10Categories.has(m[0])) violations.push(`${label} cites "${m[0]}" — not a valid FY2027 ICD-10-CM category`);
  }
  return violations;
}

function checkIcd10Descriptions(codeField, label) {
  const violations = [];
  if (!codeField) return violations;
  for (const rawLine of codeField.split("\n")) {
    const line = rawLine.trim();
    if (!line) continue;
    const m = line.match(CODE_DESCRIPTION_LINE_RE);
    if (!m) continue;
    const [, code, claimedDesc] = m;
    const canonical = billableDescriptions.get(code);
    if (canonical === undefined) continue; // not a billable code — checkIcd10Codes already flags this
    if (normalizeDesc(claimedDesc) !== normalizeDesc(canonical)) {
      violations.push(`${label} line "${line}" — description for ${code} doesn't match the official FY2027 description ("${canonical}")`);
    }
  }
  return violations;
}

// Instructional-notes check (IP-6 review round 3) — every code in a `code`
// block is looked up (own notes + every ancestor category's notes, since
// generate-icd10-notes.mjs already combined those at generation time) in
// data/icd10cm/fy2027-instructional-notes.json, parsed from CMS's FY2027
// tabular XML. If a code carries a "use additional code" or "code first"
// note, at least one code sharing a hinted companion's category prefix
// must also appear somewhere in that same code block, OR the answer must
// contain an explicit hedge phrase explaining why the companion doesn't
// apply here — otherwise this fails loudly. Scoped to the `code` field
// specifically ("that block," per the review note), not free-form prose,
// since prose mentions a code conversationally far more often than a real
// chart's final code list, and sweeping the whole answer would false-
// positive constantly on a code just being discussed, not finalized. A
// 7th-character code (e.g. T81.40XA) isn't itself a tabular <diag> entry —
// the tabular XML only lists the base code (T81.40) — so lookup falls back
// to progressively shorter prefixes down to the 3-character category.
let instructionalNotes = null;
try {
  instructionalNotes = JSON.parse(readFileSync(join(ICD10_DIR, "fy2027-instructional-notes.json"), "utf8"));
} catch {
  instructionalNotes = null;
}

function lookupNotes(code) {
  if (!instructionalNotes) return null;
  for (let len = code.length; len >= 3; len--) {
    const candidate = code.slice(0, len);
    if (instructionalNotes[candidate]) return instructionalNotes[candidate];
  }
  return null;
}

const COMPANION_HINT_RE = /\b([A-Z]\d{2}(?:\.[A-Za-z0-9]+)?)-?/g;
const EXPLAINED_AWAY_RE = /\b(doesn't apply|does not apply|not applicable here|not applicable in this (?:case|chart|scenario)|no companion code|not assignable here|not needed here)\b/i;
// "any associated X" / "any follow-up examination..." is ICD-10-CM's other
// common phrasing for an optional, only-if-actually-present companion
// (distinct from "if applicable" wording but the same conditional sense —
// e.g. "any associated gangrene (I96)" on a pressure ulcer code means
// "code I96 too, if gangrene is also present," not "I96 is always required").
const CONDITIONAL_NOTE_RE = /\bif (applicable|present|appropriate|documented|known|identified)\b|\bany associated\b|\bany follow-up\b/i;

function checkInstructionalNotes(codeField, answerText, label) {
  const violations = [];
  if (!codeField || !instructionalNotes) return violations;
  const codesInBlock = [...codeField.matchAll(DOTTED_CODE_RE)].map((m) => m[0]);
  if (codesInBlock.length === 0) return violations;
  const fullBlockText = codeField;

  for (const code of codesInBlock) {
    const notes = lookupNotes(code);
    if (!notes) continue;
    for (const [noteType, groups] of Object.entries(notes)) {
      for (const group of groups) {
        // A group with more than one <note> is a disjunctive list of
        // alternatives (only one would ever apply to a real patient) —
        // informational, not a specific requirement this one chart must
        // satisfy. Same for a single note phrased conditionally ("if
        // applicable", "if present", ...). Only a single, unconditional
        // note is treated as a real, checkable companion requirement.
        if (group.length !== 1 || CONDITIONAL_NOTE_RE.test(group[0])) continue;
        const noteText = group[0];
        const hints = [...noteText.matchAll(COMPANION_HINT_RE)].map((m) => m[1].slice(0, 3));
        if (hints.length === 0) continue;
        const satisfied = hints.some((prefix) => fullBlockText.includes(prefix)) || EXPLAINED_AWAY_RE.test(answerText ?? "");
        if (!satisfied) {
          violations.push(`${label}: ${code} has a "${noteType}" note ("${noteText}") with no companion code (${hints.join("/")}...) in the code block, and the answer doesn't explain why it doesn't apply`);
        }
      }
    }
  }
  return violations;
}

const MIN_COUNTS = { fresher: 15, mid: 15, senior: 10 };
const MIN_AI_ERA = 4;
const WORD_MIN = 80;
const WORD_MAX = 220;

// IP-7 Part I — plain-English sentence-length check. Scoped to the files
// this task's rewrite covers (and any new bank file written to the same
// style going forward): long, clause-stacked sentences are exactly what
// user feedback flagged as hard to read for a non-native-English reader
// who knows the subject matter but not dense English prose. 25 words is a
// hard per-sentence cap on `answer`/`lookFor` text; 120 words is a softer
// whole-answer warning (printed, not failed) since a well-built 150-word
// answer in short sentences is still fine — the cap is on sentence
// length, not information density.
const PLAIN_ENGLISH_FILES = new Set(["home-health-coder.ts", "mis-executive.ts", "data-analyst.ts", "communication-test.ts"]);
const SENTENCE_WORD_MAX = 25;
const ANSWER_WORD_WARN = 120;

// Inline code spans (`like this`) are stripped before splitting into
// sentences — a long formula or SQL fragment quoted inline shouldn't be
// counted against the prose sentence it sits inside, and splitting on a
// period inside a code span (e.g. a decimal) would also miscount sentences.
function stripCodeSpans(text) {
  return text.replace(/`[^`]*`/g, " ");
}

function checkSentenceLengths(text, label) {
  const violations = [];
  if (!text) return violations;
  const stripped = stripCodeSpans(text);
  const sentences = stripped.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  for (const sentence of sentences) {
    const wordCount = sentence.split(/\s+/).filter(Boolean).length;
    if (wordCount > SENTENCE_WORD_MAX) {
      violations.push(`${label} has a ${wordCount}-word sentence (max ${SENTENCE_WORD_MAX}): "${sentence.slice(0, 90)}${sentence.length > 90 ? "..." : ""}"`);
    }
  }
  return violations;
}

// A letter's own name starts with a vowel sound for these: F("eff"),
// H("aitch"), L("ell"), M("em"), N("en"), R("ar"), S("ess"), X("ex") — plus
// the real vowels. An acronym (detected as starting with an uppercase
// letter — HR, SQL, LLM, SLA, XSS, HttpOnly) beginning with one of these
// correctly takes "an" despite the consonant spelling.
const VOWEL_SOUND_LETTERS = new Set(["A", "E", "F", "H", "I", "L", "M", "N", "O", "R", "S", "X"]);

// Lowercase words (not acronyms) where spelling and sound disagree.
const AN_ALLOWLIST = new Set(["hour", "hourly", "hours", "honest", "honor", "honors", "honorable", "heir", "heirs"]);
const A_ALLOWLIST = new Set([
  "user", "users", "utility", "utilities", "union", "unions", "unique", "uniquely",
  "unit", "units", "unified", "universal", "universally", "uuid", "uuids", "url", "urls",
  "unix", "usable", "useful", "use", "used", "using", "usually", "one", "ones", "once",
  "unilateral", "unilaterally",
]);

function checkArticles(text, label) {
  const violations = [];
  if (!text) return violations;
  const re = /\b(a|an)\s+([A-Za-z][A-Za-z-]*)/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const article = m[1].toLowerCase();
    const word = m[2];
    const firstLetter = word[0];
    const isUpperFirst = firstLetter === firstLetter.toUpperCase() && firstLetter !== firstLetter.toLowerCase();
    // Compare against just the leading stem before any hyphen, so a
    // hyphenated compound ("one-off", "one-time", "unified-code") is
    // checked against the allowlist by its real first word ("one",
    // "unified"), not the full hyphenated token.
    const wordLower = word.toLowerCase().split("-")[0];

    if (article === "an") {
      // "an" before a consonant-letter word is wrong unless it's an
      // acronym/word whose sound actually starts with a vowel.
      const isVowelLetter = "aeiou".includes(firstLetter.toLowerCase());
      if (!isVowelLetter) {
        const soundsVowel = isUpperFirst
          ? VOWEL_SOUND_LETTERS.has(firstLetter.toUpperCase())
          : AN_ALLOWLIST.has(wordLower);
        if (!soundsVowel) {
          violations.push(`${label} has "an ${word}" — should be "a ${word}"`);
        }
      }
    } else {
      // "a" before a vowel-letter word is wrong unless the word's actual
      // leading sound is a consonant (user, utility, one, ...).
      const isVowelLetter = "aeiou".includes(firstLetter.toLowerCase());
      if (isVowelLetter && !A_ALLOWLIST.has(wordLower)) {
        violations.push(`${label} has "a ${word}" — should be "an ${word}"`);
      }
    }
  }
  return violations;
}

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-ivbank-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const registrySrc = readFileSync(REGISTRY_PATH, "utf8");
const registryKeys = new Set([...registrySrc.matchAll(/\["([^"]+)","[^"]+"\]/g)].map((m) => m[1]));

const bankFiles = readdirSync(BANK_DIR)
  .filter((f) => f.endsWith(".ts") && f !== "types.ts" && f !== "index.ts")
  .sort();

if (bankFiles.length === 0) {
  console.error(`No role bank files found in ${BANK_DIR}`);
  process.exit(1);
}

const failures = [];
const warnings = []; // non-fatal, printed but doesn't fail the build (IP-7 Part I's 120-word soft target)
const seenIds = new Map(); // id -> [file, ...]
let totalQuestions = 0;
let instructionalNotesCodesChecked = 0;
const allBankPairs = new Set(); // "role/topic", across every file, for the skills-coverage check below

for (const file of bankFiles) {
  const path = join(BANK_DIR, file);
  let mod;
  try {
    mod = loadModule(path);
  } catch (err) {
    failures.push(`${file}: failed to load module — ${err.message}`);
    continue;
  }

  const questions = mod.questions;
  if (!Array.isArray(questions)) {
    failures.push(`${file}: does not export a \`questions\` array`);
    continue;
  }

  const byLevel = { fresher: 0, mid: 0, senior: 0 };
  let aiEraCount = 0;
  const fillerTotals = new Map(FILLER_PATTERNS.map(([label]) => [label, 0]));

  for (const q of questions) {
    totalQuestions++;

    if (!seenIds.has(q.id)) seenIds.set(q.id, []);
    seenIds.get(q.id).push(file);
    allBankPairs.add(`${q.role}/${q.topic}`);

    const lessonKey = q.lesson ? `${q.lesson.academy}/${q.lesson.technology}/${q.lesson.section}` : "(missing lesson)";
    if (!q.lesson || !registryKeys.has(lessonKey)) {
      failures.push(`${file} [${q.id}]: lesson key "${lessonKey}" is not in lib/content/index.ts's registry`);
    }

    if (q.level in byLevel) {
      byLevel[q.level]++;
    } else {
      failures.push(`${file} [${q.id}]: unknown level "${q.level}"`);
    }

    if (q.topic === "ai-era") aiEraCount++;

    const wordCount = (q.answer ?? "").trim().split(/\s+/).filter(Boolean).length;
    if (wordCount < WORD_MIN || wordCount > WORD_MAX) {
      failures.push(`${file} [${q.id}]: answer is ${wordCount} words, must be ${WORD_MIN}-${WORD_MAX}`);
    }

    if (PLAIN_ENGLISH_FILES.has(file)) {
      for (const v of checkSentenceLengths(q.answer, "answer")) failures.push(`${file} [${q.id}]: ${v}`);
      for (const item of Array.isArray(q.lookFor) ? q.lookFor : []) {
        for (const v of checkSentenceLengths(item, "lookFor")) failures.push(`${file} [${q.id}]: ${v}`);
      }
      if (wordCount > ANSWER_WORD_WARN) {
        warnings.push(`${file} [${q.id}]: answer is ${wordCount} words (over the ${ANSWER_WORD_WARN}-word soft target)`);
      }
    }

    // IP-7 Part A: R53.81/R62.7 are the two codes CMS has disallowed as a
    // hospice principal diagnosis since 1 Oct 2014 — they may still show up
    // in hospice-basics content, but only in a question that actually
    // teaches the restriction, not one that casually cites either code as
    // if it were a normal, usable diagnosis.
    if (q.topic === "hospice-basics") {
      const wholeQuestionText = [q.question, q.answer, ...(Array.isArray(q.lookFor) ? q.lookFor : []), q.followUp, q.code]
        .filter(Boolean)
        .join(" ");
      if (/\bR53\.81\b|\bR62\.7\b/.test(wholeQuestionText)) {
        const answerText = q.answer ?? "";
        if (!/\bnot\b/i.test(answerText) || !/\bprincipal\b/i.test(answerText)) {
          failures.push(
            `${file} [${q.id}]: mentions R53.81/R62.7 in hospice-basics but the answer doesn't contain both "not" and "principal" — it must teach the principal-diagnosis restriction, not just cite the code`
          );
        }
      }
    }

    const lookForLen = Array.isArray(q.lookFor) ? q.lookFor.length : 0;
    if (lookForLen < 2 || lookForLen > 4) {
      failures.push(`${file} [${q.id}]: lookFor has ${lookForLen} items, must be 2-4`);
    }

    if (q.type === "task" && !q.code && !(Array.isArray(q.steps) && q.steps.length > 0)) {
      failures.push(`${file} [${q.id}]: type is "task" but has no \`code\` or \`steps\` field`);
    }
    if (q.redFlags !== undefined) {
      const redFlagsLen = Array.isArray(q.redFlags) ? q.redFlags.length : -1;
      if (redFlagsLen < 1 || redFlagsLen > 3) {
        failures.push(`${file} [${q.id}]: redFlags has ${redFlagsLen} items, must be 1-3 when present`);
      }
    }

    const lookForText = Array.isArray(q.lookFor) ? q.lookFor.join(" ") : "";
    for (const [label, re] of FILLER_PATTERNS) {
      const questionHits = ((q.question ?? "").match(re) ?? []).length;
      if (questionHits > 0) {
        failures.push(`${file} [${q.id}]: question contains "${label}" (${questionHits}x) — not allowed in questions`);
      }
      const fileHits =
        ((q.answer ?? "").match(re) ?? []).length +
        questionHits +
        (lookForText.match(re) ?? []).length;
      fillerTotals.set(label, fillerTotals.get(label) + fileHits);
    }

    const redFlagsText = Array.isArray(q.redFlags) ? q.redFlags.join(" ") : "";
    // Article checking is English-prose-only — it deliberately excludes
    // `code`, which can be SQL/Excel/VBA/a coded claim line list and would
    // false-positive on normal code syntax ("a ORDER BY" isn't English).
    for (const [fieldLabel, text] of [
      ["question", q.question],
      ["answer", q.answer],
      ["lookFor", lookForText],
      ["followUp", q.followUp],
      ["redFlags", redFlagsText],
    ]) {
      for (const v of checkArticles(text, fieldLabel)) {
        failures.push(`${file} [${q.id}]: ${v}`);
      }
    }
    // ICD-10-CM code validation runs over every field, including `code` —
    // a coded claim line list is exactly where a fabricated code would hide.
    for (const [fieldLabel, text] of [
      ["question", q.question],
      ["answer", q.answer],
      ["lookFor", lookForText],
      ["followUp", q.followUp],
      ["redFlags", redFlagsText],
      ["code", q.code],
    ]) {
      for (const v of checkIcd10Codes(text, fieldLabel)) {
        failures.push(`${file} [${q.id}]: ${v}`);
      }
    }
    for (const v of checkIcd10Descriptions(q.code, "code")) {
      failures.push(`${file} [${q.id}]: ${v}`);
    }
    if (q.code) instructionalNotesCodesChecked += [...q.code.matchAll(DOTTED_CODE_RE)].length;
    for (const v of checkInstructionalNotes(q.code, q.answer, "code")) {
      failures.push(`${file} [${q.id}]: ${v}`);
    }
  }

  for (const level of Object.keys(MIN_COUNTS)) {
    if (byLevel[level] < MIN_COUNTS[level]) {
      failures.push(`${file}: only ${byLevel[level]} "${level}" questions, needs at least ${MIN_COUNTS[level]}`);
    }
  }
  if (aiEraCount < MIN_AI_ERA) {
    failures.push(`${file}: only ${aiEraCount} "ai-era" questions, needs at least ${MIN_AI_ERA}`);
  }

  for (const [label, , maxPerFile] of FILLER_PATTERNS) {
    const total = fillerTotals.get(label);
    if (total > maxPerFile) {
      failures.push(`${file}: contains ${label} ${total}x across the whole file — at most ${maxPerFile} allowed`);
    }
  }
}

for (const [id, files] of seenIds) {
  if (files.length > 1) {
    failures.push(`Duplicate id "${id}" across: ${files.join(", ")}`);
  }
}

const SKILLS_PATH = join(ROOT, "lib/interview/skills.ts");
const { skills } = loadModule(SKILLS_PATH);
const skillTargetPairs = new Set();
for (const skill of skills) {
  for (const t of skill.targets) {
    const pair = `${t.role}/${t.topic}`;
    skillTargetPairs.add(pair);
    if (!allBankPairs.has(pair)) {
      failures.push(`lib/interview/skills.ts [${skill.id}]: target "${pair}" does not match any real question's (role, topic)`);
    }
  }
}
for (const pair of allBankPairs) {
  if (pair.endsWith("/ai-era")) continue;
  if (!skillTargetPairs.has(pair)) {
    failures.push(`lib/interview/skills.ts: no skill reaches bank topic "${pair}"`);
  }
}

if (failures.length > 0) {
  console.error(`\nInterview bank validation failed (${failures.length} issue(s)):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error("");
  process.exit(1);
}

console.log(`Interview bank OK — ${bankFiles.length} role file(s), ${totalQuestions} question(s) total.`);
console.log(`Instructional-notes guard — ${instructionalNotesCodesChecked} code citation(s) in \`code\` fields checked against FY2027 use-additional-code/code-first notes.`);
if (warnings.length > 0) {
  console.log(`\nPlain-English soft-target warnings (${warnings.length}, non-fatal):`);
  for (const w of warnings) console.log(`  - ${w}`);
}
