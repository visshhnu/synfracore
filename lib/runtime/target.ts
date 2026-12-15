// E1 (disaster recovery): which host this server is running on.
//
// - unset at build (the default) → Cloudflare Worker via @opennextjs/cloudflare.
//   This is production; it compiles in "cloudflare".
// - "node"    → the portable Node build (Docker image on any Linux VPS),
//               online, with real Clerk. See docs/DISASTER-RECOVERY.md
//               chapter B.
// - "offline" → the same Node build with OFFLINE_MODE=true: no internet,
//               Clerk replaced by one local owner user. See chapter A.
//
// SYNFRA_BUILD_TARGET is COMPILED IN: next.config.ts sets it through the
// "env" option, so Next replaces process.env.SYNFRA_BUILD_TARGET with the
// build's target ("cloudflare" for the production build) in every bundle.
// A variable added later in the Cloudflare dashboard cannot change it, and
// every off-Cloudflare switch (KV_BACKEND, AI_BACKEND, SUPABASE_INTERNAL_URL,
// CRON_SECRET, OFFLINE_MODE) is ignored when this returns "cloudflare".
// The build itself fails if those switches are present at build time
// (scripts/lib/build-target.mjs).

export type RuntimeTarget = "cloudflare" | "node" | "offline";

export function runtimeTarget(): RuntimeTarget {
  const t = process.env.SYNFRA_BUILD_TARGET;
  if (t === "offline") return "offline";
  if (t === "node") return "node";
  return "cloudflare";
}

// True only on the Node/offline builds; every E1 adapter checks this first.
export function offCloudflare(): boolean {
  return runtimeTarget() !== "cloudflare";
}

export function isOfflineMode(): boolean {
  return runtimeTarget() === "offline" && process.env.OFFLINE_MODE === "true";
}

// Message shown wherever an online-only service is switched off offline.
export const OFFLINE_LABEL = "Offline mode — local only";
