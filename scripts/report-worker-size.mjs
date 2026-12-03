// Phase-A Part 2.3: prints the Worker's gzip upload size against a budget,
// WARNING (not failing) once it crosses that budget — this is a visibility
// tool, not a hard gate, since the account's actual plan-tier limit hasn't
// been confirmed (see the Phase-A report: Workers Free is commonly cited at
// 3 MB compressed, Workers Paid at 10 MB compressed, and this project's own
// last successful upload — 27240 KiB / gzip 4572 KiB — already exceeds the
// Free-plan figure, so either the account is on Paid or that figure is
// stale; (needs verification against the Cloudflare dashboard's plan page)).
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
// Budget defaults to 3072 KiB (3 MB); override with --budget-kib=<N> or the
// WORKER_SIZE_BUDGET_KIB env var.

import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const logPathArg = args.find((a) => !a.startsWith("--"));
const budgetArg = args.find((a) => a.startsWith("--budget-kib="));
const budgetKib = budgetArg
  ? Number(budgetArg.split("=")[1])
  : Number(process.env.WORKER_SIZE_BUDGET_KIB || 3072);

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
    "Usage: node scripts/report-worker-size.mjs <wrangler-dry-run-output.log> [--budget-kib=3072]\n" +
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

console.log(`Total Upload: ${totalKib} KiB / gzip: ${gzipKib} KiB`);
console.log(`Budget: ${budgetKib} KiB (gzip)`);

if (gzipKib > budgetKib) {
  console.warn(
    `\nWARNING: gzip size ${gzipKib} KiB exceeds the ${budgetKib} KiB budget by ${(gzipKib - budgetKib).toFixed(0)} KiB.\n` +
    `This is a warning only — it does not fail the build. Confirm the account's actual plan-tier\n` +
    `limit (Free vs. Paid) before treating this as urgent; if deploys are still succeeding, the\n` +
    `real ceiling is higher than this budget and the budget constant below should be updated.`
  );
} else {
  console.log(`\nWithin budget (${(budgetKib - gzipKib).toFixed(0)} KiB headroom).`);
}
