// PRAC1 C4: output fixtures for the code questions in the TypeScript and
// Node.js practice sets (lib/data/practice/sets/typescript-practice.ts and
// nodejs-practice.ts).
//
// Every question whose answer depends on what code prints, or on what the
// TypeScript compiler reports, has a snippet under
// scripts/fixtures/practice-code/<set>/ and an entry in that folder's
// manifest.json:
//
//   "ts-21":   { "check": "ts-21.ts", "options": { ... }, "answer": "..." }
//   "ts-40":   { "emit":  "ts-40.ts", "options": { ... }, "answer": "..." }
//   "ts-55":   { "run":   "ts-55.ts", "options": { ... }, "answer": "..." }
//   "ts-60":   { "init":  true, "answer": "..." }
//   "node-21": { "run":   "node-21.mjs", "args": [], "answer": "..." }
//
//   check  type-check with the repo's own typescript package (the version
//          package-lock.json pins); output = one line per diagnostic, or
//          "no errors" ("line N TSxxxx: message"; "file:N" when the
//          snippet has several files).            -> <id>.tsc.out
//   emit   compile and capture the emitted JavaScript. -> <id>.tsc.out
//   init   the tsconfig.json that `tsc --init` writes (comments removed).
//                                                      -> <id>.tsc.out
//   run    (.ts: transpile first) run with the current Node; output =
//          stdout, then Error message lines from stderr (paths, pids and
//          stack frames removed; Node runtime warning lines such as
//          ExperimentalWarning and the "(Use `node --trace-warnings ...`)"
//          hint dropped), then "exit N" if non-zero.
//          "raw": true runs a .ts file as-is (Node's own type stripping).
//                                                      -> <id>.node22.out
//                                                         <id>.node24.out
//
// Default mode (predeploy): re-run every snippet and fail if any output
// differs from its stored fixture, if a question's correct option is no
// longer exactly its manifest "answer", or if a fixture file is missing or
// orphaned. Node outputs are compared on Node 22 (.nvmrc) and Node 24;
// on any other major the run step is reported as skipped, the rest still
// runs. Run predeploy on both majors before merging (OPS-GUIDE §9 PRAC1).
//
// --write: regenerate the fixtures for the current Node major (and the tsc
// fixtures). Each run snippet is executed three times and must print the
// same thing every time. Never run at test time; review the diff.
//
// Self-tests (in memory) run first: answer edits, changed or missing
// fixtures, orphan files and stderr normalisation must all be caught.
//
// Run with: npm run check:practice-code   (--write to regenerate)

import { readFileSync, writeFileSync, existsSync, readdirSync, mkdtempSync, rmSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const ROOT = process.cwd();
const FIX = join(ROOT, "scripts/fixtures/practice-code");
const SETS = {
  typescript: "lib/data/practice/sets/typescript-practice.ts",
  nodejs: "lib/data/practice/sets/nodejs-practice.ts",
};
const WRITE = process.argv.includes("--write");
const MAJOR = Number(process.versions.node.split(".")[0]);
const NODE_MAJORS = [22, 24];
const RUN_NODE = NODE_MAJORS.includes(MAJOR);

function loadSet(file) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-pc-"));
  try {
    const r = buildSync({ entryPoints: [join(ROOT, file)], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    const mod = require(join(dir, "m.cjs"));
    return mod[Object.keys(mod).find((k) => k !== "__esModule")];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function compilerOptions(json, base) {
  const r = ts.convertCompilerOptionsFromJson(json ?? {}, base);
  if (r.errors.length) throw new Error(ts.flattenDiagnosticMessageText(r.errors[0].messageText, " "));
  return r.options;
}

// Defaults for check/emit: strict, modern target, no @types, no files on disk
// outside the snippet's own folder.
const DEFAULTS = { strict: true, target: "es2022", module: "esnext", moduleResolution: "bundler", types: [], skipLibCheck: true, moduleDetection: "force" };

// Lib .d.ts files are parsed once and shared by every snippet's program.
const libCache = new Map();
function program(dir, files, json) {
  const options = compilerOptions({ ...DEFAULTS, ...json }, dir);
  const host = ts.createCompilerHost(options);
  const get = host.getSourceFile.bind(host);
  host.getSourceFile = (name, lang, ...rest) => {
    if (!name.includes("node_modules")) return get(name, lang, ...rest);
    const key = name + "|" + JSON.stringify(lang);
    if (!libCache.has(key)) libCache.set(key, get(name, lang, ...rest));
    return libCache.get(key);
  };
  return ts.createProgram(files.map((f) => join(dir, f)), options, host);
}

function diagLines(prog, single) {
  const diags = ts.getPreEmitDiagnostics(prog).filter((d) => !d.file || !d.file.fileName.includes("node_modules"));
  if (!diags.length) return "no errors";
  return diags
    .map((d) => {
      const n = d.file ? d.file.getLineAndCharacterOfPosition(d.start).line + 1 : 0;
      const where = !d.file ? "-" : single ? `line ${n}` : `${basename(d.file.fileName)}:${n}`;
      return `${where} TS${d.code}: ${ts.flattenDiagnosticMessageText(d.messageText, " ").replace(/\s+/g, " ")}`;
    })
    .join("\n");
}

function tscOutput(dir, e) {
  if (e.init) {
    const tmp = mkdtempSync(join(tmpdir(), "synfracore-tsinit-"));
    try {
      const r = spawnSync(process.execPath, [require.resolve("typescript/bin/tsc"), "--init"], { cwd: tmp, encoding: "utf8" });
      if (r.status !== 0) throw new Error("tsc --init failed: " + r.stderr);
      const text = readFileSync(join(tmp, "tsconfig.json"), "utf8");
      return text
        .split(/\r?\n/)
        .map((l) => l.replace(/\s*\/\/.*$/, "").trimEnd())
        .filter((l) => l.trim() && !/^\s*\/\*.*\*\/\s*$/.test(l))
        .join("\n");
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  }
  const files = [].concat(e.check ?? e.emit);
  const prog = program(dir, files, { ...e.options, ...(e.emit ? { noEmit: false } : { noEmit: true }) });
  if (e.check) return diagLines(prog, files.length === 1);
  const out = [];
  const res = prog.emit(undefined, (name, text) => {
    if (/\.(m|c)?js$/.test(name)) out.push(text.replace(/\r\n/g, "\n").trimEnd());
  });
  const d = diagLines(prog, files.length === 1);
  if (d !== "no errors") out.push("// diagnostics:\n" + d);
  if (res.emitSkipped) out.push("// emit skipped");
  return out.join("\n");
}

// Node runtime warnings are not part of a snippet's output: whether one
// prints, and its wording, differs between Node versions (MockTimers'
// ExperimentalWarning prints on 22, not on 24). Same rule as
// PREP-WORKBOOK-METHOD §4 rule 6: normalise only what the runtime prints
// differently. No answer may depend on a warning line.
const RUNTIME_WARNING = [
  /^\(node(:\d+)?\) (\[\w+\] )?\w*Warning\b/, // (node:123) ExperimentalWarning: …, (node:1) [DEP0005] DeprecationWarning: …
  /^\w*Warning: /, // Warning: Detected unsettled top-level await …
  /^\(Use `node --trace-(warnings|deprecation) /,
];
function isRuntimeWarning(line) {
  return RUNTIME_WARNING.some((re) => re.test(line));
}

function normalizeStderr(text, dirs) {
  const keep = [];
  for (let line of text.split(/\r?\n/)) {
    if (isRuntimeWarning(line)) continue;
    // file URLs first (file:///C:/x on Windows, file:///home/x on Linux), then bare paths
    for (const d of dirs) line = line.split(pathToFileURL(d).href).join("file:///<dir>").split(d).join("<dir>").split(d.replace(/\\/g, "/")).join("<dir>");
    line = line.replace(/\(node:\d+\)/, "(node)");
    if (/^\s+at /.test(line)) continue;
    if (/^(\w*Error|\w*Exception)\b.*:/.test(line) || /^\w*Error \[\w+\]/.test(line)) keep.push(line.trimEnd());
  }
  return keep.join("\n");
}

// stdout, then the kept stderr lines, then "exit N" when non-zero.
function runOutput(stdout, stderr, status, dirs) {
  const parts = [stdout.replace(/\r\n/g, "\n").trimEnd()];
  const err = normalizeStderr(stderr, dirs);
  if (err) parts.push(err);
  if (status !== 0) parts.push(`exit ${status}`);
  return parts.filter((p) => p !== "").join("\n");
}

function runOnce(dir, e) {
  let file = join(dir, e.run);
  let tmp = null;
  if (/\.(m|c)?ts$/.test(e.run) && !e.raw) {
    tmp = mkdtempSync(join(tmpdir(), "synfracore-tsrun-"));
    const src = readFileSync(file, "utf8");
    const options = compilerOptions({ ...DEFAULTS, ...e.options }, dir);
    const js = ts.transpileModule(src, { compilerOptions: options, fileName: basename(file) }).outputText;
    const ext = e.run.endsWith(".cts") ? ".cjs" : ".mjs";
    file = join(tmp, basename(e.run).replace(/\.(m|c)?ts$/, ext));
    writeFileSync(file, js);
  }
  try {
    const r = spawnSync(process.execPath, [...(e.nodeArgs ?? []), file, ...(e.args ?? [])], {
      cwd: dirname(file),
      encoding: "utf8",
      timeout: 15000,
      env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, TEMP: process.env.TEMP, TMP: process.env.TMP, NO_COLOR: "1", ...(e.env ?? {}) },
    });
    if (r.error) throw r.error;
    return runOutput(r.stdout, r.stderr, r.status, [dirname(file), dir, ROOT, tmpdir()]);
  } finally {
    if (tmp) rmSync(tmp, { recursive: true, force: true });
  }
}

// ── pure checks (also exercised by the self-tests below) ──
function answerFailure(id, q, e) {
  if (!q) return `${id}: no such question in its set`;
  const got = q.options[q.correct];
  return got === e.answer ? null : `${id}: correct option is "${got}", manifest answer is "${e.answer}"`;
}
function outputFailure(id, name, stored, actual) {
  if (stored === null) return `${id}: fixture ${name} missing`;
  const want = stored.replace(/\r\n/g, "\n").replace(/\n$/, "");
  return want === actual ? null : `${id}: output changed (${name})\n    want: ${JSON.stringify(want)}\n    got:  ${JSON.stringify(actual)}`;
}
function orphans(files, expected) {
  return files.filter((f) => !expected.has(f));
}

// In-memory self-tests: every rule must catch a planted fault.
function selfTest() {
  const q = { options: ["a", "b", "c", "d"], correct: 2 };
  const cases = [
    ["answer matches", answerFailure("x", q, { answer: "c" }) === null],
    ["answer edited in the set", answerFailure("x", q, { answer: "b" }) !== null],
    ["question removed from the set", answerFailure("x", undefined, { answer: "c" }) !== null],
    ["output equal (CRLF and final newline ignored)", outputFailure("x", "x.out", "1\r\n2\n", "1\n2") === null],
    ["output changed", outputFailure("x", "x.out", "1\n2\n", "1\n3") !== null],
    ["fixture file missing", outputFailure("x", "x.out", null, "1") !== null],
    ["orphan file found", orphans(["manifest.json", "a.out", "stray.txt"], new Set(["manifest.json", "a.out"])).join() === "stray.txt"],
    ["stderr: stack frames and Node trailer dropped, message kept",
      normalizeStderr("file:///X/a.mjs:1\nthrow e;\n^\n\nError: boom\n    at f (file:///X/a.mjs:1:7)\n\nNode.js v24.0.0", ["X"]) === "Error: boom"],
    ["stderr: pid and path normalised in errors",
      normalizeStderr("Error: (node:4242) at /srv/app/x.js", ["/srv/app"]) === "Error: (node) at <dir>/x.js"],
    ["run with a runtime warning equals the run without it",
      runOutput("before\nfired\nafter\n", "(node:5150) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time\n(Use `node --trace-warnings ...` to show where the warning was created)\n", 0, [])
        === runOutput("before\nfired\nafter\n", "", 0, [])
        && runOutput("before\nfired\nafter\n", "", 0, []) === "before\nfired\nafter"],
    ["warnings dropped, error line and exit code kept",
      runOutput("", "(node:7) MaxListenersExceededWarning: Possible EventEmitter memory leak detected.\n(node:7) [DEP0005] DeprecationWarning: Buffer() is deprecated\n(Use `node --trace-deprecation ...` to show where the warning was created)\nWarning: Detected unsettled top-level await at file:///x.mjs:1\nTypeError: boom\n    at f (x.mjs:1:1)\n", 13, [])
        === "TypeError: boom\nexit 13"],
    ["stderr: file URL normalised", normalizeStderr("TypeError [ERR_X]: Module \"" + pathToFileURL(join(tmpdir(), "q")).href + "/c.json\" bad", [join(tmpdir(), "q")]) === "TypeError [ERR_X]: Module \"file:///<dir>/c.json\" bad"],
  ];
  const bad = cases.filter(([, ok]) => !ok).map(([n]) => n);
  if (bad.length) {
    console.error("check:practice-code self-test FAILED: " + bad.join("; "));
    process.exit(1);
  }
  return cases.length;
}
const SELF_TESTS = selfTest();

let failures = 0;
const fail = (m) => {
  failures++;
  console.error("  FAIL " + m);
};
let checked = 0, skipped = 0, written = 0;

for (const [setDir, setFile] of Object.entries(SETS)) {
  const dir = join(FIX, setDir);
  const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
  const set = loadSet(setFile);
  const byId = new Map(set.questions.map((q) => [q.id, q]));
  const expectedFiles = new Set(["manifest.json", "README.md"]);
  console.log(`${set.slug}: ${Object.keys(manifest).length} code questions (typescript ${ts.version}, node ${process.versions.node})`);

  for (const [id, e] of Object.entries(manifest)) {
    const q = byId.get(id);
    const af = answerFailure(id, q, e);
    if (af) fail(af);
    if (!q) continue;
    for (const f of [].concat(e.check ?? e.emit ?? e.run ?? [])) {
      expectedFiles.add(f.split("/")[0]);
      if (!existsSync(join(dir, f))) fail(`${id}: snippet ${f} missing`);
    }
    const isNodeRun = Boolean(e.run);
    const outs = isNodeRun ? NODE_MAJORS.map((m) => `${id}.node${m}.out`) : [`${id}.tsc.out`];
    outs.forEach((o) => expectedFiles.add(o));

    let actual;
    try {
      if (isNodeRun) {
        if (!RUN_NODE) { skipped++; }
        else {
          actual = runOnce(dir, e);
          if (WRITE) for (let i = 0; i < 2; i++) if (runOnce(dir, e) !== actual) fail(`${id}: output differs between runs (not deterministic)`);
        }
      } else actual = tscOutput(dir, e);
    } catch (err) {
      fail(`${id}: ${err.message}`);
      continue;
    }
    if (actual === undefined) {
      for (const o of outs) if (!existsSync(join(dir, o))) fail(`${id}: fixture ${o} missing`);
      continue;
    }
    const outFile = join(dir, isNodeRun ? `${id}.node${MAJOR}.out` : `${id}.tsc.out`);
    if (WRITE) {
      const prev = existsSync(outFile) ? readFileSync(outFile, "utf8") : null;
      if (prev !== actual + "\n") { writeFileSync(outFile, actual + "\n"); written++; }
    } else {
      const of = outputFailure(id, basename(outFile), existsSync(outFile) ? readFileSync(outFile, "utf8") : null, actual);
      if (of) fail(of);
    }
    for (const o of outs) if (!WRITE && !existsSync(join(dir, o))) fail(`${id}: fixture ${o} missing`);
    checked++;
  }
  for (const f of orphans(readdirSync(dir), expectedFiles)) fail(`${setDir}/${f}: not referenced by manifest.json`);
}

if (!RUN_NODE) console.log(`  note: Node ${MAJOR} has no run fixtures (${NODE_MAJORS.join(", ")} only): ${skipped} run snippets skipped`);
if (WRITE) console.log(`  wrote ${written} fixture file(s)`);
if (failures) {
  console.error(`check:practice-code: ${failures} failure(s)`);
  process.exit(1);
}
console.log(`check:practice-code: OK (${checked} snippets checked${skipped ? `, ${skipped} skipped` : ""}; ${SELF_TESTS} self-tests)`);
