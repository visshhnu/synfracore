// Kubernetes & OpenShift prep workbook gate (Phase 10, 2026-12-22). Run with:
//   npm run test:prep-k8s-openshift   (self-test: node scripts/test-prep-k8s-openshift.mjs --self-test)
//
// Owner rule (2026-12-22): runs come first, and a "Run by …" label exists
// only where a run record does. This gate checks the records themselves;
// check:prep checks that the page matches them.
//
// 1. EVERY BUILD: each snapshot task (runs/build/*.sh: bash/awk on the
//    downloadable files, no cluster) is executed in a fresh temp folder and
//    its output must equal runs/build-records.json byte for byte.
// 2. RUN ONCE: every kind script (runs/kind/*.sh) has a record in
//    runs/kind-records.json with exit 0, a non-empty output, and the SHA-256
//    and text of exactly the script on disk. Editing a script without a new
//    run fails. Error text in an output fails unless the task exists to show
//    that error (EXPECTED_ERRORS).
// 3. YAML: every YAML heredoc parses (package `yaml`) and has a record in
//    runs/dry-run-records.json from `kubectl apply --dry-run=server` on the
//    same cluster, with exit 0 and the SHA-256 of that exact YAML.
// 4. bash -n passes for every script.
// 5. The workbook shows every kind and build task, run-verified, and no
//    other task claims a run.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { parseAllDocuments } from "yaml";
import { BUILD_DIR, BUILD_RECORDS, DRY_RUN_RECORDS, KIND_DIR, KIND_RECORDS, ROOT, findBash, readRecords, readScript, runBuildTask, scriptsIn, sha, yamlBlocks } from "./prep/k8s-openshift-runs.mjs";

const require = createRequire(import.meta.url);

/** Tasks whose whole point is an error message: the text they must show. */
export const EXPECTED_ERRORS = {
  s07: /exceeded quota/,
  x03: /forbidden|violates PodSecurity/,
  x05: /denied|use a pinned image tag/,
  t02: /NotFound|not found/,
  t04: /couldn't find key/,
  t05: /Readiness probe failed/,
  t06: /executable file not found/,
  o01: /disruption budget/,
  g02: /UPGRADE FAILED|rollback/,
};
const ERROR_RE = /Error from server|^error:|\berror: |Unable to connect|the server doesn't have a resource type|no matches for kind/im;
const yamlError = (text) => { for (const d of parseAllDocuments(text)) if (d.errors.length) return d.errors[0].message.split("\n")[0]; return null; };

/** Pure: problems in one set of records against the scripts on disk. */
export function recordProblems({ kindScripts, kindRecords, dryRecords }) {
  const out = [];
  for (const [id, script] of Object.entries(kindScripts)) {
    const r = kindRecords[id];
    if (!r) { out.push(`kind/${id}: no run record`); continue; }
    if (r.exit !== 0) out.push(`kind/${id}: run record exited ${r.exit}`);
    if (r.sha !== sha(script) || r.command !== script) out.push(`kind/${id}: the script changed since its run (sha mismatch): run it again`);
    if (!r.output?.trim()) out.push(`kind/${id}: run record has no output`);
    if (!r.engine || !/^\d{4}-\d{2}-\d{2}$/.test(r.date ?? "")) out.push(`kind/${id}: run record needs an engine and an ISO date`);
    const expected = EXPECTED_ERRORS[id];
    if (expected && !expected.test(r.output ?? "")) out.push(`kind/${id}: the error this task exists to show is missing from its output`);
    if (!expected && ERROR_RE.test(r.output ?? "")) out.push(`kind/${id}: output contains error text: ${(r.output.match(ERROR_RE) ?? [""])[0]}`);
    yamlBlocks(script).forEach((y, n) => {
      const key = `${id}#${n + 1}`, d = dryRecords[key];
      const pe = yamlError(y);
      if (pe) out.push(`kind/${key}: YAML does not parse: ${pe}`);
      if (!d) out.push(`kind/${key}: no kubectl apply --dry-run=server record`);
      else {
        if (d.sha !== sha(y)) out.push(`kind/${key}: YAML changed since its server dry run`);
        if (d.exit !== 0 || !/\(server dry run\)/.test(d.output ?? "")) out.push(`kind/${key}: kubectl apply --dry-run=server failed`);
      }
    });
  }
  for (const id of Object.keys(kindRecords)) if (!(id in kindScripts)) out.push(`kind/${id}: record without a script`);
  return out;
}

function loadWorkbook() {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-k8s-wb-"));
  try {
    const r = buildSync({ entryPoints: [join(ROOT, "lib/data/prep/k8s-openshift/index.ts")], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    return require(join(dir, "m.cjs")).k8sOpenshift;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

/** Pure: the workbook shows every recorded task as run, and nothing else as run. */
export function workbookProblems(wb, kindIds, buildIds) {
  const out = [];
  const items = new Map(wb.sections.flatMap((s) => s.items).map((i) => [i.id, i]));
  for (const id of [...kindIds.filter((i) => i !== "setup"), ...buildIds]) {
    const i = items.get(id);
    if (!i || i.type !== "task") out.push(`${id}: has a run script but no task in the workbook`);
    else if (i.verification?.status !== "run-verified") out.push(`${id}: has a run but the page does not show it as run`);
  }
  for (const i of items.values()) if (i.verification?.status === "run-verified" && !kindIds.includes(i.id) && !buildIds.includes(i.id)) out.push(`${i.id}: shown as run but has no run script`);
  return out;
}

async function main() {
  const problems = [];
  const bash = findBash();
  const kindIds = scriptsIn(KIND_DIR), buildIds = scriptsIn(BUILD_DIR);
  const kindScripts = Object.fromEntries(kindIds.map((id) => [id, readScript(KIND_DIR, id)]));
  problems.push(...recordProblems({ kindScripts, kindRecords: readRecords(KIND_RECORDS), dryRecords: readRecords(DRY_RUN_RECORDS) }));

  const buildRecords = readRecords(BUILD_RECORDS);
  for (const id of buildIds) {
    const command = readScript(BUILD_DIR, id), r = buildRecords[id];
    if (!r) { problems.push(`build/${id}: no record`); continue; }
    if (r.sha !== sha(command) || r.command !== command) problems.push(`build/${id}: script changed: run --build again`);
    const now = await runBuildTask(id, command, bash);
    if (now.code !== 0) problems.push(`build/${id}: exited ${now.code}`);
    if (now.output !== r.output) problems.push(`build/${id}: output differs from the stored record`);
  }
  for (const [dir, ids] of [[KIND_DIR, kindIds], [BUILD_DIR, buildIds]]) for (const id of ids) {
    const r = spawnSync(bash, ["-n", join(dir, `${id}.sh`)], { encoding: "utf8" });
    if (r.status !== 0) problems.push(`${id}.sh: bash -n failed: ${r.stderr.trim().split("\n")[0]}`);
  }
  problems.push(...workbookProblems(loadWorkbook(), kindIds, buildIds));

  const n = kindIds.length + buildIds.length;
  if (problems.length) { console.log(`test:prep-k8s-openshift — FAIL, ${problems.length} problem(s):`); for (const p of problems) console.log(`  - ${p}`); process.exit(1); }
  console.log(`test:prep-k8s-openshift — OK: ${buildIds.length} snapshot task(s) re-run byte for byte; ${kindIds.length} kind run record(s) match their scripts; ${Object.keys(readRecords(DRY_RUN_RECORDS)).length} YAML block(s) passed kubectl apply --dry-run=server; bash -n on ${n} script(s).`);
}

function selfTest() {
  let fail = 0;
  const hit = (name, probs, needle) => { if (!probs.some((p) => p.includes(needle))) { fail++; console.log(`  FAIL: ${name} — not caught`); } };
  const script = "kubectl apply -f - <<'YAML'\nkind: Pod\nYAML\necho done";
  const y = yamlBlocks(script)[0];
  const good = { sha: sha(script), command: script, output: "done", exit: 0, engine: "Kubernetes v1 (kind)", date: "2026-12-22" };
  const dry = { "a01#1": { sha: sha(y), exit: 0, output: "pod/x created (server dry run)" } };
  const base = { kindScripts: { a01: script }, kindRecords: { a01: good }, dryRecords: dry };
  if (recordProblems(base).length) { fail++; console.log("  FAIL: a clean record is flagged"); }
  hit("missing record", recordProblems({ ...base, kindRecords: {} }), "no run record");
  hit("failed run", recordProblems({ ...base, kindRecords: { a01: { ...good, exit: 2 } } }), "exited 2");
  hit("script edited after the run", recordProblems({ ...base, kindScripts: { a01: script + "\necho more" } }), "sha mismatch");
  hit("empty output", recordProblems({ ...base, kindRecords: { a01: { ...good, output: " " } } }), "no output");
  hit("missing date", recordProblems({ ...base, kindRecords: { a01: { ...good, date: "" } } }), "ISO date");
  hit("error text in output", recordProblems({ ...base, kindRecords: { a01: { ...good, output: "Error from server (NotFound)" } } }), "contains error text");
  hit("expected error missing", recordProblems({ ...base, kindScripts: { x03: script }, kindRecords: { x03: good }, dryRecords: { "x03#1": dry["a01#1"] } }), "error this task exists to show");
  hit("no dry-run record", recordProblems({ ...base, dryRecords: {} }), "dry-run=server record");
  hit("dry run failed", recordProblems({ ...base, dryRecords: { "a01#1": { ...dry["a01#1"], exit: 1 } } }), "dry-run=server failed");
  hit("YAML changed after dry run", recordProblems({ ...base, dryRecords: { "a01#1": { ...dry["a01#1"], sha: sha("x") } } }), "changed since its server dry run");
  const bad = "kubectl apply -f - <<'YAML'\nkind: [Pod\nYAML";
  hit("YAML that does not parse", recordProblems({ kindScripts: { a01: bad }, kindRecords: { a01: { ...good, sha: sha(bad), command: bad } }, dryRecords: { "a01#1": { ...dry["a01#1"], sha: sha(yamlBlocks(bad)[0]) } } }), "does not parse");
  hit("orphan record", recordProblems({ ...base, kindRecords: { ...base.kindRecords, zz: good } }), "record without a script");
  const wb = (status) => ({ sections: [{ items: [{ id: "a01", type: "task", verification: { status } }, { id: "q01", type: "qa", verification: { status: "author-reviewed" } }] }] });
  if (workbookProblems(wb("run-verified"), ["a01"], []).length) { fail++; console.log("  FAIL: a clean workbook is flagged"); }
  hit("recorded task not shown as run", workbookProblems(wb("code-reviewed"), ["a01"], []), "does not show it as run");
  hit("run claim without a script", workbookProblems(wb("run-verified"), [], []), "no run script");
  hit("script without a task", workbookProblems(wb("run-verified"), ["a01", "a02"], []), "no task in the workbook");
  console.log(fail ? `test:prep-k8s-openshift self-test — ${fail} FAIL` : "test:prep-k8s-openshift self-test — OK (17 cases)");
  if (fail) process.exit(1);
}

if (process.argv.includes("--self-test")) selfTest();
else await main();
