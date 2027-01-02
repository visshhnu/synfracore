// Senior platform workbook (PREP19): the downloads, generated from the run
// files so they can never drift from what was run. Node only (no Python
// needed), so test:prep-senior-platform can regenerate them anywhere.
//
//   node scripts/prep/senior-platform-data.mjs --write
//
// public/downloads/prep/senior-platform/:
//   README.md
//   py/<id>.py        starters for py01-py30 and fl01: the same docstring and
//                     tests; every function body replaced by
//                     `raise NotImplementedError`, and module-level helpers the
//                     tests do not use removed.
//   sh/<id>.sh        starters for sh01-sh15: the lines between `# >>> answer`
//                     and `# <<< answer` replaced by a placeholder.
//   read-code/<id>.*  rc01-rc10 unchanged (the task is to read them).
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const RUNS = join(ROOT, "lib/data/prep/senior-platform/runs");
export const OUT_DIR = join(ROOT, "public/downloads/prep/senior-platform");
const SOL = "# ==== SOLUTION ====", TESTS = "# ==== TESTS ====";
const ANS_OPEN = "# >>> answer", ANS_CLOSE = "# <<< answer";

const read = (p) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const indentOf = (l) => l.length - l.trimStart().length;

/** Pure: a Python run file -> its starter. */
export function pyStarter(src) {
  const a = src.indexOf(SOL), b = src.indexOf(TESTS);
  if (a < 0 || b < a) throw new Error("a Python task needs the SOLUTION and TESTS markers, in that order");
  const head = src.slice(0, a), body = src.slice(a + SOL.length, b), tests = src.slice(b);
  const used = (name) => new RegExp(`\\b${name}\\b`).test(tests);
  const lines = body.split("\n");
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const def = l.match(/^(\s*)(?:async\s+)?def\s+\w+.*:\s*$/);
    if (def) {
      const ind = def[1].length;
      out.push(l);
      let j = i + 1;
      // keep the docstring
      if (j < lines.length && /^\s*("""|''')/.test(lines[j])) {
        const q = lines[j].trim().slice(0, 3);
        out.push(lines[j]);
        const oneLine = lines[j].trim().length > 3 && lines[j].trim().endsWith(q) && lines[j].trim() !== q;
        j++;
        if (!oneLine) { while (j < lines.length && !lines[j].includes(q)) out.push(lines[j++]); if (j < lines.length) out.push(lines[j++]); }
      }
      out.push(`${" ".repeat(ind + 4)}raise NotImplementedError("your code here")`);
      while (j < lines.length && (lines[j].trim() === "" || indentOf(lines[j]) > ind)) j++;
      out.push("");
      i = j - 1;
      continue;
    }
    // A module-level assignment the tests do not use is part of the answer: drop it.
    const asg = l.match(/^([A-Z_][A-Z0-9_]*)\s*=/);
    if (asg && !used(asg[1])) {
      let j = i + 1;
      while (j < lines.length && lines[j].trim() !== "" && indentOf(lines[j]) > 0) j++;
      i = j - 1;
      continue;
    }
    out.push(l);
  }
  const stub = out.join("\n").replace(/\n{3,}/g, "\n\n\n").replace(/^\n+/, "\n");
  return `${head}${SOL.replace("SOLUTION", "YOUR SOLUTION")}${stub.replace(/\s+$/, "")}\n\n\n${tests.replace(/\s+$/, "")}\n`;
}

/** Pure: a bash run file -> its starter. */
export function shStarter(src) {
  const a = src.indexOf(ANS_OPEN), b = src.indexOf(ANS_CLOSE);
  if (a < 0 || b < a) throw new Error("a bash task needs the answer markers, in that order");
  return `${src.slice(0, a)}${ANS_OPEN}\n# your answer here\n${src.slice(b).replace(/\s+$/, "")}\n`;
}

const README = (files) => `# Senior DevOps & Platform Engineer workbook: practice files

Every coding task from the workbook at https://synfracore.com/prep/senior-platform,
as a starter file with the same tests. No zip: download what you need.

## Python tasks (py/)

py01.py to py30.py, and fl01.py (Mock B). Each file has the task as a
docstring, the function signatures with empty bodies, and the tests.

    pip install pytest
    pytest -q -rA py/py01.py

The tests fail (or error) until you write the function. Set a timer (the budget is in
each task's title on the workbook page) and make them pass.

## Shell tasks (sh/)

sh01.sh to sh15.sh. Each script writes its own practice data, then runs your
answer. Put your answer between the \`# >>> answer\` and \`# <<< answer\` lines.

    bash sh/sh07.sh

Needs bash, awk, sed, grep, find, xargs and jq (WSL works on Windows).

## Read this code (read-code/)

rc01 to rc10: each file has the buggy version, the fix and the tests that show
both. Read the task on the workbook page and find the problem before you open
the file.

    pytest -q -rA read-code/rc03.py
    bash read-code/rc01.sh

All data is made up. Nothing here needs a network connection, a cloud account
or Docker.

Files: ${files} (plus this README).
`;

/** name -> file text, for every download. */
export function generate() {
  const out = {};
  const py = readdirSync(join(RUNS, "py")).filter((f) => f.endsWith(".py")).sort();
  const sh = readdirSync(join(RUNS, "sh")).filter((f) => f.endsWith(".sh")).sort();
  for (const f of py) {
    const src = read(join(RUNS, "py", f));
    if (f.startsWith("rc")) out[`read-code/${f}`] = src;
    else out[`py/${f}`] = pyStarter(src);
  }
  for (const f of sh) {
    const src = read(join(RUNS, "sh", f));
    if (f.startsWith("rc")) out[`read-code/${f}`] = src;
    else out[`sh/${f}`] = shStarter(src);
  }
  out["README.md"] = README(Object.keys(out).length);
  return Object.fromEntries(Object.entries(out).sort(([x], [y]) => (x < y ? -1 : 1)));
}

/** Every file under a folder, as relative path -> Buffer. */
export function onDisk(dir = OUT_DIR) {
  const out = {};
  const walk = (d, rel) => { for (const e of readdirSync(d, { withFileTypes: true })) { const r = rel ? `${rel}/${e.name}` : e.name; if (e.isDirectory()) walk(join(d, e.name), r); else out[r] = readFileSync(join(d, e.name)); } };
  if (existsSync(dir)) walk(dir, "");
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href && process.argv.includes("--write")) {
  rmSync(OUT_DIR, { recursive: true, force: true });
  const files = generate();
  for (const [name, text] of Object.entries(files)) { const p = join(OUT_DIR, name); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, text); }
  console.log(`wrote ${Object.keys(files).length} files to public/downloads/prep/senior-platform`);
}
