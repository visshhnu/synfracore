// Upload-size fix (2026-12-13): post-build guard for the deterministic
// build ID (scripts/lib/build-id.mjs). Runs at the end of `pages:build`.
// Fails when:
//   1. .next/BUILD_ID is missing, empty, or not our "c-<20 hex>" format
//      (i.e. next.config.ts's generateBuildId was not used);
//   2. recomputing the ID twice now does not give the same value, or does
//      not match the ID the build used — the hash is not deterministic, or
//      an input changed during the build;
//   3. OpenNext's route cache is not stored under that same ID;
//   4. the same ID was seen before (on this machine) with a DIFFERENT set of
//      client chunks / server actions. That would mean a code change that
//      the hash missed — shipping it under an old ID could serve new pages
//      to old browser tabs without the full reload Next does on a new ID.
//      The ledger lives outside the build folder ($HOME), so rsync --delete
//      never wipes it.
//   5. (2026-12-14, route-cache stability) BUILD_ID_REUSE=<id> was set and
//      that ID is not in the ledger with a content fingerprint, or its
//      client output (JS/CSS bytes, server actions) is not byte-identical to
//      this build's. After a normal build it prints a note when an earlier
//      ID could be reused. See scripts/lib/build-fingerprint.mjs.
// Run with: node scripts/check-build-id.mjs (wired into pages:build)

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { BUILD_ID_RE, computeBuildId } from "./lib/build-id.mjs";
import { clientFingerprint, findReusableId, ledgerErrors } from "./lib/build-fingerprint.mjs";

const ROOT = process.cwd();
const errors = [];
const fail = () => {
  console.error(`\ncheck:build-id — FAIL:\n${errors.map((e) => `  - ${e}`).join("\n")}`);
  process.exit(1);
};

const idPath = join(ROOT, ".next/BUILD_ID");
const built = existsSync(idPath) ? readFileSync(idPath, "utf8").trim() : "";
if (!built) errors.push(".next/BUILD_ID is missing or empty — run the build first");
else if (!BUILD_ID_RE.test(built)) errors.push(`.next/BUILD_ID "${built}" is not a deterministic ID — next.config.ts generateBuildId was not used`);
if (errors.length) fail();

const reuse = process.env.BUILD_ID_REUSE?.trim() || "";
const a = computeBuildId(ROOT);
const b = computeBuildId(ROOT);
if (a !== b) errors.push(`the build ID is not deterministic: two computations gave ${a} and ${b}`);
if (reuse && reuse !== built) errors.push(`BUILD_ID_REUSE is ${reuse} but the build used ${built}`);
if (!reuse && a !== built) errors.push(`the build used ${built} but the inputs now hash to ${a} — a source file changed during the build; rebuild`);

// OpenNext writes the route cache to .open-next/cache/<id>; `populateCache
// local` (deploy step) copies it to .open-next/assets/cdn-cgi/_next_cache.
const cacheRoots = [".open-next/cache", ".open-next/assets/cdn-cgi/_next_cache"].map((d) => join(ROOT, d)).filter((d) => existsSync(d));
const cacheRoot = cacheRoots[0];
for (const d of cacheRoots) {
  const ids = readdirSync(d).filter((x) => x !== "__fetch");
  if (ids.length !== 1 || ids[0] !== built) errors.push(`${d.slice(ROOT.length + 1)} holds route-cache folders [${ids.join(", ")}], expected only ${built}`);
}
if (!cacheRoots.length) errors.push(".open-next/cache is missing — run the OpenNext build first");
if (errors.length) fail();

// Client fingerprint: every client asset under .next/static (names are
// content hashes; the content fingerprint also hashes the bytes) plus the
// server-action manifest.
const fp = clientFingerprint(ROOT, built);

const ledgerPath = process.env.BUILD_ID_LEDGER ?? join(homedir(), ".synfracore-build-ids.json");
let ledger = {};
try {
  ledger = JSON.parse(readFileSync(ledgerPath, "utf8"));
} catch {
  ledger = {};
}
const seen = ledger[built];
errors.push(...ledgerErrors(ledger, built, fp, Boolean(reuse)));
if (errors.length) fail();
const now = new Date().toISOString();
ledger[built] = { ...seen, fingerprint: fp.fingerprint, contentFingerprint: fp.contentFingerprint, at: seen?.at ?? now, lastBuilt: now, clientFiles: fp.files };
writeFileSync(ledgerPath, JSON.stringify(ledger, null, 2));
const how = reuse
  ? `reused (the inputs hash to ${a}; client output is byte-identical to the earlier build with this ID)`
  : "deterministic (recomputed twice), matches .next/BUILD_ID";
console.log(
  `check:build-id — ${built}: ${how}${cacheRoot ? " and the route cache" : ""}; client fingerprint ${fp.fingerprint}/${fp.contentFingerprint} (${fp.files} files) ${seen ? "matches the earlier build with this ID" : "recorded"}. Pass.`
);
if (!reuse) {
  const other = findReusableId(ledger, fp, built);
  if (other)
    console.log(
      `check:build-id — note: the client output is byte-identical to earlier build ${other}. To keep unchanged pages byte-identical (smaller upload), rebuild with: BUILD_ID_REUSE=${other} npm run pages:build`
    );
}
