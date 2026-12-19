#!/usr/bin/env node
// DASH2 (2026-12-19): a LOCAL node build that also renders the fictional
// signed-in dashboard at /fixture/dashboard (and /fixture/dashboard/new),
// so check:page-weight can measure /dashboard (it is dynamic, so a normal
// build has no HTML for it) and screenshots can be taken without an
// account. Never used for the Cloudflare build: next.config.ts refuses the
// flag unless SYNFRA_BUILD_TARGET=node. Afterwards:
//   node scripts/check-page-weight.mjs   (measures /dashboard too)
import { spawnSync } from "node:child_process";
const r = spawnSync("npx", ["next", "build"], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, SYNFRA_BUILD_TARGET: "node", SYNFRA_DASHBOARD_FIXTURE: "1" },
});
process.exit(r.status ?? 1);
