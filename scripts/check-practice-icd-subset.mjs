// check:practice-icd-subset (PRAC1 C2): the two home-health practice sets
// cite only ICD-10-CM codes that are in the FY 2027 order-file subset.
//
// 1. data/hcc-em/icd10cm-order-2027-subset.txt hashes to the SHA-256 in
//    data/hcc-em/provenance.json (icd10cmOrderSubset.sha256), and every
//    line has the order-file layout (order number, code at columns 7-13,
//    billable flag 0/1 at column 15).
// 2. Every dotted code in home-health-icd10-practice and oasis-poc-practice
//    (question, options, explanation) is in the subset with billable flag 1.
// 3. Every bare category (e.g. "L89") those sets name is in the subset.
// 4. Each of the two sets has exactly 100 questions.
//
// The subset lines are cut verbatim from the CDC/NCHS FY 2027 order file
// (provenance.json gives the zip URL, its SHA-256 and the full file's
// SHA-256). When a question adds a code, add its order-file line (sorted by
// order number) and update the SHA-256 in provenance.json.
//
// Self-tests plant violations in memory only, never on disk.
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const SUBSET = join(ROOT, "data/hcc-em/icd10cm-order-2027-subset.txt");
const PROVENANCE = join(ROOT, "data/hcc-em/provenance.json");
const SETS = ["home-health-icd10-practice", "oasis-poc-practice"];
const EXPECTED_QUESTIONS = 100;

const DOTTED = /\b[A-Z]\d{2}\.[A-Z0-9]{1,4}\b/g;
const CATEGORY = /\b[A-Z]\d{2}\b(?!\.[A-Z0-9])/g; // a bare category, not the start of a dotted code
const LINE = /^\d{5} [A-Z][0-9A-Z]{2,6} *[01] \S/;

function loadModule(entryPoint) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-icd-"));
  try {
    const r = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    const mod = require(join(dir, "m.cjs"));
    return mod[Object.keys(mod).find((k) => k !== "__esModule")];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Parses subset text into Map(code without dot → billable flag). Pure. */
function parseSubset(text) {
  const errors = [];
  const codes = new Map();
  text.split("\n").forEach((line, i) => {
    if (!line) return;
    if (!LINE.test(line) || line.length < 16) { errors.push(`subset line ${i + 1} does not have the order-file layout`); return; }
    codes.set(line.slice(6, 13).trim(), line[14]);
  });
  return { codes, errors };
}

/** Checks one set's text against the subset. Pure. */
function checkSet(set, codes, expected = EXPECTED_QUESTIONS) {
  const errors = [];
  if (set.questions.length !== expected) errors.push(`${set.slug}: ${set.questions.length} questions, expected ${expected}`);
  for (const q of set.questions) {
    const text = [q.question, ...q.options, q.explanation].join("\n");
    for (const m of text.matchAll(DOTTED)) {
      const flag = codes.get(m[0].replace(".", ""));
      if (flag === undefined) errors.push(`${set.slug} [${q.id}]: ${m[0]} is not in the FY 2027 order subset`);
      else if (flag !== "1") errors.push(`${set.slug} [${q.id}]: ${m[0]} is a header, not a billable code`);
    }
    for (const m of text.matchAll(CATEGORY)) {
      if (!codes.has(m[0])) errors.push(`${set.slug} [${q.id}]: category ${m[0]} is not in the FY 2027 order subset`);
    }
  }
  return errors;
}

function selfTest() {
  const sub = "04315 E1122   1 Type 2 diabetes mellitus w diabetic chronic kidney disease   Type 2\n12345 L89     0 Pressure ulcer header                                         Pressure\n12346 L8915   0 Pressure ulcer of sacral region                                Pressure\n";
  const { codes, errors: pe } = parseSubset(sub);
  const q = (text) => ({ id: "t1", question: text, options: ["a", "b", "c", "d"], explanation: "x" });
  const set = (text, n = 1) => ({ slug: "t", questions: Array.from({ length: n }, () => q(text)) });
  const cases = [
    ["well-formed subset parses", pe.length === 0 && codes.size === 3],
    ["malformed subset line fails", parseSubset("bad line\n").errors.length === 1],
    ["billable code passes", checkSet(set("Code E11.22 here."), codes, 1).length === 0],
    ["unknown code fails", checkSet(set("Code E11.99 here."), codes, 1).some((e) => e.includes("not in the FY 2027"))],
    ["header used as a code fails", checkSet(set("Code L89.15 here."), codes, 1).some((e) => e.includes("header"))],
    ["known category passes", checkSet(set("An L89 code."), codes, 1).length === 0],
    ["unknown category fails", checkSet(set("An L97 code."), codes, 1).some((e) => e.includes("category L97"))],
    ["OASIS item numbers are not codes", checkSet(set("M1021, M0090 and GG0130 items."), codes, 1).length === 0],
    ["wrong question count fails", checkSet(set("No codes.", 99), codes).some((e) => e.includes("expected 100"))],
  ];
  const bad = cases.filter(([, ok]) => !ok);
  if (bad.length) {
    console.error("check:practice-icd-subset self-tests FAILED:\n" + bad.map(([n]) => "  - " + n).join("\n"));
    process.exit(1);
  }
  return cases.length;
}

const nTests = selfTest();
const errors = [];
const subsetText = readFileSync(SUBSET, "utf8");
const sha = createHash("sha256").update(subsetText).digest("hex");
const want = JSON.parse(readFileSync(PROVENANCE, "utf8")).icd10cmOrderSubset.sha256;
if (sha !== want) errors.push(`subset SHA-256 ${sha} differs from provenance.json (${want})`);
const { codes, errors: parseErrors } = parseSubset(subsetText);
errors.push(...parseErrors);
let nQuestions = 0;
for (const slug of SETS) {
  const set = loadModule(join(ROOT, `lib/data/practice/sets/${slug}.ts`));
  nQuestions += set.questions.length;
  errors.push(...checkSet(set, codes));
}
if (errors.length) {
  console.error("check:practice-icd-subset FAILED (" + errors.length + "):\n" + errors.map((e) => "  - " + e).join("\n"));
  process.exit(1);
}
console.log(`check:practice-icd-subset — ${SETS.length} sets, ${nQuestions} questions, ${codes.size} subset lines; ${nTests} self-tests: OK`);
