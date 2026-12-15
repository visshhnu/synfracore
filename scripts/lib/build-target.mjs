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
//
// SECOND GUARD (item 5 of the E1 review): the off-Cloudflare switches
// (E1_OVERRIDE_VARS) must never change production.
//   * Build time: a Cloudflare build fails if any of them is set in the
//     build environment (shell, .env.local, .env) or in wrangler.jsonc
//     "vars", and also if wrangler.jsonc sets SYNFRA_BUILD_TARGET.
//   * Run time: Cloudflare dashboard variables/secrets are not visible at
//     build time, so they cannot fail the build. Instead the target is
//     compiled in (next.config "env" inlines SYNFRA_BUILD_TARGET), and every
//     switch is ignored when the compiled target is "cloudflare"
//     (lib/runtime/target.ts). A dashboard value therefore has no effect.

const CLERK_ALIASES = {
  "@clerk/nextjs": "./lib/offline/clerk-client.tsx",
  "@clerk/nextjs/server": "./lib/offline/clerk-server.ts",
  "@clerk/nextjs/webhooks": "./lib/offline/clerk-webhooks.ts",
};

// Every variable that only has a meaning off Cloudflare.
export const E1_OVERRIDE_VARS = [
  "OFFLINE_MODE",
  "KV_BACKEND",
  "AI_BACKEND",
  "AI_OPENAI_BASE_URL",
  "AI_OPENAI_MODEL",
  "AI_OPENAI_API_KEY",
  "SUPABASE_INTERNAL_URL",
  "CRON_SECRET",
  "SYNFRA_FONT_CACHE",
  "NEXT_PUBLIC_OFFLINE_USER_ID",
  "NEXT_PUBLIC_OFFLINE_USER_EMAIL",
  "NEXT_PUBLIC_OFFLINE_USER_NAME",
  "NEXT_PUBLIC_OFFLINE_USER_JWT",
];

// JSONC → JSON: drop // and /* */ comments outside strings, and trailing commas.
export function stripJsonc(text) {
  let out = "";
  let inStr = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      out += c;
      if (c === "\\") out += text[++i] ?? "";
      else if (c === '"') inStr = false;
    } else if (c === '"') {
      inStr = true;
      out += c;
    } else if (c === "/" && text[i + 1] === "/") {
      while (i < text.length && text[i] !== "\n") i++;
      out += "\n";
    } else if (c === "/" && text[i + 1] === "*") {
      i += 2;
      while (i < text.length && !(text[i] === "*" && text[i + 1] === "/")) i++;
      i++;
    } else out += c;
  }
  return out.replace(/,(\s*[}\]])/g, "$1");
}

// Top-level "vars" and every "env.<name>.vars" (wrangler environments).
export function wranglerVarViolations(wranglerText) {
  const cfg = JSON.parse(stripJsonc(wranglerText));
  const blocks = [["vars", cfg.vars], ...Object.entries(cfg.env ?? {}).map(([n, e]) => [`env.${n}.vars`, e?.vars])];
  const bad = [];
  for (const [where, vars] of blocks)
    for (const k of Object.keys(vars ?? {}))
      if (k === "SYNFRA_BUILD_TARGET" || E1_OVERRIDE_VARS.includes(k)) bad.push(`${where}.${k}`);
  return bad;
}

export function resolveBuildTarget(env = process.env, { wranglerText } = {}) {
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
  if (target === "") {
    const inEnv = E1_OVERRIDE_VARS.filter((k) => k !== "OFFLINE_MODE" && (env[k] ?? "") !== "");
    if (inEnv.length) {
      throw new Error(
        `Cloudflare build refused: ${inEnv.join(", ")} set in the build environment. These only apply off Cloudflare ` +
          "(docs/DISASTER-RECOVERY.md). Remove them from the shell / .env.local before building."
      );
    }
    const inWrangler = wranglerText ? wranglerVarViolations(wranglerText) : [];
    if (inWrangler.length) {
      throw new Error(`Cloudflare build refused: wrangler.jsonc "vars" sets ${inWrangler.join(", ")}. Remove them — they must never reach production.`);
    }
  }
  return target === "" ? "cloudflare" : target;
}

// Extra next.config fields for the target. Cloudflare gets only the pinned
// target (env.SYNFRA_BUILD_TARGET = "cloudflare"); nothing else changes.
export function buildTargetConfig(target) {
  // The target is compiled into every bundle, so a runtime variable (for
  // example one added in the Cloudflare dashboard) cannot change it.
  const pinned = { env: { SYNFRA_BUILD_TARGET: target } };
  if (target === "cloudflare") return pinned;
  const extra = { ...pinned, output: "standalone" };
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
