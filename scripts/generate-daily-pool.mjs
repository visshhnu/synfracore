// Phase-D3 Part 1: builds the static question pool /daily reads from, at
// build time, out of the already-checked practice sets
// (lib/data/practice/sets/*.ts, guarded by validate:practice) — never from
// lib/data/quizzes.ts, which has no such checks. /daily has no backend and
// makes no AI calls: this file IS the data layer.
//
// Run with: node scripts/generate-daily-pool.mjs (wired into predeploy
// before test:daily, since the test reads this file's shape via the
// track map below, not the generated JSON itself).

import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-daily-pool-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

// Every real practice-set slug (minus its "-practice" suffix) must appear
// in exactly one of these lists — see TRACK_SET_NAMES below for the
// enforcement. "all" is not listed here; it's assembled from every set.
export const TRACK_SET_NAMES = {
  "tech-ai": ["ai-at-work", "ai-evals-llmops", "ai-rag-agents", "ml-fundamentals", "docker-dca", "prometheus-pca", "argo-capa", "prep-devops-mock", "prep-k8s-openshift-mock", "prep-cloud-mock", "prep-ai-devops-mock", "prep-ai-engineer-mock", "prep-qa-automation-mock", "prep-sre-mock", "prep-senior-platform-mock", "prep-soc-mock", "rhcsa-ex200", "nodejs", "typescript", "cybersecurity-level-1", "cybersecurity-level-2", "cybersecurity-level-3"],
  data: ["statistics", "prep-mis-mock", "prep-excel-vba-mock", "prep-data-engineer-mock"],
  healthcare: ["home-health-icd10", "oasis-poc", "prep-home-health-mock", "prep-hcc-em-mock"], // prep-hcc-em-mock: PREP17 launch (2027-01-01)
  "govt-exams": ["rrb-general-science", "ctet-cdp", "exam-strategy"],
  marketing: ["seo", "paid-ads-analytics", "content-email"],
};

export const TRACK_IDS = [...Object.keys(TRACK_SET_NAMES), "all"];

function setNameFromSlug(slug) {
  return slug.endsWith("-practice") ? slug.slice(0, -"-practice".length) : slug;
}

export function buildPool(practiceSets) {
  const byTrack = {};
  for (const track of Object.keys(TRACK_SET_NAMES)) byTrack[track] = [];
  byTrack.all = [];

  const assignedNames = new Set();
  const nameToTrack = new Map();
  for (const [track, names] of Object.entries(TRACK_SET_NAMES)) {
    for (const name of names) nameToTrack.set(name, track);
  }

  const unassigned = [];
  for (const set of practiceSets) {
    const name = setNameFromSlug(set.slug);
    const track = nameToTrack.get(name);
    if (!track) {
      unassigned.push(set.slug);
      continue;
    }
    assignedNames.add(name);

    for (const q of set.questions) {
      const entry = {
        id: q.id,
        question: q.question,
        options: q.options,
        correct: q.correct,
        explanation: q.explanation,
        setSlug: set.slug,
        setTitle: set.title,
        ...(q.fixedOptions ? { fixedOptions: true } : {}),
      };
      byTrack[track].push(entry);
      byTrack.all.push(entry);
    }
  }

  return { byTrack, unassigned };
}

function main() {
  const { practiceSets } = loadModule(join(ROOT, "lib/data/practice/index.ts"));
  const { byTrack, unassigned } = buildPool(practiceSets);

  if (unassigned.length > 0) {
    console.error("generate:daily-pool — FAIL: the following practice set(s) aren't assigned to any daily-quiz track:");
    for (const s of unassigned) console.error(`  - ${s}`);
    console.error("\nAdd it to TRACK_SET_NAMES in scripts/generate-daily-pool.mjs.");
    process.exit(1);
  }

  const json = JSON.stringify(byTrack);
  const sizeKiB = Buffer.byteLength(json, "utf8") / 1024;

  console.log("generate:daily-pool — question count per track:");
  for (const track of TRACK_IDS) {
    console.log(`  ${track}: ${byTrack[track].length} question(s)`);
  }
  console.log(`generate:daily-pool — combined JSON size: ${sizeKiB.toFixed(1)} KiB`);

  const outDir = join(ROOT, "public/data");
  if (sizeKiB > 400) {
    // Split into one file per track instead of a single daily-pool.json.
    for (const track of TRACK_IDS) {
      writeFileSync(join(outDir, `daily-pool-${track}.json`), JSON.stringify(byTrack[track]));
    }
    writeFileSync(join(outDir, "daily-pool.json"), JSON.stringify({ split: true, tracks: TRACK_IDS }));
    console.log(`generate:daily-pool — over 400 KiB, split into one file per track: ${TRACK_IDS.map((t) => `daily-pool-${t}.json`).join(", ")}`);
  } else {
    writeFileSync(join(outDir, "daily-pool.json"), json);
    console.log(`generate:daily-pool — wrote public/data/daily-pool.json (${sizeKiB.toFixed(1)} KiB, under the 400 KiB split threshold).`);
  }
}

main();
