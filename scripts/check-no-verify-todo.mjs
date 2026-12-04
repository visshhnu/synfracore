// Phase-C2 final fixes: public/content/ai/** must never contain a
// "(needs verification ...)" marker or a TODO note — volatile facts get
// rewritten as plain reader guidance instead ("This area changes often —
// check <official link> for current details"), with a real citation,
// rather than flagged and left for someone else to resolve later.
//
// Scoped to ai/** only: this is this task's own house-style rule for the
// AI academy. It does NOT apply to the rest of public/content/**, which
// still uses CLAUDE.md's sitewide "Volatile Core" `(needs verification —
// recheck against current source)` annotation convention — that pattern
// is intentional there and out of this check's scope.
//
// Run with: npm run check:no-verify-todo

import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const SCAN_DIR = join(ROOT, "public/content/ai");

const PATTERNS = [
  { re: /needs verification/gi, label: "(needs verification ...) marker" },
  { re: /\bTODO\b/g, label: "TODO note" },
];

function walkMd(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walkMd(p, out);
    else if (entry.name.endsWith(".md")) out.push(p);
  }
  return out;
}

function main() {
  const files = walkMd(SCAN_DIR);
  const failures = [];

  for (const filePath of files) {
    const text = readFileSync(filePath, "utf8");
    const relPath = relative(ROOT, filePath).replace(/\\/g, "/");
    for (const { re, label } of PATTERNS) {
      for (const m of text.matchAll(re)) {
        const idx = m.index ?? 0;
        const line = text.slice(0, idx).split("\n").length;
        failures.push(`${relPath}:${line}: ${label} — "${text.slice(idx, idx + 60).replace(/\n/g, " ")}"`);
      }
    }
  }

  if (failures.length > 0) {
    console.error(`check:no-verify-todo — FAIL: ${failures.length} hit(s) under public/content/ai/**:`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }

  console.log("check:no-verify-todo — public/content/ai/** has no (needs verification) markers or TODO notes. Pass.");
}

main();
