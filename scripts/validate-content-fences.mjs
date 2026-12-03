// Guardrail against an unbalanced code-fence edit shipping to production.
// Found twice during the Phase 3 visual-depth rollout (2026-08-27):
// inserting a new ```flow/```conceptgrid block in the middle of an existing
// multi-section ```bash block (to add a diagram next to code that continues
// below it) accidentally closed the earlier block early, leaving the
// remainder of that section as unfenced plain text on the live page. Both
// occurrences (infrastructure/terraform/overview.md, devops/harbor/
// overview.md) were caught by a manual `grep -c '^```'` parity check before
// commit -- this script automates that check instead of relying on
// remembering to run it by hand, since manual vigilance alone didn't
// prevent the second occurrence after the first was already known.
//
// Checks every .md file under public/content/ for an even number of lines
// that are exactly ``` or start a fence with a language tag (```bash,
// ```flow, etc.) -- an odd count means a fence was opened without a
// matching close somewhere in the file. Deliberately simple (line-prefix
// counting, not a real markdown parser) since a real unbalanced-fence bug
// always shows up as an odd total either way, and a false positive would be
// immediately obvious in the parity count printed for a failing file.
//
// Also fails on a literal backslash-escaped fence marker ("\`\`\`") —
// found in data/sql/fundamentals.md during a PE-1 review (fixed in that
// same commit): it renders as nothing but literal backslash-backtick
// text, not a code block, since SectionContent.tsx's renderer only
// recognizes a real, unescaped ``` at the start of a line. This parity
// check can't catch that typo on its own (the broken line isn't a real
// fence, so it doesn't change the ``` count's parity either way), so it
// gets its own direct scan.
//
// Wired into `npm run predeploy` — see validate-content-quality.mjs's own
// comment for why guardrail scripts fail the build here.
//
// Run with: node scripts/validate-content-fences.mjs

import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const CONTENT_DIR = join(ROOT, "public", "content");
const FENCE_RE = /^```/;
const ESCAPED_FENCE = String.fromCharCode(92, 96, 92, 96, 92, 96); // \`\`\`

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, out);
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      out.push(full);
    }
  }
  return out;
}

let files;
try {
  files = walk(CONTENT_DIR);
} catch (e) {
  console.error(`Could not scan ${relative(ROOT, CONTENT_DIR)}: ${e.message}`);
  process.exit(1);
}

const unbalanced = [];
const escaped = [];
for (const file of files) {
  const text = readFileSync(file, "utf8");
  const lines = text.split("\n");
  const fenceCount = lines.filter((l) => FENCE_RE.test(l)).length;
  if (fenceCount % 2 !== 0) {
    unbalanced.push({ file: relative(ROOT, file), fenceCount });
  }
  const escapedCount = text.split(ESCAPED_FENCE).length - 1;
  if (escapedCount > 0) {
    escaped.push({ file: relative(ROOT, file), escapedCount });
  }
}

if (unbalanced.length > 0 || escaped.length > 0) {
  if (unbalanced.length > 0) {
    console.error(`HARD-FAIL: ${unbalanced.length} content file(s) have an unbalanced number of \`\`\` fences (odd count = a block was opened without a matching close):\n`);
    for (const f of unbalanced) {
      console.error(`  ${f.file} — ${f.fenceCount} fence markers`);
    }
    console.error("\nA fence left open swallows everything after it into one giant code block (or,\nif closed too early, dumps the rest of that section as unfenced plain text on\nthe live page) — read the file and fix the mismatched ``` before deploying.");
  }
  if (escaped.length > 0) {
    console.error(`\nHARD-FAIL: ${escaped.length} content file(s) have a literal backslash-escaped fence marker (\\\`\\\`\\\`) instead of a real one:\n`);
    for (const f of escaped) {
      console.error(`  ${f.file} — ${f.escapedCount} escaped fence marker(s)`);
    }
    console.error("\nThis renders as literal backslash-backtick text, not a code block — replace\neach \\`\\`\\` with a real ``` (the code text inside must stay identical).");
  }
  process.exit(1);
}

console.log(`All ${files.length} content files have balanced, non-escaped code fences.`);
