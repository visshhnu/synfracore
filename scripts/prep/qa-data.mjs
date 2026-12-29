// QA & Test Automation prep workbook (PREP16, 2026-12-29): the downloadable
// practice app. The downloads are the files in
// lib/data/prep/qa-automation/practice-app/ (the same files the stored runs
// used) plus the practice CI workflow shown in ci04
// (lib/data/prep/qa-automation/ci-workflow.ts). No generation, no randomness:
// test-prep-qa-automation checks public/downloads/prep/qa-automation equals
// generate() byte for byte.
//
//   node scripts/prep/qa-data.mjs --write   writes public/downloads/prep/qa-automation/
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { buildSync } from "esbuild";

const ROOT = process.cwd();
export const OUT_DIR = join(ROOT, "public/downloads/prep/qa-automation");
export const APP_DIR = join(ROOT, "lib/data/prep/qa-automation/practice-app");
export const APP_DOWNLOADS = ["server.mjs", "pricing.mjs", "playwright.config.ts", "package.json", "README.md"];
export const CI_FILE = "qa-ci-workflow.yml";
const require = createRequire(import.meta.url);

/** The practice CI workflow text from ci-workflow.ts. */
export function ciWorkflow() {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-qa-ci-"));
  try {
    const r = buildSync({ entryPoints: [join(ROOT, "lib/data/prep/qa-automation/ci-workflow.ts")], bundle: true, platform: "node", format: "cjs", write: false, logLevel: "silent" });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    return require(join(dir, "m.cjs")).CI_WORKFLOW_YML;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

/** name -> Buffer, LF line endings. */
export function generate() {
  const out = {};
  for (const f of APP_DOWNLOADS) out[f] = Buffer.from(readFileSync(join(APP_DIR, f), "utf8").replace(/\r\n/g, "\n"));
  out[CI_FILE] = Buffer.from(ciWorkflow());
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href && process.argv.includes("--write")) {
  rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(OUT_DIR, { recursive: true });
  for (const [name, buf] of Object.entries(generate())) writeFileSync(join(OUT_DIR, name), buf);
  for (const n of readdirSync(OUT_DIR)) console.log(`${n}\t${readFileSync(join(OUT_DIR, n)).length}`);
}
