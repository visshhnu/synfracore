// Phase-B1 Part 2 (review round 1): unit test for scripts/lib/fact-corrections.mjs
// — proves correction matching is context-gated, not bare-value-gated, and
// that the Last-Verified line allowance is an exact, narrow pattern scoped
// to certification pages, not a loophole of its own.
//
// Run with: npm run test:fact-corrections

import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
  loadFactCorrections,
  isOldFactApproved,
  isNewFactApproved,
  isFileDeletionApproved,
  sha256,
  isCertificationPage,
  stripAllowedAnnotationLines,
  LAST_VERIFIED_LINE_RE,
} from "./lib/fact-corrections.mjs";

let failures = 0;
function check(name, condition, detail) {
  if (condition) {
    console.log(`  ok - ${name}`);
  } else {
    failures++;
    console.error(`  FAIL - ${name}${detail ? `\n         ${detail}` : ""}`);
  }
}

function withTempCorrections(entries, fn) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-factcorrections-"));
  const path = join(dir, "fact-corrections.json");
  writeFileSync(path, JSON.stringify(entries), "utf8");
  try {
    return fn(path);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

console.log("Testing data/fact-corrections.json matching logic...\n");

// ── Context-gating: the real-world scenario this guards against ─────────
// A correction legitimately approves "$199" inside its own sentence. A
// LATER, unrelated edit to the SAME file introduces a different new fact
// ("$299", no correction entry at all) — that must still be caught. This
// is the core "a correction for one fact can't blanket-approve the file"
// property; it's what makes the context requirement meaningful rather
// than decorative.
{
  const file = "public/content/infrastructure/docker/certification.md";
  const context = "As of March 2026 the exam costs $199, has 55 questions, and runs 90 minutes.";
  const corrections = [{ file, new: "$199", context, source: "https://open-exam-prep.com/practice/dca" }];
  const newOutsideText = `${context} A totally unrelated later edit also claims it now costs $299 somewhere else in the same file.`;

  check(
    "the approved fact ($199) is approved",
    isNewFactApproved(corrections, file, "$199", newOutsideText)
  );
  check(
    "an unrelated new fact in the same file ($299, no entry) is NOT approved",
    !isNewFactApproved(corrections, file, "$299", newOutsideText)
  );
}

// ── Context must be VERBATIM present, not just the bare fact value ──────
// If the sentence the correction describes isn't actually there (e.g. it
// was later reworded, or the correction was copy-pasted for the wrong
// fact), the bare value showing up elsewhere in the file for unrelated
// reasons must not be silently waved through.
{
  const file = "public/content/databases/redis/certification.md";
  const context = "| **Redis Associate Developer** | Redis (via Kryterion) | $175 | Online proctored, 65 questions, 90 minutes, 70% to pass |";
  const corrections = [{ file, new: "65", context, source: "https://redis.io/certifications/developer/" }];

  const textWithContext = `${context}\nSome other unrelated sentence.`;
  const textWithoutContext = "The context sentence was reworded and no longer says this. Some other sentence happens to mention 65 for an unrelated reason.";

  check(
    "fact approved when its exact context line is present",
    isNewFactApproved(corrections, file, "65", textWithContext)
  );
  check(
    "the SAME bare fact is NOT approved when its context line is absent (context-gated, not value-gated)",
    !isNewFactApproved(corrections, file, "65", textWithoutContext)
  );
}

// ── A correction only applies to the file it names ───────────────────────
{
  const context = "the exam costs $199, has 55 questions, and runs 90 minutes.";
  const corrections = [{ file: "public/content/infrastructure/docker/certification.md", new: "$199", context, source: "https://open-exam-prep.com/practice/dca" }];
  check(
    "a correction for file A does not approve the same fact+context in file B",
    !isNewFactApproved(corrections, "public/content/some-other-file.md", "$199", context)
  );
}

// ── Rule 1 (old fact removal) is context-gated the same way ─────────────
{
  const file = "public/content/infrastructure/docker/certification.md";
  const context = "**Docker Certified Associate (DCA)** — retired 2023. Focus has shifted to Kubernetes.";
  const corrections = [{ file, old: "2023", context, source: "https://open-exam-prep.com/practice/dca" }];

  check(
    "old fact approved when its exact old context line is present",
    isOldFactApproved(corrections, file, "2023", `# Docker Certification Guide\n\n${context}\n`)
  );
  check(
    "old fact NOT approved when the file never actually had that context line",
    !isOldFactApproved(corrections, file, "2023", "# Docker Certification Guide\n\nSome other old text mentioning 2023 for an unrelated reason.\n")
  );
}

// ── loadFactCorrections: schema enforcement ──────────────────────────────
{
  const rejectsWith = (entries, matchText) => {
    try {
      withTempCorrections(entries, (path) => loadFactCorrections(path));
      return false;
    } catch (err) {
      return err.message.includes(matchText);
    }
  };

  check(
    "an entry with an \"internal\" source is rejected at load time",
    rejectsWith(
      [{ file: "x.md", new: "3", context: "foo 3 bar", source: "internal: some note" }],
      "disallowed \"internal\" source"
    )
  );
  check(
    "an entry whose context does not contain its own fact is rejected at load time",
    rejectsWith(
      [{ file: "x.md", new: "3", context: "foo bar baz, no matching value here", source: "https://example.com" }],
      "does not contain its own"
    )
  );
  check(
    "an entry with no source is rejected at load time",
    rejectsWith([{ file: "x.md", new: "3", context: "foo 3 bar" }], "non-empty \"source\"")
  );
}

// ── SEC1b Part A: safety-removal entries match by SHA-256, never by text ─
{
  const file = "public/content/security/x/advanced.md";
  const removed = "```bash\n# unsafe example block\n```";
  const oldText = `# X\n\n## Unsafe Section\n\n${removed}\n`;
  const entry = { file, kind: "safety-removal", oldSha256: sha256(removed), context: "## Unsafe Section", date: "2026-12-12", source: "SEC1 safety rules" };
  const rejectsWith = (entries, matchText) => {
    try {
      withTempCorrections(entries, (path) => loadFactCorrections(path));
      return false;
    } catch (err) {
      return err.message.includes(matchText);
    }
  };

  check("safety-removal: removed block approved by its SHA-256", isOldFactApproved([entry], file, removed, oldText));
  check("safety-removal: a different removed block is NOT approved", !isOldFactApproved([entry], file, removed + " ", oldText));
  check("safety-removal: NOT approved when the context line was never in the old file", !isOldFactApproved([entry], file, removed, oldText.replace("## Unsafe Section", "## Other")));
  check("safety-removal: NOT approved for another file", !isOldFactApproved([entry], "public/content/other.md", removed, oldText));
  check("safety-removal: never approves a NEW fact", !isNewFactApproved([entry], file, removed, oldText));
  check("safety-removal: a valid entry loads", withTempCorrections([entry], (p) => loadFactCorrections(p)).length === 1);
  check("oldSha256 without kind safety-removal is rejected", rejectsWith([{ ...entry, kind: undefined }], "without kind"));
  check("a malformed oldSha256 is rejected", rejectsWith([{ ...entry, oldSha256: "abc" }], "not a 64-character"));
  check("a safety-removal entry without a date is rejected", rejectsWith([{ ...entry, date: undefined }], "needs a YYYY-MM-DD"));
  check("a safety-removal entry that also carries old text is rejected", rejectsWith([{ ...entry, old: "x", context: "x ## Unsafe Section" }], "must not also carry"));
}

// ── Last-Verified line allowance: exact pattern, certification pages only ─
{
  const goodLine = "_Last verified: 3 Dec 2026 against official sources._";
  const wrongDateFormat = "_Last verified: 2026-12-03 against official sources._";
  const extraTrailingText = "_Last verified: 3 Dec 2026 against official sources (cross-checked)._";
  const missingPeriod = "_Last verified: 3 Dec 2026 against official sources_";

  check("exact Last-Verified line matches the allowance pattern", LAST_VERIFIED_LINE_RE.test(goodLine));
  check("a wrong date format does NOT match", !LAST_VERIFIED_LINE_RE.test(wrongDateFormat));
  check("extra trailing text does NOT match (not a freeform prefix match)", !LAST_VERIFIED_LINE_RE.test(extraTrailingText));
  check("a missing trailing period does NOT match", !LAST_VERIFIED_LINE_RE.test(missingPeriod));

  check(
    "isCertificationPage recognizes a certification.md path",
    isCertificationPage("public/content/infrastructure/docker/certification.md")
  );
  check(
    "isCertificationPage rejects a non-certification path",
    !isCertificationPage("public/content/infrastructure/docker/overview.md")
  );

  const certText = `# Docker Certification Guide\n\n${goodLine}\n\nBody text here.`;
  const nonCertText = `# Docker Overview\n\n${goodLine}\n\nBody text here.`;

  check(
    "the Last-Verified line is stripped on a certification page",
    !stripAllowedAnnotationLines(certText, "public/content/infrastructure/docker/certification.md").includes(goodLine)
  );
  check(
    "the same line is NOT stripped on a non-certification page (narrowly scoped)",
    stripAllowedAnnotationLines(nonCertText, "public/content/infrastructure/docker/overview.md").includes(goodLine)
  );
  check(
    "a malformed variant is NOT stripped even on a certification page — it still needs a real correction entry",
    stripAllowedAnnotationLines(
      `# Docker Certification Guide\n\n${extraTrailingText}\n`,
      "public/content/infrastructure/docker/certification.md"
    ).includes(extraTrailingText)
  );
}

// ── SEC1b Part F: file-deletion entries pin the whole old file by SHA-256 ─
{
  const file = "public/content/security/old-draft/overview.md";
  const oldText = "# Old draft\n\nUnreachable text with 42 facts.\n";
  const rejectsWith = (entries, matchText) => {
    try {
      withTempCorrections(entries, (path) => loadFactCorrections(path));
      return false;
    } catch (err) {
      return err.message.includes(matchText);
    }
  };
  const entry = { file, kind: "file-deletion", oldSha256: sha256(oldText), context: "Unreachable draft: no route serves this file", date: "2026-12-13", source: "SEC1b Part F, tech lead decision" };
  check("file-deletion: the exact old file is approved", isFileDeletionApproved([entry], file, oldText));
  check("file-deletion: CRLF old text is approved the same way", isFileDeletionApproved([entry], file, oldText.replace(/\n/g, "\r\n")));
  check("file-deletion: a different old file is NOT approved", !isFileDeletionApproved([entry], file, oldText + "x"));
  check("file-deletion: NOT approved for another file", !isFileDeletionApproved([entry], "public/content/security/other/overview.md", oldText));
  check("file-deletion: a safety-removal entry never approves a deletion", !isFileDeletionApproved([{ ...entry, kind: "safety-removal" }], file, oldText));
  check("file-deletion: a valid entry loads", withTempCorrections([entry], (p) => loadFactCorrections(p)).length === 1);
  check("file-deletion: an entry without oldSha256 is rejected", rejectsWith([{ ...entry, oldSha256: undefined }], "file-deletion entry needs"));
  check("file-deletion: an entry without a date is rejected", rejectsWith([{ ...entry, date: undefined }], "needs a YYYY-MM-DD"));
  check("file-deletion: an entry carrying old text is rejected", rejectsWith([{ ...entry, old: "42" }], "must not carry"));
}

if (failures > 0) {
  console.error(`\n${failures} failure(s).`);
  process.exit(1);
}
console.log("\nAll fact-corrections matching checks passed.");
