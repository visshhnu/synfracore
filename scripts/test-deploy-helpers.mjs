// GHA1: unit tests for scripts/ci/deploy-helpers.mjs (part of predeploy).
// All inputs are built in memory; no file is written.
import { readFileSync } from "node:fs";
import {
  publicEnvFromWrangler,
  checkSecrets,
  parseNdjson,
  uploadSummary,
  statusVersions,
  REQUIRED_WORKER_SECRETS,
} from "./ci/deploy-helpers.mjs";
import { assertStaticAssetsOnly, strippedWranglerConfig, KEEP_KEYS } from "./ci/populate-cache-local.mjs";

let failed = 0;
const ok = (cond, label) => {
  if (cond) console.log(`ok   ${label}`);
  else {
    failed++;
    console.error(`FAIL ${label}`);
  }
};
const throws = (fn, label) => {
  try {
    fn();
    ok(false, label);
  } catch {
    ok(true, label);
  }
};

// public-env: real wrangler.jsonc gives only NEXT_PUBLIC_* keys, one line each.
const lines = publicEnvFromWrangler(readFileSync("wrangler.jsonc", "utf8"));
ok(lines.length >= 3 && lines.every((l) => /^NEXT_PUBLIC_[A-Z0-9_]+=[^\r\n]*$/.test(l)), "public-env: only NEXT_PUBLIC_* lines from wrangler.jsonc");
ok(!lines.some((l) => l.startsWith("AI_ASSISTANT_ENABLED")), "public-env: non-public vars are skipped");
ok(lines.some((l) => l.startsWith("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=")), "public-env: Clerk publishable key present");
throws(() => publicEnvFromWrangler('{ "vars": { "NEXT_PUBLIC_X": "a\\nb" } }'), "public-env: multi-line value rejected");
throws(() => publicEnvFromWrangler('{ "vars": { "OTHER": "1" } }'), "public-env: no public vars → error");
ok(publicEnvFromWrangler('{ // c\n "vars": { "NEXT_PUBLIC_U": "https://x.dev/a", }, }')[0] === "NEXT_PUBLIC_U=https://x.dev/a", "public-env: JSONC comments/trailing commas");

// check-secrets: names only.
const all = REQUIRED_WORKER_SECRETS.map((name) => ({ name, type: "secret_text" }));
ok(checkSecrets(all).missing.length === 0, "check-secrets: all required present");
ok(checkSecrets(all.slice(1)).missing.includes(REQUIRED_WORKER_SECRETS[0]), "check-secrets: missing required is reported");
ok(checkSecrets([]).missing.length === REQUIRED_WORKER_SECRETS.length, "check-secrets: empty list → all missing");
throws(() => checkSecrets({}), "check-secrets: non-array rejected");

// upload-summary
const vid = "0123abcd-4567-89ab-cdef-0123456789ab";
const nd = [
  JSON.stringify({ type: "wrangler-session", version: 1 }),
  "not json",
  JSON.stringify({ type: "version-upload", version: 1, version_id: vid, preview_url: "https://0123abcd-synfracore.example.workers.dev" }),
].join("\n");
const log = "\x1b[32mUploaded 33 of 33 assets\x1b[0m\nsomething else\n";
const s = uploadSummary(parseNdjson(nd), log, "f".repeat(40));
ok(s.versionId === vid, "upload-summary: version id");
ok(s.markdown.includes("https://0123abcd-synfracore.example.workers.dev"), "upload-summary: preview URL");
ok(s.markdown.includes("Uploaded 33 of 33 assets"), "upload-summary: asset count line, colours stripped");
ok(s.markdown.includes("`confirm`: `PROMOTE`"), "upload-summary: promote inputs");
ok(uploadSummary(parseNdjson(nd), "No updated asset files to upload.\n", "a").markdown.includes("No updated asset files"), "upload-summary: no-change line");
throws(() => uploadSummary(parseNdjson(JSON.stringify({ type: "version-upload", version_id: "nope" })), "", "a"), "upload-summary: bad version id rejected");
throws(() => uploadSummary([], "", "a"), "upload-summary: no record rejected");

// status-versions
ok(statusVersions({ versions: [{ version_id: vid, percentage: 100 }] })[0] === `${vid}@100%`, "status-versions: id@pct");
throws(() => statusVersions({}), "status-versions: missing versions rejected");

// populate-cache-local (GHA1 fix): no-session populateCache wrapper.
const realOpenNext = readFileSync("open-next.config.ts", "utf8");
ok((() => { assertStaticAssetsOnly(realOpenNext); return true; })(), "populate: repo open-next.config.ts is static-assets only");
throws(() => assertStaticAssetsOnly(realOpenNext.replace("incrementalCache: staticAssetsIncrementalCache", "incrementalCache: r2IncrementalCache")), "populate: R2 incremental cache refused");
throws(() => assertStaticAssetsOnly(realOpenNext.replace("enableCacheInterception: true,", "enableCacheInterception: true,\n  tagCache: d1NextTagCache,")), "populate: tag cache refused");
throws(() => assertStaticAssetsOnly(realOpenNext.replace("enableCacheInterception: true,", "enableCacheInterception: true,\n  queue: doQueue,")), "populate: queue refused");
const stripped = JSON.parse(strippedWranglerConfig(readFileSync("wrangler.jsonc", "utf8")));
ok(Object.keys(stripped).every((k) => KEEP_KEYS.includes(k)), "populate: stripped config keeps only name/main/compat/assets");
ok(!("ai" in stripped) && !("kv_namespaces" in stripped) && !("vars" in stripped) && !("triggers" in stripped), "populate: no ai / kv / vars / triggers in stripped config");
ok(stripped.name && stripped.main && stripped.assets?.directory && !("binding" in stripped.assets), "populate: name, main, assets.directory kept; ASSETS binding dropped");
throws(() => strippedWranglerConfig('{ "ai": { "binding": "AI" } }'), "populate: config without name/main refused");

if (failed) {
  console.error(`test-deploy-helpers: ${failed} failed`);
  process.exit(1);
}
console.log("test-deploy-helpers: all passed");
