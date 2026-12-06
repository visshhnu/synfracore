// Phase-A Part 2.3 (updated Phase-D2 Part 5, 2026-12-06): prints the
// Worker's uncompressed upload size against a budget, WARNING (not
// failing) at 75% of budget — this is a visibility tool, not a hard gate.
//
// Source: https://developers.cloudflare.com/workers/platform/limits/
// (checked 2026-12-06) — both the Free and Paid plans allow a Worker
// script up to 64 MiB (65,536 KiB) **uncompressed**, with no separate
// compressed-size limit. This replaces the previous gzip-based budget,
// which cited an unverified "3 MB compressed" figure for the Free plan.
//
// Reads `wrangler deploy --dry-run`'s own stdout, which prints a line in
// the form:
//   Total Upload: <N> KiB / gzip: <M> KiB
// Capture that output to a file first (wrangler's dry-run needs a real
// .open-next build present — see the Phase-A report for the exact
// native-WSL build steps), then run:
//
//   npm run pages:build                                  # produces .open-next/
//   npx wrangler deploy --dry-run --outdir /tmp/wrangler-dry-run > /tmp/wrangler-dry-run.log 2>&1
//   node scripts/report-worker-size.mjs /tmp/wrangler-dry-run.log
//
// Budget defaults to 65536 KiB (64 MiB, uncompressed); override with
// --budget-kib=<N> or the WORKER_SIZE_BUDGET_KIB env var. Warns at 75% of
// budget (49152 KiB by default), same as the budget scales with an
// override.

import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const logPathArg = args.find((a) => !a.startsWith("--"));
const budgetArg = args.find((a) => a.startsWith("--budget-kib="));
const budgetKib = budgetArg
  ? Number(budgetArg.split("=")[1])
  : Number(process.env.WORKER_SIZE_BUDGET_KIB || 65536);
const warningThresholdKib = budgetKib * 0.75;

let text;
if (logPathArg) {
  try {
    text = readFileSync(logPathArg, "utf8");
  } catch (err) {
    console.error(`Could not read ${logPathArg}: ${err.message}`);
    process.exit(2);
  }
} else if (!process.stdin.isTTY) {
  text = readFileSync(0, "utf8");
} else {
  console.error(
    "Usage: node scripts/report-worker-size.mjs <wrangler-dry-run-output.log> [--budget-kib=65536]\n" +
    "       (or pipe `wrangler deploy --dry-run` output in via stdin)\n\n" +
    "Needs a real `wrangler deploy --dry-run` log — this project has no .open-next/\n" +
    "build present locally right now, so there's nothing to run that against yet.\n" +
    "See the Phase-A Part 2 report for the exact native-WSL build steps."
  );
  process.exit(2);
}

const match = text.match(/Total Upload:\s*([\d.]+)\s*KiB\s*\/\s*gzip:\s*([\d.]+)\s*KiB/i);
if (!match) {
  console.error("Could not find a \"Total Upload: <N> KiB / gzip: <M> KiB\" line in the given output.");
  console.error("Make sure this is the stdout of `wrangler deploy --dry-run`, not --outdir's written files.");
  process.exit(2);
}

const totalKib = Number(match[1]);
const gzipKib = Number(match[2]);

console.log(`Total Upload: ${totalKib} KiB (uncompressed) / gzip: ${gzipKib} KiB`);
console.log(`Budget: ${budgetKib} KiB (uncompressed, 64 MiB Workers limit) — warning threshold: ${warningThresholdKib.toFixed(0)} KiB (75%)`);

if (totalKib > budgetKib) {
  console.warn(
    `\nWARNING: uncompressed size ${totalKib} KiB exceeds the ${budgetKib} KiB budget by ${(totalKib - budgetKib).toFixed(0)} KiB.\n` +
    `This is a warning only — it does not fail the build. The Worker script size limit is 64 MiB\n` +
    `uncompressed on both Free and Paid plans (see source link above) — a deploy at this size will fail.`
  );
} else if (totalKib > warningThresholdKib) {
  console.warn(
    `\nWARNING: uncompressed size ${totalKib} KiB is over 75% of the ${budgetKib} KiB budget ` +
    `(${(budgetKib - totalKib).toFixed(0)} KiB headroom left). Still within budget, but worth watching.`
  );
} else {
  console.log(`\nWithin budget (${(budgetKib - totalKib).toFixed(0)} KiB headroom).`);
}
