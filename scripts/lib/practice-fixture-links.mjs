// PRAC1 marker fix (2026-12-30): practice question text is rendered as plain
// text, so an HTML-comment fixture marker inside it shows to learners. The
// question → fixture link lives in scripts/fixtures/practice-fixture-links.json
// instead. checkPracticeLinks() loads each linked set, and for every link
// whose fixture belongs to the calling test, checks that the fixture's
// verified value appears in that question's stem, options or explanation.
// It returns the fixture ids it verified, so the caller's "every fixture is
// cited at least once" rule still holds.
import { readFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

const require = createRequire(import.meta.url);

export function loadPracticeSet(root, slug) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-links-"));
  try {
    const r = buildSync({ entryPoints: [join(root, `lib/data/practice/sets/${slug}.ts`)], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    const mod = require(join(dir, "m.cjs"));
    return mod[Object.keys(mod).find((k) => k !== "__esModule")];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const numbersIn = (text) =>
  [...text.replace(/(\d),(?=\d)/g, "$1").matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => parseFloat(m[0]));

/** @returns {{ found: Set<string>, failures: string[], checked: number }} */
export function checkPracticeLinks(root, fixtures) {
  const doc = JSON.parse(readFileSync(join(root, "scripts/fixtures/practice-fixture-links.json"), "utf8"));
  const byId = new Map(fixtures.map((f) => [f.id, f]));
  const sets = new Map();
  const found = new Set();
  const failures = [];
  let checked = 0;
  for (const [fixtureId, { set, questions }] of Object.entries(doc.links)) {
    const fixture = byId.get(fixtureId);
    if (!fixture) continue; // belongs to another test's fixture file
    if (!sets.has(set)) sets.set(set, loadPracticeSet(root, set));
    const practice = sets.get(set);
    for (const qid of questions) {
      checked++;
      const q = practice.questions.find((x) => x.id === qid);
      if (!q) { failures.push(`${set}: linked question ${qid} (fixture ${fixtureId}) does not exist`); continue; }
      const tolerance = 10 ** -fixture.round / 2 + 1e-9;
      const nums = numbersIn([q.question, ...q.options, q.explanation].join(" "));
      if (nums.some((n) => Math.abs(Math.abs(n) - Math.abs(fixture.expected)) < tolerance)) found.add(fixtureId);
      else failures.push(`${set} ${qid}: fixture ${fixtureId}'s verified value ${fixture.expected} does not appear in the question (numbers: ${nums.slice(0, 10).join(", ")})`);
    }
  }
  return { found, failures, checked };
}
