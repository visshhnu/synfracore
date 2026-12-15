// E1 (disaster recovery): build-target selection and the offline-mode guard.
// Imported by next.config.ts; unit-tested by scripts/test-backup.mjs.
//
// SYNFRA_BUILD_TARGET:
//   unset     → Cloudflare (production). Config returned unchanged.
//   "node"    → Node standalone output for the Docker image (any VPS).
//   "offline" → Node standalone output + "@clerk/nextjs*" aliased to the
//               local owner stand-ins in lib/offline/. Requires
//               OFFLINE_MODE=true.
//
// THE GUARD: OFFLINE_MODE must never reach a production (Cloudflare)
// build. Any OFFLINE_MODE value other than unset/"" /"false" fails the
// build unless the target is "offline"; and the offline target must be
// started by `npm run build:offline` (npm_lifecycle_event), so even
// setting both variables by hand before `npm run pages:build` (which
// reaches next build through OpenNext as lifecycle "pages:build"/"build")
// still fails.

const CLERK_ALIASES = {
  "@clerk/nextjs": "./lib/offline/clerk-client.tsx",
  "@clerk/nextjs/server": "./lib/offline/clerk-server.ts",
  "@clerk/nextjs/webhooks": "./lib/offline/clerk-webhooks.ts",
};

export function resolveBuildTarget(env = process.env) {
  const target = env.SYNFRA_BUILD_TARGET ?? "";
  const offlineFlag = env.OFFLINE_MODE ?? "";
  const offlineOn = offlineFlag !== "" && offlineFlag !== "false";

  if (target !== "" && target !== "node" && target !== "offline") {
    throw new Error(`SYNFRA_BUILD_TARGET="${target}" is not valid — use "node", "offline" or leave it unset (Cloudflare).`);
  }
  if (offlineOn && target !== "offline") {
    throw new Error(
      "OFFLINE_MODE is set, but this is not an offline build. Refusing to build: offline mode must never reach " +
        "production. Unset OFFLINE_MODE, or use `npm run build:offline` (docs/DISASTER-RECOVERY.md)."
    );
  }
  if (target === "offline") {
    if (offlineFlag !== "true") {
      throw new Error('SYNFRA_BUILD_TARGET=offline needs OFFLINE_MODE=true.');
    }
    if (env.npm_lifecycle_event !== "build:offline") {
      throw new Error("The offline build must be started with `npm run build:offline`, never through pages:build/deploy.");
    }
  }
  return target === "" ? "cloudflare" : target;
}

// Returns the extra next.config fields for the target ({} for Cloudflare).
export function buildTargetConfig(target) {
  if (target === "cloudflare") return {};
  const extra = { output: "standalone" };
  if (target === "offline") {
    const webpackAliases = Object.fromEntries(
      Object.entries(CLERK_ALIASES).map(([k, v]) => [`${k}$`, new URL(`../../${v.slice(2)}`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")])
    );
    extra.turbopack = { resolveAlias: { ...CLERK_ALIASES } };
    extra.webpack = (config) => {
      config.resolve = config.resolve ?? {};
      config.resolve.alias = { ...(config.resolve.alias ?? {}), ...webpackAliases };
      return config;
    };
  }
  return extra;
}

export { CLERK_ALIASES };
