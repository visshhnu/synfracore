#!/usr/bin/env node
// SynfraCore E1 — build the Node (standalone) version of the site.
//
//   npm run build:node      → for the Docker image / any VPS (online, real Clerk)
//   npm run build:offline   → offline mode, reads .env.offline (no Clerk, local owner)
//
// Runs exactly the same pre-build steps as `npm run pages:build` (read from
// package.json, so the two never drift), then `next build` with
// SYNFRA_BUILD_TARGET set. It never runs OpenNext or wrangler, and
// next.config.ts refuses OFFLINE_MODE outside `npm run build:offline`.

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { loadEnvFile } from "./env-file.mjs";
import { writeFontMocks } from "./font-mocks.mjs";
import { tmpdir } from "node:os";

const mode = process.argv[2];
if (mode !== "node" && mode !== "offline") {
  console.error("usage: build.mjs node|offline [--env-file PATH]");
  process.exit(2);
}
const root = process.cwd();
const envIdx = process.argv.indexOf("--env-file");
const envFile = envIdx > 0 ? process.argv[envIdx + 1] : mode === "offline" ? ".env.offline" : null;

const env = { ...process.env, SYNFRA_BUILD_TARGET: mode, NEXT_TELEMETRY_DISABLED: "1" };
if (envFile) {
  if (!existsSync(envFile)) {
    console.error(`build: ${envFile} not found — create it with scripts/backup/make-local-keys.mjs (docs/DISASTER-RECOVERY.md).`);
    process.exit(2);
  }
  Object.assign(env, loadEnvFile(envFile), { SYNFRA_BUILD_TARGET: mode });
}
if (mode === "offline" && env.OFFLINE_MODE !== "true") {
  console.error("build: offline build needs OFFLINE_MODE=true in the env file.");
  process.exit(2);
}
if (mode === "node") delete env.OFFLINE_MODE;

// No internet: next/font/google cannot download its fonts. SYNFRA_FONT_CACHE
// points at the kit's saved copy (deps/google-fonts, made by
// scripts/backup/fonts-fetch.mjs); see scripts/portable/font-mocks.mjs.
if (env.SYNFRA_FONT_CACHE) {
  env.NEXT_FONT_GOOGLE_MOCKED_RESPONSES = writeFontMocks(env.SYNFRA_FONT_CACHE, mkdtempSync(join(tmpdir(), "synfra-fonts-")));
  console.log(`build: Google fonts from ${env.SYNFRA_FONT_CACHE} (no download)`);
}

const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const steps = pkg.scripts["pages:build"].split("&&").map((s) => s.trim());
const preSteps = steps.slice(0, steps.findIndex((s) => s.startsWith("opennextjs-cloudflare")));

const run = (cmd, args) => {
  const t = Date.now();
  const r = spawnSync(cmd, args, { stdio: "inherit", env, shell: process.platform === "win32" });
  if (r.status !== 0) {
    console.error(`build: "${[cmd, ...args].join(" ")}" failed`);
    process.exit(r.status ?? 1);
  }
  console.log(`build: ${[cmd, ...args].join(" ")} — ${((Date.now() - t) / 1000).toFixed(1)}s`);
};

for (const step of preSteps) {
  const [cmd, ...args] = step.split(/\s+/);
  run(cmd, args);
}
rmSync(join(root, ".next"), { recursive: true, force: true });
// With the saved fonts, build with webpack: its next/font loader reads a
// font file from a local path, Turbopack's does not (tested 2026-12-15:
// "Can't resolve '@vercel/turbopack-next/internal/font/google/font'").
// The webpack build is already the dev-server path (npm run dev uses it).
const nextArgs = env.SYNFRA_FONT_CACHE ? ["build", "--webpack"] : ["build"];
run(process.execPath, [join(root, "node_modules", "next", "dist", "bin", "next"), ...nextArgs]);

// Standalone output does not include public/ or .next/static — copy them in
// so `node .next/standalone/server.js` works on its own (the Dockerfile
// copies them itself).
const standalone = join(root, ".next", "standalone");
if (!existsSync(join(standalone, "server.js"))) {
  console.error("build: .next/standalone/server.js missing — standalone output was not produced.");
  process.exit(1);
}
cpSync(join(root, "public"), join(standalone, "public"), { recursive: true });
cpSync(join(root, ".next", "static"), join(standalone, ".next", "static"), { recursive: true });
console.log(`build: ${mode} build ready in .next/standalone`);
