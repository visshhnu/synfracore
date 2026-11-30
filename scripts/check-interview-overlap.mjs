// predeploy wrapper for scripts/check-content-overlap.mjs — permanent gate,
// not the ad-hoc manual tool. Discovers every lib/data/interview-bank/*.ts
// role file (same readdirSync + exclude types.ts/index.ts pattern
// validate-interview-bank.mjs uses) and passes them as targets, so every
// bank's full text (question, answer, and lookFor strings) is checked
// against the entire public/content/** corpus on every predeploy run.
//
// This exists because IP-5's review found overlap in banks that were
// written and overlap-checked before a later GAP-1 track existed — a gap
// that was only caught by someone manually re-running the ad-hoc tool
// after the fact. Wiring this in means a new lesson track that happens to
// echo an existing bank answer's wording fails the build immediately,
// instead of silently sitting unnoticed until the next manual check.
//
// Run with: npm run check:interview-overlap

import { readdirSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const BANK_DIR = join(ROOT, "lib/data/interview-bank");

const files = readdirSync(BANK_DIR)
  .filter((f) => f.endsWith(".ts") && f !== "types.ts" && f !== "index.ts")
  .map((f) => join(BANK_DIR, f));

if (files.length === 0) {
  console.error(`No role bank files found in ${BANK_DIR}`);
  process.exit(1);
}

try {
  execFileSync(
    process.execPath,
    [join(ROOT, "scripts/check-content-overlap.mjs"), ...files],
    { stdio: "inherit" }
  );
} catch (err) {
  process.exit(err.status ?? 1);
}
