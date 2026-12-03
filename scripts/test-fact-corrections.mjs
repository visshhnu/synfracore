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

if (failures > 0) {
  console.error(`\n${failures} failure(s).`);
  process.exit(1);
}
console.log("\nAll fact-corrections matching checks passed.");
