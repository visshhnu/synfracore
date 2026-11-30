// Ad-hoc overlap checker: confirms new prose doesn't share a 10-word run
// with anything already in public/content/**. Not wired into predeploy —
// this is a one-off authoring tool, run manually when adding new content
// that claims to be original writing (GAP-1 and similar).
//
// Run with: node scripts/check-content-overlap.mjs <file-or-glob-dir> [...]
// Each target .md file is checked against the ENTIRE public/content corpus
// (itself excluded from its own comparison).

import fs from "fs";
import path from "path";

function words(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s']/g, " ").split(/\s+/).filter(Boolean);
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (entry.name.endsWith(".md")) out.push(p);
  }
  return out;
}

const targets = process.argv.slice(2).map((p) => path.resolve(p));
if (targets.length === 0) {
  console.error("usage: node scripts/check-content-overlap.mjs <file.md> [...]");
  process.exit(1);
}

const mdFiles = walk(path.resolve("public/content"));
const ngramToFile = new Map();
for (const f of mdFiles) {
  if (targets.includes(path.resolve(f))) continue;
  const w = words(fs.readFileSync(f, "utf8"));
  for (let i = 0; i + 10 <= w.length; i++) {
    const gram = w.slice(i, i + 10).join(" ");
    if (!ngramToFile.has(gram)) ngramToFile.set(gram, f);
  }
}

let totalHits = 0;
for (const t of targets) {
  const w = words(fs.readFileSync(t, "utf8"));
  let hits = 0;
  for (let i = 0; i + 10 <= w.length; i++) {
    const gram = w.slice(i, i + 10).join(" ");
    if (ngramToFile.has(gram)) {
      console.log(`HIT ${path.relative(process.cwd(), t)}: "${gram}"  <- ${ngramToFile.get(gram)}`);
      hits++;
    }
  }
  console.log(`${path.relative(process.cwd(), t)}: ${hits} hits`);
  totalHits += hits;
}
console.log(`TOTAL: ${totalHits} hits`);
process.exit(totalHits > 0 ? 1 : 0);
