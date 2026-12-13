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
// Run with: node scripts/check-build-id.mjs (wired into pages:build)

import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { BUILD_ID_RE, computeBuildId } from "./lib/build-id.mjs";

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

const a = computeBuildId(ROOT);
const b = computeBuildId(ROOT);
if (a !== b) errors.push(`the build ID is not deterministic: two computations gave ${a} and ${b}`);
if (a !== built) errors.push(`the build used ${built} but the inputs now hash to ${a} — a source file changed during the build; rebuild`);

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

// Client fingerprint: every client asset name under .next/static (names are
// content hashes) plus the server-action manifest.
const walk = (d, rel = "") =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name), `${rel}${e.name}/`) : [`${rel}${e.name}`]));
const staticDir = join(ROOT, ".next/static");
const names = existsSync(staticDir) ? walk(staticDir).filter((n) => !n.startsWith(`${built}/`)).sort() : [];
const fp = createHash("sha256").update(names.join("\n"));
const sam = join(ROOT, ".next/server/server-reference-manifest.json");
if (existsSync(sam)) fp.update(readFileSync(sam));
const fingerprint = fp.digest("hex").slice(0, 32);

const ledgerPath = process.env.BUILD_ID_LEDGER ?? join(homedir(), ".synfracore-build-ids.json");
let ledger = {};
try {
  ledger = JSON.parse(readFileSync(ledgerPath, "utf8"));
} catch {
  ledger = {};
}
const seen = ledger[built];
if (seen && seen.fingerprint !== fingerprint) {
  errors.push(
    `build ID ${built} was built before (${seen.at}) with different client chunks or server actions — an input the hash does not cover changed. ` +
      "Set BUILD_ID_SALT to any new value and rebuild, then add the missed input to scripts/lib/build-id.mjs."
  );
  fail();
}
ledger[built] = { fingerprint, at: seen?.at ?? new Date().toISOString(), clientFiles: names.length };
writeFileSync(ledgerPath, JSON.stringify(ledger, null, 2));
console.log(`check:build-id — ${built}: deterministic (recomputed twice), matches .next/BUILD_ID${existsSync(cacheRoot) ? " and the route cache" : ""}; client fingerprint ${fingerprint} (${names.length} files) ${seen ? "matches the earlier build with this ID" : "recorded"}. Pass.`);
