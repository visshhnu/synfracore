// SOC Analyst & Blue Team prep workbook gate (PREP13, 2026-12-25). Run with:
//   npm run test:prep-soc   (self-test: node scripts/test-prep-soc.mjs --self-test)
//
// Owner rules: no "run" label without a stored record; Sigma rules are
// "validated and converted (sigma-cli <version>), not run in a SIEM", and
// claim only the conversions that ran; SPL/KQL/ES|QL are reviewed against the
// docs, not executed; synthetic data only. Records are written by
// scripts/prep/soc-runs.mjs. This gate checks the records and the data;
// check:prep checks that the page text matches the records.
//
// 1. Build tasks (runs/build/*.py|*.sh) are RE-RUN here, every predeploy,
//    against freshly generated practice files; output must equal the record
//    byte for byte. No Python = fail.
// 2. The downloadable practice files equal scripts/prep/soc-data.mjs's
//    generate() byte for byte (same files, same bytes).
// 3. Sigma records: exit 0, the rule on disk (sha), the engine, an ISO date,
//    `check` equal to what the runner would run today, "0 issues" in the
//    output, and one conversion per target in `check` (no more, no less).
//    runs/scripts.json equals the rules on disk.
// 4. Synthetic data: every IPv4 address in the downloads and run files is in
//    192.0.2.0/24, 198.51.100.0/24 or 203.0.113.0/24; every IPv6 address in
//    2001:db8::/32; every domain is example.com/.net (or a named schema
//    identifier); the only SHA-256 in the indicator feed is the harmless lab
//    file's.
// 5. The page: run-verified exactly for the build tasks (bash label exactly
//    for .sh), validated exactly for Sigma records, each with a headline that
//    says "not run in a SIEM" and names KQL only when a Kusto conversion ran;
//    every code-reviewed query says "not executed".
import { readFileSync, readdirSync, mkdtempSync, rmSync, writeFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { BUILD_ENGINE, RECORDS, ROOT, RUNS, SCRIPTS, SIGMA_DIR, SIGMA_ENGINE, buildTasks, findPython, readRecords, readScript, runBuildTask, scriptsNow, sha, sigmaCheck, sigmaIds } from "./prep/soc-runs.mjs";
import { LAB_FILE_TEXT, OUT_DIR, generate } from "./prep/soc-data.mjs";

const require = createRequire(import.meta.url);
const ERROR_RE = /Traceback \(most recent|command not found|No such file or directory|^error:/im;
const iso = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? "");

/** Pure: build records against the scripts and a fresh run. */
export function buildRecordProblems(scripts, records, fresh) {
  const out = [];
  for (const [id, script] of Object.entries(scripts)) {
    const r = records[id];
    if (!r) { out.push(`build/${id}: no record (run --build)`); continue; }
    if (r.sha !== sha(script) || r.command !== script) out.push(`build/${id}: the script changed since its record: run --build`);
    if (r.exit !== 0) out.push(`build/${id}: record exited ${r.exit}`);
    if (r.engine !== BUILD_ENGINE || r.date !== "every build") out.push(`build/${id}: a build record must name the build engine and date "every build"`);
    if (!r.output?.trim()) out.push(`build/${id}: record has no output`);
    const f = fresh[id];
    if (f && f.code !== 0) out.push(`build/${id}: re-run exited ${f.code}`);
    if (f && f.output !== r.output) out.push(`build/${id}: re-run output differs from the record`);
    if (ERROR_RE.test(r.output ?? "")) out.push(`build/${id}: output contains error text`);
  }
  for (const id of Object.keys(records)) if (!(id in scripts)) out.push(`build/${id}: record without a script`);
  return out;
}

/** Pure: generated practice files against the files on disk (name -> Buffer). */
export function downloadProblems(generated, onDisk) {
  const out = [];
  for (const [name, buf] of Object.entries(generated)) {
    if (!onDisk[name]) out.push(`downloads/${name}: generated but missing from public/downloads/prep/soc`);
    else if (!Buffer.from(buf).equals(onDisk[name])) out.push(`downloads/${name}: differs from generate(): run node scripts/prep/soc-data.mjs`);
  }
  for (const name of Object.keys(onDisk)) if (!(name in generated)) out.push(`downloads/${name}: on disk but not generated`);
  return out;
}

/** Pure: Sigma records against the rules on disk. */
export function sigmaRecordProblems(rules, records) {
  const out = [];
  for (const [id, yml] of Object.entries(rules)) {
    const r = records[id];
    if (!r) { out.push(`sigma/${id}: no record (run --sigma)`); continue; }
    if (r.sha !== sha(yml) || r.command !== yml) out.push(`sigma/${id}: the rule changed since its record: run --sigma`);
    if (r.exit !== 0) out.push(`sigma/${id}: record exited ${r.exit}`);
    if (r.engine !== SIGMA_ENGINE || !iso(r.date)) out.push(`sigma/${id}: needs the sigma-cli engine string and an ISO date`);
    if (r.check !== sigmaCheck(yml)) out.push(`sigma/${id}: its check is not the one the runner uses for this rule`);
    if (!/Found 0 errors, 0 condition errors and 0 issues\./.test(r.output ?? "") || /issue=/.test(r.output ?? "")) out.push(`sigma/${id}: output does not show a clean sigma check (0 issues)`);
    const steps = (r.check ?? "").split(" && ");
    for (const step of steps) if (!(r.output ?? "").includes(`$ ${step}\n`)) out.push(`sigma/${id}: step "${step}" is in check but not in the output`);
    const ran = [...(r.output ?? "").matchAll(/^\$ (sigma [^\n]+)$/gm)].map((m) => m[1]);
    for (const s of ran) if (!steps.includes(s)) out.push(`sigma/${id}: the output shows a step that is not in check: ${s}`);
  }
  for (const id of Object.keys(records)) if (!(id in rules)) out.push(`sigma/${id}: record without a rule`);
  return out;
}

const DOC_V4 = [/^192\.0\.2\.\d+$/, /^198\.51\.100\.\d+$/, /^203\.0\.113\.\d+$/];
// Schema identifiers, not hosts anyone visits: CloudTrail's eventSource
// (<service>.amazonaws.com) and the Kubernetes audit apiVersion (audit.k8s.io).
const DOMAIN_ALLOW = [/(^|\.)example\.(com|net)$/, /\.amazonaws\.com$/, /^audit\.k8s\.io$/];
const TLD = "com|net|org|io|in|ae|sa|gov|edu|co|info|biz|xyz|ru|cn|uk|de|top|me|app|dev|cloud|site|online";
/** Pure: synthetic-data problems in one text. */
export function syntheticProblems(name, text) {
  const out = [];
  for (const m of text.matchAll(/(?<![\w.])(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?![\w.]*\d)/g)) {
    if (m.slice(1).some((x) => Number(x) > 255)) continue;
    if (!DOC_V4.some((re) => re.test(m[0]))) out.push(`${name}: IPv4 address outside the documentation ranges: ${m[0]}`);
  }
  for (const m of text.matchAll(/(?<![\w:.])[0-9a-f]{0,4}(?::[0-9a-f]{0,4}){2,7}(?![\w:])/gi)) {
    if (!/::|[a-f]/i.test(m[0])) continue; // times such as 03:21:40
    if (!/^2001:db8:/i.test(m[0])) out.push(`${name}: IPv6 address outside 2001:db8::/32: ${m[0]}`);
  }
  for (const m of text.matchAll(new RegExp(`(?<![\\w.@-])((?:[a-z0-9-]+\\.)+(?:${TLD}))(?![\\w-])`, "gi"))) {
    const d = m[1].toLowerCase();
    if (!DOMAIN_ALLOW.some((re) => re.test(d))) out.push(`${name}: domain that is not example.com/.net: ${d}`);
  }
  return out;
}
/** Pure: the indicator feed may hold one SHA-256 only, the harmless lab file's. */
export function hashProblems(iocs) {
  const want = sha(LAB_FILE_TEXT);
  return [...iocs.matchAll(/\b[0-9a-f]{64}\b/gi)].map((m) => m[0].toLowerCase()).filter((h) => h !== want).map((h) => `iocs.csv: SHA-256 ${h.slice(0, 12)}… is not the harmless lab file's hash`);
}

/** Pure: the page's claims against the records. */
export function workbookProblems(wb, buildExt, sigmaRecs) {
  const out = [];
  const items = new Map(wb.sections.flatMap((s) => s.items).map((i) => [i.id, i]));
  for (const [id, ext] of Object.entries(buildExt)) {
    const i = items.get(id);
    if (!i || i.type !== "task") { out.push(`${id}: has a build record but no task`); continue; }
    if (i.verification?.status !== "run-verified") out.push(`${id}: has a build record but shows "${i.verification?.status}"`);
    if ((i.solution?.[0]?.lang === "bash") !== (ext === "sh")) out.push(`${id}: the code label's language does not match ${id}.${ext}`);
  }
  for (const [id, r] of Object.entries(sigmaRecs)) {
    const i = items.get(id);
    if (!i || i.type !== "task") { out.push(`${id}: has a Sigma record but no task`); continue; }
    const v = i.verification ?? {};
    if (v.status !== "validated") { out.push(`${id}: has a Sigma record but shows "${v.status}"`); continue; }
    const h = v.headline ?? "";
    if (!/not run in a SIEM/i.test(h)) out.push(`${id}: the headline must say "not run in a SIEM"`);
    if (!h.includes(SIGMA_ENGINE.split(" (")[0])) out.push(`${id}: the headline must name the sigma-cli version`);
    const kusto = /-t kusto/.test(r.check ?? "");
    if (kusto !== /\bKQL\b/.test(h)) out.push(`${id}: the headline ${kusto ? "omits" : "claims"} a KQL conversion`);
    if (!kusto && !/Kusto conversion not supported by this backend/.test(h)) out.push(`${id}: SPL-only rules must say "Kusto conversion not supported by this backend"`);
  }
  for (const i of items.values()) {
    const v = i.verification ?? {};
    if (v.status === "run-verified" && !(i.id in buildExt)) out.push(`${i.id}: shown as run but has no build record`);
    if (v.status === "validated" && !(i.id in sigmaRecs)) out.push(`${i.id}: shown as validated but has no Sigma record`);
    if (v.headline !== undefined && v.status !== "validated") out.push(`${i.id}: a headline is only for validated items`);
    if (v.status === "code-reviewed" && !/not executed/.test(v.method ?? "")) out.push(`${i.id}: a reviewed query must say "not executed"`);
  }
  return out;
}

function loadWorkbook() {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-soc-wb-"));
  try {
    const r = buildSync({ entryPoints: [join(ROOT, "lib/data/prep/soc/index.ts")], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    return require(join(dir, "m.cjs")).soc;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

function filesUnder(dir, out = []) {
  for (const n of readdirSync(dir)) { const p = join(dir, n); if (statSync(p).isDirectory()) filesUnder(p, out); else out.push(p); }
  return out;
}

async function main() {
  const problems = [];
  const py = await findPython();
  if (!py) { console.log("test:prep-soc — FAIL: no Python 3 (python3, python or py -3) to re-run the build tasks"); process.exit(1); }
  const tasks = buildTasks();
  const scripts = Object.fromEntries(Object.entries(tasks).map(([id, t]) => [id, readScript(t.path)]));
  const fresh = {};
  for (const [id, t] of Object.entries(tasks)) fresh[id] = await runBuildTask(t, py);
  problems.push(...buildRecordProblems(scripts, readRecords(RECORDS.build), fresh));

  const onDisk = Object.fromEntries(readdirSync(OUT_DIR).map((n) => [n, readFileSync(join(OUT_DIR, n))]));
  problems.push(...downloadProblems(generate(), onDisk));

  const rules = Object.fromEntries(sigmaIds().map((id) => [id, readScript(join(SIGMA_DIR, `${id}.yml`))]));
  const sigmaRecs = readRecords(RECORDS.sigma);
  problems.push(...sigmaRecordProblems(rules, sigmaRecs));
  if (JSON.stringify(scriptsNow()) !== JSON.stringify(JSON.parse(readFileSync(SCRIPTS, "utf8")))) problems.push("runs/scripts.json differs from runs/sigma/*.yml: run `node scripts/prep/soc-runs.mjs --scripts`");

  const scanned = [...filesUnder(OUT_DIR), ...filesUnder(RUNS)].filter((f) => !f.endsWith(".pcap"));
  for (const f of scanned) problems.push(...syntheticProblems(f.slice(ROOT.length + 1).replace(/\\/g, "/"), readFileSync(f, "utf8")));
  problems.push(...hashProblems(onDisk["iocs.csv"]?.toString("utf8") ?? ""));

  problems.push(...workbookProblems(loadWorkbook(), Object.fromEntries(Object.entries(tasks).map(([id, t]) => [id, t.ext])), sigmaRecs));

  if (problems.length) { console.log(`test:prep-soc — FAIL, ${problems.length} problem(s):`); for (const p of problems) console.log(`  - ${p}`); process.exit(1); }
  console.log(`test:prep-soc — OK: ${Object.keys(tasks).length} build task(s) re-run, output identical to the records; ${Object.keys(onDisk).length} practice files identical to generate(); ${Object.keys(rules).length} Sigma record(s) clean (validated and converted, not run in a SIEM); synthetic-data rule on ${scanned.length} file(s); the page claims exactly these.`);
}

function selfTest() {
  let fail = 0;
  const hit = (name, probs, needle) => { if (!probs.some((p) => p.includes(needle))) { fail++; console.log(`  FAIL: ${name} — not caught`); } };
  const clean = (name, probs) => { if (probs.length) { fail++; console.log(`  FAIL: ${name} — flagged: ${probs[0]}`); } };
  const py = "print(1)";
  const b = { sha: sha(py), command: py, output: "1", exit: 0, engine: BUILD_ENGINE, date: "every build" };
  const ok = { l03: { code: 0, output: "1" } };
  clean("clean build record", buildRecordProblems({ l03: py }, { l03: b }, ok));
  hit("build: no record", buildRecordProblems({ l03: py }, {}, ok), "no record");
  hit("build: script edited", buildRecordProblems({ l03: py + "\n" }, { l03: b }, ok), "changed since");
  hit("build: re-run differs", buildRecordProblems({ l03: py }, { l03: b }, { l03: { code: 0, output: "2" } }), "differs");
  hit("build: re-run fails", buildRecordProblems({ l03: py }, { l03: b }, { l03: { code: 1, output: "1" } }), "re-run exited 1");
  hit("build: dated", buildRecordProblems({ l03: py }, { l03: { ...b, date: "2026-12-25" } }, ok), "every build");
  hit("build: orphan record", buildRecordProblems({}, { l03: b }, {}), "record without a script");
  const g = { "a.csv": Buffer.from("x\n") };
  clean("clean downloads", downloadProblems(g, { "a.csv": Buffer.from("x\n") }));
  hit("download edited", downloadProblems(g, { "a.csv": Buffer.from("y\n") }), "differs");
  hit("download missing", downloadProblems(g, {}), "missing");
  hit("stray download", downloadProblems(g, { "a.csv": Buffer.from("x\n"), "b.csv": Buffer.from("") }), "not generated");
  const yml = "title: Windows Security event log cleared\nlogsource:\n  product: windows\n  service: security\ndetection:\n  sel:\n    EventID: 1102\n  condition: sel";
  const check = sigmaCheck(yml);
  const outOk = check.split(" && ").map((s) => `$ ${s}\n${s.startsWith("sigma check") ? "Found 0 errors, 0 condition errors and 0 issues." : "q"}`).join("\n");
  const s = { sha: sha(yml), command: yml, output: outOk, exit: 0, engine: SIGMA_ENGINE, date: "2026-12-25", check };
  clean("clean sigma record", sigmaRecordProblems({ sq11: yml }, { sq11: s }));
  hit("sigma: rule edited", sigmaRecordProblems({ sq11: yml + "\nlevel: high" }, { sq11: s }), "changed since");
  hit("sigma: issues", sigmaRecordProblems({ sq11: yml }, { sq11: { ...s, output: outOk.replace("0 issues", "1 issues") + "\nissue=x" } }), "0 issues");
  hit("sigma: claimed Kusto step", sigmaRecordProblems({ sq11: yml }, { sq11: { ...s, check: check + " && sigma convert -t kusto -p microsoft_xdr x.yml" } }), "not the one the runner uses");
  hit("sigma: unlisted step in output", sigmaRecordProblems({ sq11: yml }, { sq11: { ...s, output: outOk + "\n$ sigma convert -t kusto x.yml\nq" } }), "not in check");
  hit("sigma: no date", sigmaRecordProblems({ sq11: yml }, { sq11: { ...s, date: "today" } }), "ISO date");
  // Synthetic data (documentation addresses written in pieces so this file holds none of its own).
  const v4 = (a, b2, c, d) => [a, b2, c, d].join(".");
  clean("documentation addresses", syntheticProblems("t", `${v4(192, 0, 2, 5)} ${v4(203, 0, 113, 45)} 2001:db8::1 03:21:40 v3.1.0 files.example.net`));
  hit("real IPv4", syntheticProblems("t", `src ${v4(8, 8, 8, 8)}`), "outside the documentation ranges");
  hit("real IPv6", syntheticProblems("t", "dst 2606:4700::1111"), "outside 2001:db8");
  hit("real domain", syntheticProblems("t", "GET http://contoso.com/a"), "not example.com");
  clean("schema identifiers", syntheticProblems("t", "s3.amazonaws.com audit.k8s.io/v1"));
  clean("lab hash", hashProblems(`hash,${sha(LAB_FILE_TEXT)},high`));
  hit("other hash", hashProblems(`hash,${"a".repeat(64)},high`), "not the harmless");
  const task = (id, status, extra = {}) => ({ id, type: "task", solution: [{ lang: "python", code: "x" }], verification: { status, method: "m", ...extra } });
  const wb = (...items) => ({ sections: [{ items }] });
  const rec = { check: "sigma check a.yml && sigma convert -t splunk -p splunk_windows a.yml" };
  const recK = { check: rec.check + " && sigma convert -t kusto -p microsoft_xdr a.yml" };
  const spl = "Validated and converted to SPL (sigma-cli 3.1.0); Kusto conversion not supported by this backend. Not run in a SIEM.";
  clean("clean page", workbookProblems(wb(task("l04", "run-verified"), task("sq11", "validated", { headline: spl })), { l04: "py" }, { sq11: rec }));
  hit("build task not run-verified", workbookProblems(wb(task("l04", "code-reviewed", { method: "not executed" })), { l04: "py" }, {}), 'shows "code-reviewed"');
  hit("bash task labelled python", workbookProblems(wb(task("l03", "run-verified")), { l03: "sh" }, {}), "language does not match");
  hit("KQL claimed without Kusto", workbookProblems(wb(task("sq11", "validated", { headline: "Validated and converted to SPL and KQL (sigma-cli 3.1.0), not run in a SIEM." })), {}, { sq11: rec }), "claims a KQL");
  hit("KQL omitted", workbookProblems(wb(task("sq09", "validated", { headline: spl })), {}, { sq09: recK }), "omits a KQL");
  hit("SIEM run implied", workbookProblems(wb(task("sq11", "validated", { headline: "Validated and converted to SPL (sigma-cli 3.1.0); Kusto conversion not supported by this backend." })), {}, { sq11: rec }), "not run in a SIEM");
  hit("stray validation", workbookProblems(wb(task("sq99", "validated", { headline: spl })), {}, {}), "no Sigma record");
  hit("stray run", workbookProblems(wb({ id: "f01", type: "qa", verification: { status: "run-verified" } }), {}, {}), "no build record");
  hit("query not saying not executed", workbookProblems(wb(task("sq04", "code-reviewed", { method: "Reviewed against docs." })), {}, {}), "not executed");
  console.log(fail ? `test:prep-soc self-test — ${fail} FAIL` : "test:prep-soc self-test — OK (34 cases)");
  if (fail) process.exit(1);
}

if (process.argv.includes("--self-test")) selfTest();
else await main();
