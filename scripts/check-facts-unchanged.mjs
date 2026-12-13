// PE-1 Part 2: facts-unchanged guard.
//
// Enrichment (adding a `:::simple` "In simple words" box) must never
// change what a page actually teaches. This script compares every
// public/content/**/*.md file that differs from origin/main against the
// origin/main version, and fails if any "fact" — a number (including %,
// ₹, $, decimals), an ICD-10/CPT/HCPCS-like code, inline code, a fenced
// code block's exact text, a URL, an Excel function call, or a SQL
// statement — from the old version is missing or changed in the new one.
// Facts are extracted separately from inside vs. outside `:::simple`
// blocks: a brand-new fact (one the old version didn't have at all) is
// only allowed to appear inside a `:::simple` block — introducing a new
// number/code/URL/etc. in the ordinary page body still fails, even if no
// old fact was touched.
//
// Healthcare files (public/content/healthcare/**) get one more check:
// every ICD-10-CM code cited inside a `:::simple` block must be a real
// FY2027 billable code (or category) via the same data/checker
// scripts/validate-interview-bank.mjs uses — reused from
// scripts/lib/icd10-check.mjs, not re-parsed from the TSVs a second time.
//
// Every `:::simple` block, in any file, that poses a "**Try it...**"
// question must also contain its own "**Answer:**" line — added after a
// review found boxes asking a question with no stated answer, leaving a
// reader with no way to check whether they got it right.
//
// Passes trivially (prints and exits 0) when no public/content/**/*.md
// file differs from origin/main. Wired into `npm run predeploy`.
//
// Phase-C1: data/content-expansion.json is a narrow EXPANSION allow-list —
// distinct from data/fact-corrections.json. A file listed there is
// expected to grow substantially (depth passes on thin pages), so Rule 2
// (new fact must stay inside :::simple) is suspended entirely for it: a
// new fact may appear anywhere in the page body, not just inside a box.
// Rule 1 still applies in full on a listed file — an EXISTING fact going
// missing or changing still fails unless it's logged in
// fact-corrections.json with a source, exactly as for any other file.
// Expansion is a one-way door for ADDING, never a way to quietly edit or
// delete what was already there.
//
// Run with: npm run check:facts

import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { loadIcd10Data, checkIcd10Codes, checkIcd10Descriptions, DOTTED_CODE_RE } from "./lib/icd10-check.mjs";
import {
  loadFactCorrections,
  isOldFactApproved,
  isFileDeletionApproved,
  isNewFactApproved,
  stripAllowedAnnotationLines,
} from "./lib/fact-corrections.mjs";

const ROOT = process.cwd();
const FACT_CORRECTIONS_PATH = `${ROOT}/data/fact-corrections.json`;
const CONTENT_EXPANSION_PATH = `${ROOT}/data/content-expansion.json`;

function loadContentExpansionAllowlist() {
  try {
    const list = JSON.parse(readFileSync(CONTENT_EXPANSION_PATH, "utf8"));
    return new Set(list.map((p) => p.replace(/\\/g, "/")));
  } catch {
    return new Set();
  }
}

function gitDiffNames() {
  try {
    const out = execFileSync("git", ["diff", "--name-only", "origin/main", "--", "public/content"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    return out.split("\n").map((l) => l.trim()).filter((l) => l.endsWith(".md"));
  } catch (err) {
    console.error("check:facts — `git diff` against origin/main failed:", err.message);
    process.exit(1);
  }
}

// Normalizes CRLF -> LF. git itself normalizes line endings in `git show`
// output, but a file checked out on Windows with core.autocrlf on can
// have real CRLFs in the working tree — without this, every fenced code
// block's "exact text" fact would mismatch on line endings alone, with
// no actual content change.
function normalizeNewlines(text) {
  return text.replace(/\r\n/g, "\n");
}

// Normalizes a backslash-escaped fence marker ("\`\`\`") to a real one
// ("```"). Some pages had this literal-backslash typo pre-dating any
// enrichment work — fixing it (a markup/rendering fix, not a teaching
// change) makes the fenced block newly matchable by FENCED_BLOCK_RE,
// which without this normalization reads as a brand-new "fact" on both
// sides of the diff even though the actual code text inside didn't
// change at all. Applied to both old and new text so a plain fence fix
// is invisible to fact comparison, while a real content change inside
// that same block still isn't.
function normalizeEscapedFences(text) {
  return text.split(String.fromCharCode(92, 96, 92, 96, 92, 96)).join("```");
}

// Explicit, auditable list of known wrong→correct ICD-10-CM code fixes,
// each one a deliberate medical-accuracy correction to pre-existing
// content (reviewed and approved by name), not an enrichment-time fact
// drift this guard exists to catch. Applied to both old and new text
// before fact extraction, same rationale as normalizeEscapedFences: the
// fenced block containing the fix is otherwise seen as an entirely new
// "fact" just because a few characters inside it changed, even though
// every other character — and any unrelated future edit to that same
// block — is still compared normally. Add an entry here ONLY for a
// reviewer-directed real-code correction, never to silently widen what
// this guard allows.
const KNOWN_CODE_CORRECTIONS = [
  // coding-guidelines/overview.md, PE-1 review round 2 item 2: T33.01X*
  // isn't a real code (superficial frostbite of right ear is T33.011*).
  ["T33.01XA", "T33.011A"],
  ["T33.01XD", "T33.011D"],
  ["T33.01XS", "T33.011S"],
  // bchhc-prep/fundamentals.md, PE-1 review round 2 item 1: T45.X1XA
  // isn't a real code — replaced with two real examples (T36.0X1A, X in
  // position 5; S00.03XA, X in position 6) so the fenced example block
  // itself is corrected, not just its surrounding prose.
  [
    "T45.X1XA — Poisoning by unspecified drugs, accidental (initial encounter)",
    "T36.0X1A — Poisoning by penicillins, accidental (unintentional), initial encounter\nS00.03XA — Contusion of scalp, initial encounter",
  ],
];

function normalizeKnownCorrections(text) {
  let out = text;
  for (const [wrong, right] of KNOWN_CODE_CORRECTIONS) {
    out = out.split(wrong).join(right);
  }
  return out;
}

function gitShowOldVersion(relPath) {
  try {
    const text = execFileSync("git", ["show", `origin/main:${relPath.replace(/\\/g, "/")}`], {
      cwd: ROOT,
      encoding: "utf8",
    });
    return normalizeKnownCorrections(normalizeEscapedFences(normalizeNewlines(text)));
  } catch {
    return null; // file didn't exist on origin/main — a brand-new file, no old facts to preserve
  }
}

// ── :::simple block splitting ───────────────────────────────────────────

function splitSimpleBlocks(text) {
  const lines = text.split("\n");
  const outsideLines = [];
  const insideLines = [];
  let inside = false;
  for (const line of lines) {
    if (!inside && /^:::simple\s*(.*)$/.test(line)) {
      inside = true;
      continue;
    }
    if (inside && line.trim() === ":::") {
      inside = false;
      continue;
    }
    (inside ? insideLines : outsideLines).push(line);
  }
  return { outside: outsideLines.join("\n"), inside: insideLines.join("\n") };
}

// Unlike splitSimpleBlocks (which merges every :::simple block's body into
// one combined "inside" string for fact extraction), this keeps each
// block separate, for the Part-5-review rule: a box that asks a "Try it"
// question must also give its own "Answer" — readers shouldn't be left
// to guess whether they got a medical/technical question right.
function extractSimpleBlocks(text) {
  const lines = text.split("\n");
  const blocks = [];
  let current = null;
  for (const line of lines) {
    if (current === null && /^:::simple\s*(.*)$/.test(line)) {
      current = [];
      continue;
    }
    if (current !== null && line.trim() === ":::") {
      blocks.push(current.join("\n"));
      current = null;
      continue;
    }
    if (current !== null) current.push(line);
  }
  return blocks;
}

const TRY_IT_RE = /\*\*Try it[^*]*\*\*/i;
const ANSWER_RE = /\*\*Answer:?\*\*/i;

function checkSimpleBoxAnswers(newText, label) {
  const violations = [];
  for (const block of extractSimpleBlocks(newText)) {
    if (TRY_IT_RE.test(block) && !ANSWER_RE.test(block)) {
      const snippet = block.match(TRY_IT_RE)[0];
      violations.push(`${label}: a :::simple box has a "${snippet}" prompt with no "**Answer:**" line`);
    }
  }
  return violations;
}

// ── fact extraction ─────────────────────────────────────────────────────

// Thousands-separator commas only count as part of the number when they
// sit between digit groups (1,20,000) — a trailing comma after a number
// in ordinary prose ("for question 3, the answer...") is punctuation, not
// part of the fact, and treating it as one caused false "missing fact"
// hits on sentences that were only re-punctuated, not changed in meaning.
const NUMBER_RE = /[₹$]?\d{1,3}(?:,\d{2,3})+(?:\.\d+)?%?|[₹$]?\d+(?:\.\d+)?%?/g;
const URL_RE = /https?:\/\/\S+/g;
const INLINE_CODE_RE = /`[^`\n]+`/g;
const FENCED_BLOCK_RE = /```[^\n]*\n[\s\S]*?```/g;
const FUNCTION_CALL_RE = /\b[A-Z][A-Z0-9_.]{1,}\([^)\n]*\)/g; // Excel/SQL-style FUNC(args)
// Case-sensitive (unlike everything else here) and deliberately excludes
// bare "with"/"update"/"select" etc. as ordinary English words would be —
// real inline SQL in this codebase's prose is written in caps, so
// requiring exact-case keywords avoids flagging "with whatever you need"
// as a SQL statement on every other page.
const SQL_STATEMENT_RE = /\b(?:SELECT|INSERT INTO|UPDATE|DELETE FROM|CREATE TABLE|ALTER TABLE|WITH\s+\w+\s+AS\s*\()\b.*$/gm;
const CPT_RE = /\b\d{5}\b/g; // CPT codes are 5 digits
const HCPCS_RE = /\b[A-Z]\d{4}\b/g; // HCPCS: 1 letter + 4 digits

function extractFacts(text) {
  const facts = new Set();
  const add = (re) => {
    for (const m of text.matchAll(re)) facts.add(m[0]);
  };
  // Fenced blocks and inline code first — their contents would otherwise
  // also get swept up by the other patterns, which is harmless (a fact
  // appearing twice in the set is still just one set member) but fenced
  // blocks are pulled out whole, verbatim, as their own single fact.
  add(FENCED_BLOCK_RE);
  add(INLINE_CODE_RE);
  add(URL_RE);
  add(DOTTED_CODE_RE);
  add(CPT_RE);
  add(HCPCS_RE);
  add(FUNCTION_CALL_RE);
  add(SQL_STATEMENT_RE);
  add(NUMBER_RE);
  return facts;
}

// ── main ─────────────────────────────────────────────────────────────

function main() {
  const changedFiles = gitDiffNames();
  if (changedFiles.length === 0) {
    console.log("check:facts — no public/content/**/*.md file differs from origin/main. Pass.");
    return;
  }

  const { billableCodes, icd10Categories, billableDescriptions } = loadIcd10Data(ROOT);
  const corrections = loadFactCorrections(FACT_CORRECTIONS_PATH);
  const expansionAllowlist = loadContentExpansionAllowlist();
  let totalViolations = 0;

  for (const relPath of changedFiles) {
    const oldText = gitShowOldVersion(relPath);
    const fullPath = `${ROOT}/${relPath}`;
    const newText = existsSync(fullPath) ? normalizeKnownCorrections(normalizeEscapedFences(normalizeNewlines(readFileSync(fullPath, "utf8")))) : null;

    if (newText === null) {
      if (oldText !== null && oldText.trim() !== "" && isFileDeletionApproved(corrections, relPath, oldText)) {
        // An approved deletion still fails if any route can reach the file.
        const key = relPath.replace(/\\/g, "/").replace(/^public\/content\//, "").replace(/\.md$/, "");
        const registry = readFileSync(`${ROOT}/lib/content/index.ts`, "utf8");
        if (registry.includes(`"${key}"`)) {
          console.error(`FAIL ${relPath}: file-deletion entry exists, but lib/content/index.ts still maps a route to "${key}".`);
          totalViolations++;
        }
        continue;
      }
      if (oldText !== null && oldText.trim() !== "") {
        console.error(`FAIL ${relPath}: file was deleted — all its facts are now missing.`);
        totalViolations++;
      }
      continue;
    }

    const { outside: newOutside, inside: newInside } = splitSimpleBlocks(newText);
    const oldFacts = oldText === null ? new Set() : extractFacts(oldText);
    // The "_Last verified: <d> <Mon> <yyyy> against official sources._" line
    // every certification page carries is a verification DATE, not a fact
    // sourced from a vendor — there's no external URL to cite for it, so it
    // never goes through data/fact-corrections.json. It's allowed by this
    // narrow, exact line-pattern match instead (certification pages only),
    // stripped before extracting what counts as a "new fact outside
    // :::simple" so its own digits never need a correction entry at all.
    const newOutsideForExtraction = stripAllowedAnnotationLines(newOutside, relPath);
    const newOutsideFacts = extractFacts(newOutsideForExtraction);
    const newInsideFacts = extractFacts(newInside);
    const newAllFacts = new Set([...extractFacts(newOutside), ...newInsideFacts]);

    const fileViolations = [];

    // Rule 1: every old fact must still appear somewhere in the new version
    // — UNLESS it's a deliberate, sourced correction recorded in
    // data/fact-corrections.json for this exact file, with its context
    // (the real surrounding line) verbatim present in the OLD text — a
    // correction never approves by bare value alone.
    for (const fact of oldFacts) {
      if (!newAllFacts.has(fact) && !isOldFactApproved(corrections, relPath, fact, oldText)) {
        fileViolations.push(`missing/changed fact: ${JSON.stringify(fact.slice(0, 80))}`);
      }
    }

    // Rule 2: a fact that's new (wasn't in the old version at all) may only
    // appear inside a :::simple block, never in the ordinary page body —
    // UNLESS it's a deliberate, sourced correction recorded in
    // data/fact-corrections.json for this exact file, with its context
    // verbatim present in the NEW "outside" text — a correction never
    // approves by bare value alone, so an unrelated later edit that
    // happens to introduce the same bare value elsewhere in the same file
    // is still caught (see scripts/test-fact-corrections.mjs). Suspended
    // entirely for a file on the content-expansion allow-list (see header
    // comment) — Rule 1 below still applies in full either way.
    const isExpansionFile = expansionAllowlist.has(relPath.replace(/\\/g, "/"));
    if (!isExpansionFile) {
      for (const fact of newOutsideFacts) {
        if (!oldFacts.has(fact) && !isNewFactApproved(corrections, relPath, fact, newOutsideForExtraction)) {
          fileViolations.push(`new fact introduced outside a :::simple block: ${JSON.stringify(fact.slice(0, 80))}`);
        }
      }
    }

    // Healthcare files: every ICD-10-CM code inside a :::simple block must
    // be a real FY2027 billable code/category, and any "label: CODE desc"
    // line must match the official description exactly.
    if (relPath.startsWith("public/content/healthcare/") && newInside.trim()) {
      for (const v of checkIcd10Codes(newInside, `${relPath} (:::simple box)`, { billableCodes, icd10Categories })) {
        fileViolations.push(v);
      }
      for (const v of checkIcd10Descriptions(newInside, `${relPath} (:::simple box)`, { billableDescriptions })) {
        fileViolations.push(v);
      }
    }

    // Every :::simple box that poses a "Try it" question must also give
    // its own "Answer" — see extractSimpleBlocks's comment above.
    for (const v of checkSimpleBoxAnswers(newText, relPath)) {
      fileViolations.push(v);
    }

    if (fileViolations.length > 0) {
      console.error(`FAIL ${relPath}:`);
      for (const v of fileViolations) console.error(`  - ${v}`);
      totalViolations += fileViolations.length;
    } else {
      console.log(`ok   ${relPath}`);
    }
  }

  if (totalViolations > 0) {
    console.error(`\ncheck:facts — ${totalViolations} violation(s) across ${changedFiles.length} changed file(s).`);
    process.exit(1);
  }
  console.log(`\ncheck:facts — ${changedFiles.length} changed file(s), all facts preserved.`);
}

main();
