// GHA1 fix (2026-12-17): run `opennextjs-cloudflare populateCache local`
// without a Cloudflare session.
//
// Why: populateCache first calls OpenNext's getEnvFromPlatformProxy()
// (@opennextjs/cloudflare 1.20.19, dist/cli/commands/populate-cache.js:39),
// which calls wrangler's getPlatformProxy() WITHOUT `remoteBindings: false`.
// wrangler 4.169 classes the `ai` binding as "will never have a local
// simulator" (always remote), so getPlatformProxy() starts a remote proxy
// session, which needs Cloudflare auth. In CI that failed (run 50002672402).
// OpenNext exposes no flag to turn this off, and `remote: false` cannot
// apply to `ai`.
//
// But with this repo's staticAssetsIncrementalCache, `populateCache local`
// only copies .open-next/cache into .open-next/assets/cdn-cgi/_next_cache
// (populateStaticAssetsIncrementalCache, one fs.cpSync). The env it gathers
// is used only by the R2/KV/D1 paths. So we run the SAME OpenNext command
// with its supported `--config` flag pointing at a stripped copy of
// wrangler.jsonc that keeps no bindings: no remote session, no token.
//
// Guards: refuses to run unless open-next.config.ts uses the static-assets
// incremental cache and nothing else that populateCache would write to
// (tagCache/queue/R2/KV/D1); afterwards checks the copy is complete.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { stripJsonc } from "../lib/build-target.mjs";

export const TEMP_CONFIG = "wrangler.populate-cache.jsonc";
// Only what getPlatformProxy needs to read the config; no bindings at all.
export const KEEP_KEYS = ["name", "main", "compatibility_date", "compatibility_flags", "assets"];

/** Throws unless populateCache local is the static-assets copy only. */
export function assertStaticAssetsOnly(openNextConfigText) {
  const t = openNextConfigText;
  if (!/incrementalCache:\s*staticAssetsIncrementalCache\b/.test(t))
    throw new Error("open-next.config.ts no longer uses staticAssetsIncrementalCache — populateCache may need real bindings; use `npx opennextjs-cloudflare populateCache local` with Cloudflare auth instead");
  for (const k of ["tagCache", "queue", "r2", "kv-incremental", "d1"]) {
    if (new RegExp(`\\b${k}`, "i").test(t.replace(/\/\/.*$/gm, "")))
      throw new Error(`open-next.config.ts mentions "${k}" — populateCache would need real bindings; refusing the no-session path`);
  }
}

/** The stripped wrangler config (JSON text) for populateCache. */
export function strippedWranglerConfig(wranglerText) {
  const cfg = JSON.parse(stripJsonc(wranglerText));
  const out = {};
  for (const k of KEEP_KEYS) if (cfg[k] !== undefined) out[k] = k === "assets" ? { directory: cfg.assets.directory } : cfg[k];
  if (!out.name || !out.main) throw new Error("wrangler.jsonc has no name/main");
  return `${JSON.stringify(out, null, 2)}\n`;
}

function openNextBin() {
  const pkgPath = join("node_modules", "@opennextjs", "cloudflare", "package.json");
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
  const bin = typeof pkg.bin === "string" ? pkg.bin : pkg.bin?.["opennextjs-cloudflare"];
  if (!bin) throw new Error("cannot find the opennextjs-cloudflare bin in its package.json");
  return join("node_modules", "@opennextjs", "cloudflare", bin);
}

function countFiles(dir) {
  if (!existsSync(dir)) return -1;
  let n = 0;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    n += e.isDirectory() ? countFiles(p) : statSync(p).isFile() ? 1 : 0;
  }
  return n;
}

function main() {
  assertStaticAssetsOnly(readFileSync("open-next.config.ts", "utf8"));
  const src = ".open-next/cache";
  const dst = ".open-next/assets/cdn-cgi/_next_cache";
  const srcCount = countFiles(src);
  if (srcCount < 0) throw new Error(`${src} is missing — run pages:build first`);

  writeFileSync(TEMP_CONFIG, strippedWranglerConfig(readFileSync("wrangler.jsonc", "utf8")));
  let r;
  try {
    const env = { ...process.env };
    // No Cloudflare credentials in this step, by design (check:workflows).
    delete env.CLOUDFLARE_API_TOKEN;
    delete env.CLOUDFLARE_ACCOUNT_ID;
    // The same CLI `npx opennextjs-cloudflare` runs, started with node directly.
    r = spawnSync(process.execPath, [openNextBin(), "populateCache", "local", "--config", TEMP_CONFIG], {
      stdio: ["ignore", "pipe", "pipe"],
      encoding: "utf8",
      env,
    });
  } finally {
    rmSync(TEMP_CONFIG, { force: true });
  }
  process.stdout.write(r.stdout ?? "");
  process.stderr.write(r.stderr ?? "");
  if (r.status !== 0) throw new Error(`populateCache exited ${r.status}`);
  if (/Establishing remote connection|remote proxy session/i.test(`${r.stdout}${r.stderr}`))
    throw new Error("populateCache started a remote session — the stripped config still has a remote binding");
  const dstCount = countFiles(dst);
  if (dstCount < srcCount) throw new Error(`copy incomplete: ${src} has ${srcCount} files, ${relative(".", dst)} has ${dstCount}`);
  console.log(`populate-cache-local: OK — ${srcCount} cache files in ${dst}, no Cloudflare session`);
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isMain) {
  try {
    main();
  } catch (e) {
    console.error(`populate-cache-local: ${e.message}`);
    process.exit(1);
  }
}
