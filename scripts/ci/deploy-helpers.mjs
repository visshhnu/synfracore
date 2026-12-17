// GHA1 (2026-12-17): helpers for .github/workflows/deploy-upload.yml and
// deploy-promote.yml. Kept out of the YAML so they can be unit-tested
// (scripts/test-deploy-helpers.mjs, part of predeploy). Nothing here prints
// a secret value: the only inputs are wrangler.jsonc (public vars), the
// NAMES from `wrangler secret list`, and wrangler's own ND-JSON output file.
//
// Subcommands (node scripts/ci/deploy-helpers.mjs <cmd> ...):
//   public-env <wrangler.jsonc>          → print NEXT_PUBLIC_* lines (KEY=value)
//                                          for $GITHUB_ENV, from wrangler "vars"
//   check-secrets <secret-list.json>     → fail if a required Worker secret NAME
//                                          is missing; warn for optional ones
//   upload-summary <out.ndjson> <log> <sha>  → markdown for $GITHUB_STEP_SUMMARY
//   status-versions <status.json>        → "id@pct" per line from
//                                          `wrangler deployments status --json`

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { stripJsonc } from "../lib/build-target.mjs";

// Worker secrets the runtime needs. The laptop build used to bake these into
// the Worker from .env.local (OpenNext compiles .env* into next-env.mjs and
// uses it only for keys the Worker env lacks). CI builds have no .env.local,
// so these must exist as Cloudflare Worker secrets or the upload is refused.
// Without CLERK_SECRET_KEY, proxy.ts's hasClerkKeys is false and Clerk's
// middleware (route protection) is skipped.
export const REQUIRED_WORKER_SECRETS = ["CLERK_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY"];
// Features that degrade gracefully when unset: warn only.
export const OPTIONAL_WORKER_SECRETS = [
  "CERT_ID_SECRET",
  "CLERK_WEBHOOK_SIGNING_SECRET",
  "RESEND_API_KEY",
  "DIGEST_SECRET",
  "TELEGRAM_BOT_TOKEN",
];

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function publicEnvFromWrangler(text) {
  const cfg = JSON.parse(stripJsonc(text));
  const vars = cfg.vars ?? {};
  const out = [];
  for (const [k, v] of Object.entries(vars).sort(([a], [b]) => a.localeCompare(b))) {
    if (!k.startsWith("NEXT_PUBLIC_")) continue;
    if (typeof v !== "string" || /[\r\n]/.test(v)) throw new Error(`${k}: value must be a one-line string`);
    out.push(`${k}=${v}`);
  }
  if (out.length === 0) throw new Error("no NEXT_PUBLIC_* vars found in wrangler.jsonc");
  return out;
}

export function checkSecrets(list) {
  if (!Array.isArray(list)) throw new Error("secret list is not a JSON array");
  const names = new Set(list.map((s) => s?.name).filter((n) => typeof n === "string"));
  return {
    missing: REQUIRED_WORKER_SECRETS.filter((n) => !names.has(n)),
    missingOptional: OPTIONAL_WORKER_SECRETS.filter((n) => !names.has(n)),
  };
}

export function parseNdjson(text) {
  return text
    .split(/\r?\n/)
    .filter((l) => l.trim())
    .flatMap((l) => {
      try {
        return [JSON.parse(l)];
      } catch {
        return [];
      }
    });
}

export function uploadSummary(records, logText, sha) {
  const up = records.filter((r) => r.type === "version-upload").at(-1);
  if (!up || !UUID_RE.test(up.version_id ?? "")) throw new Error("no version-upload record with a valid version_id");
  const assetLines = logText
    .split(/\r?\n/)
    .map((l) => l.replace(/\x1b\[[0-9;]*m/g, "").trim())
    .filter((l) => /Uploaded \d+ of \d+ assets?|No updated asset files to upload|Found \d+ new or modified static assets? to upload/i.test(l));
  return {
    versionId: up.version_id,
    previewUrl: up.preview_url ?? "(not reported — see the log)",
    markdown: [
      "## Version uploaded (not live)",
      "",
      "| | |",
      "|---|---|",
      `| Commit | \`${sha}\` |`,
      `| Version ID | \`${up.version_id}\` |`,
      `| Preview URL | ${up.preview_url ?? "(not reported — see the log)"} |`,
      `| Assets | ${assetLines.length ? assetLines.map((l) => l.replace(/\|/g, "/")).join("<br>") : "(no asset line found in the log)"} |`,
      "",
      "Check the preview URL (OPERATIONAL-GUIDE §2 Step 3), then run **Deploy — promote** with:",
      "",
      `- \`version_id\`: \`${up.version_id}\``,
      "- `confirm`: `PROMOTE`",
      "",
    ].join("\n"),
  };
}

export function statusVersions(status) {
  const versions = status?.versions;
  if (!Array.isArray(versions)) throw new Error("deployments status JSON has no versions array");
  return versions.map((v) => `${v.version_id}@${v.percentage}%`);
}

const [cmd, ...args] = process.argv.slice(2);
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isMain && cmd) {
  try {
    if (cmd === "public-env") {
      console.log(publicEnvFromWrangler(readFileSync(args[0], "utf8")).join("\n"));
    } else if (cmd === "check-secrets") {
      const { missing, missingOptional } = checkSecrets(JSON.parse(readFileSync(args[0], "utf8")));
      for (const n of missingOptional) console.log(`::warning::Worker secret ${n} is not set (its feature stays off).`);
      if (missing.length) {
        console.log(`::error::Required Worker secrets missing: ${missing.join(", ")}. Add them with \`npx wrangler secret put <NAME>\` (docs/DEPLOY-FROM-GITHUB.md, step 3).`);
        process.exit(1);
      }
      console.log(`Required Worker secrets present: ${REQUIRED_WORKER_SECRETS.join(", ")}`);
    } else if (cmd === "upload-summary") {
      const s = uploadSummary(parseNdjson(readFileSync(args[0], "utf8")), readFileSync(args[1], "utf8"), args[2]);
      console.log(s.markdown);
    } else if (cmd === "status-versions") {
      console.log(statusVersions(JSON.parse(readFileSync(args[0], "utf8"))).join("\n"));
    } else {
      throw new Error(`unknown command: ${cmd}`);
    }
  } catch (e) {
    console.error(`deploy-helpers ${cmd}: ${e.message}`);
    process.exit(1);
  }
}
