// Phase-B1 Part 2 (review round 1): data/fact-corrections.json loading and
// matching logic, shared by scripts/check-facts-unchanged.mjs and its unit
// test (scripts/test-fact-corrections.mjs).
//
// Each correction entry is the audit trail for a DELIBERATE fact change (an
// outdated/wrong fact replaced with a verified one), as opposed to the
// accidental drift check-facts-unchanged.mjs exists to catch. An entry
// names:
//   - file: the exact public/content/**/*.md relative path it applies to
//   - old / new: the exact fact string being removed/changed (old) or
//     introduced (new) — either may be omitted (a pure addition has no
//     `old`; a pure removal has no `new`)
//   - context: the exact line/snippet — VERBATIM, from the real file —
//     that the fact string appears within. Matching checks that this
//     context literally appears in the file's old/new text, not just that
//     the bare fact string appears somewhere. This is what stops a
//     correction for an ambiguous bare value (e.g. "3") from silently
//     approving some unrelated later edit that happens to introduce the
//     same bare value elsewhere in the same file — the specific sentence
//     the correction describes has to actually still be there.
//   - source: a real, non-empty citation. Never "internal..." — an
//     annotation that isn't tied to an external source (e.g. the
//     "_Last verified: ..._" line every certification page carries) is
//     handled by the dedicated, narrowly-scoped line-pattern allowance
//     below instead, never by a fact-corrections.json entry.
//
// A correction only ever widens Rule 1 (missing old fact) / Rule 2 (new
// fact outside :::simple) for the SPECIFIC file it names — never a global
// allowlist for that fact string everywhere, and never for that file
// without its exact context also being present.

import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

// SEC1b Part A (2026-12-12): a "safety-removal" entry records content
// deleted because it is unsafe to publish (for example antivirus-bypass
// code). Its removed fact is matched by `oldSha256` — the SHA-256 hex of
// the exact old fact string — so the audit trail never stores the unsafe
// text again. The entry still needs a verbatim `context` from the old file
// (a safe line such as the removed section's heading), a real `source`
// and a `date`. Only kind "safety-removal" may use `oldSha256`.
export const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");

// The one annotation line every certification page is allowed to add
// without a fact-corrections.json entry — it's a verification DATE, not a
// fact sourced from a vendor, so there's no external URL to cite for it.
// Deliberately an exact, narrow pattern (not "any line starting with
// _Last verified") so a malformed or backdated variant still gets caught
// by the normal fact-extraction rules instead of silently passing.
export const LAST_VERIFIED_LINE_RE =
  /^_Last verified: (?:[1-9]|[12]\d|3[01]) (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} against official sources\._$/;

export function isCertificationPage(relPath) {
  return relPath.replace(/\\/g, "/").endsWith("/certification.md");
}

// Returns `text` with every line matching LAST_VERIFIED_LINE_RE removed —
// only for certification pages, and only used to build the fact set for
// Rule 2 (new-fact-outside-:::simple), never to alter what's actually
// compared for Rule 1 or displayed anywhere.
export function stripAllowedAnnotationLines(text, relPath) {
  if (!isCertificationPage(relPath)) return text;
  return text
    .split("\n")
    .filter((line) => !LAST_VERIFIED_LINE_RE.test(line.trim()))
    .join("\n");
}

export function loadFactCorrections(path) {
  let raw;
  try {
    raw = readFileSync(path, "utf8");
  } catch {
    return [];
  }
  const entries = JSON.parse(raw);
  for (const entry of entries) {
    const label = JSON.stringify(entry).slice(0, 120);
    if (!entry.file || typeof entry.file !== "string") {
      throw new Error(`data/fact-corrections.json: entry missing "file" — ${label}`);
    }
    if (!entry.source || typeof entry.source !== "string" || entry.source.trim() === "") {
      throw new Error(`data/fact-corrections.json: entry missing a non-empty "source" — ${label}`);
    }
    if (entry.source.trim().toLowerCase().startsWith("internal")) {
      throw new Error(
        `data/fact-corrections.json: ${entry.file} uses a disallowed "internal" source — ` +
          `an annotation with no external source (like the Last-Verified line) must use the dedicated ` +
          `line-pattern allowance in scripts/lib/fact-corrections.mjs, never a fact-corrections.json entry — ${label}`
      );
    }
    if (!entry.context || typeof entry.context !== "string" || entry.context.trim() === "") {
      throw new Error(`data/fact-corrections.json: entry missing a non-empty "context" — ${label}`);
    }
    if (entry.kind === "file-deletion") {
      // SEC1b Part F: a whole content file deleted on purpose (e.g. an
      // unreachable draft). Approves the deletion only when oldSha256 is the
      // SHA-256 of the file's full old text (CRLF normalised to LF), so the
      // entry pins exactly the file that was removed. check:facts also
      // refuses it while the content registry still maps a route to the file.
      if (!/^[0-9a-f]{64}$/.test(entry.oldSha256 ?? "")) {
        throw new Error(`data/fact-corrections.json: ${entry.file}'s file-deletion entry needs a 64-character lowercase hex "oldSha256" — ${label}`);
      }
      if (entry.old != null || entry.new != null) {
        throw new Error(`data/fact-corrections.json: ${entry.file}'s file-deletion entry must not carry "old"/"new" — ${label}`);
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date ?? "")) {
        throw new Error(`data/fact-corrections.json: ${entry.file}'s file-deletion entry needs a YYYY-MM-DD "date" — ${label}`);
      }
      continue;
    }
    if (entry.oldSha256 != null) {
      if (entry.kind !== "safety-removal") {
        throw new Error(`data/fact-corrections.json: ${entry.file} uses "oldSha256" without kind "safety-removal" — ${label}`);
      }
      if (!/^[0-9a-f]{64}$/.test(entry.oldSha256)) {
        throw new Error(`data/fact-corrections.json: ${entry.file}'s "oldSha256" is not a 64-character lowercase hex SHA-256 — ${label}`);
      }
      if (entry.old != null || entry.new != null) {
        throw new Error(`data/fact-corrections.json: ${entry.file}'s safety-removal entry must not also carry "old"/"new" — ${label}`);
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date ?? "")) {
        throw new Error(`data/fact-corrections.json: ${entry.file}'s safety-removal entry needs a YYYY-MM-DD "date" — ${label}`);
      }
      continue;
    }
    if (entry.old != null && !entry.context.includes(entry.old)) {
      throw new Error(`data/fact-corrections.json: ${entry.file}'s context does not contain its own "old" fact — ${label}`);
    }
    if (entry.new != null && !entry.context.includes(entry.new)) {
      throw new Error(`data/fact-corrections.json: ${entry.file}'s context does not contain its own "new" fact — ${label}`);
    }
    if (entry.old == null && entry.new == null) {
      throw new Error(`data/fact-corrections.json: entry has neither "old" nor "new" — ${label}`);
    }
  }
  return entries;
}

// Rule 1: is this OLD fact (one that's missing/changed in the new text)
// approved for this file? Only if some entry names this exact file and
// old-fact value, AND that entry's context is verbatim present in the
// file's OLD text — proving the correction actually describes the real
// sentence that used to be there, not just a bare value that happens to
// match.
export function isOldFactApproved(entries, file, fact, oldText) {
  return entries.some(
    (e) =>
      e.file === file &&
      oldText.includes(e.context) &&
      (e.old === fact || (e.kind === "safety-removal" && e.oldSha256 != null && e.oldSha256 === sha256(fact)))
  );
}

// Deleted file: approved only by a "file-deletion" entry for this exact
// file whose oldSha256 matches the file's full old text (LF line endings).
export function isFileDeletionApproved(entries, file, oldText) {
  return entries.some((e) => e.kind === "file-deletion" && e.file === file && e.oldSha256 === sha256(oldText.replace(/\r\n/g, "\n")));
}

// Rule 2: is this NEW fact (one introduced outside a :::simple block)
// approved for this file? Only if some entry names this exact file and
// new-fact value, AND that entry's context is verbatim present in the
// file's new "outside" text — proving the correction actually describes
// the real sentence that's there now, not just a bare value.
export function isNewFactApproved(entries, file, fact, newOutsideText) {
  return entries.some((e) => e.file === file && e.new === fact && newOutsideText.includes(e.context));
}
