// E1 (disaster recovery): which host this server is running on.
//
// - unset (the default) → Cloudflare Worker via @opennextjs/cloudflare.
//   This is production. Nothing in this file changes its behaviour.
// - "node"    → the portable Node build (Docker image on any Linux VPS),
//               online, with real Clerk. See docs/DISASTER-RECOVERY.md
//               chapter B.
// - "offline" → the same Node build with OFFLINE_MODE=true: no internet,
//               Clerk replaced by one local owner user. See chapter A.
//
// SYNFRA_BUILD_TARGET is read at runtime from the server's environment
// (the Dockerfile / the offline start script set it); on Cloudflare it is
// never set. next.config.ts refuses to build with OFFLINE_MODE unless the
// target is "offline", so the flag cannot reach a Cloudflare build.

export type RuntimeTarget = "cloudflare" | "node" | "offline";

export function runtimeTarget(): RuntimeTarget {
  const t = process.env.SYNFRA_BUILD_TARGET;
  if (t === "offline") return "offline";
  if (t === "node") return "node";
  return "cloudflare";
}

export function isOfflineMode(): boolean {
  return runtimeTarget() === "offline" && process.env.OFFLINE_MODE === "true";
}

// Message shown wherever an online-only service is switched off offline.
export const OFFLINE_LABEL = "Offline mode — local only";
