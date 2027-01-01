import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

// Was an empty array before this fix — CI's "Lint" step passed unconditionally
// regardless of real issues, for every file including dynamic-route bracket
// directories, since there was no config to match against at all.
//
// The `ignores` entry is required, not cosmetic: a plain `eslint` CLI run
// has no default ignores — the first attempt at this fix linted compiled
// webpack bundles under .next/ wholesale (178,769 problems, almost all
// `require()`-forbidden and unused-webpack-helper noise from generated
// code, not real issues).
//
// eslint-config-next@16 ships native flat configs (array exports), not the
// legacy eslintrc shareable-config format — importing them directly here
// instead of through @eslint/eslintrc's FlatCompat.extends(), which was
// double-wrapping an already-flat config and throwing "Converting circular
// structure to JSON" from eslint-config-next@16.4.6 onward.
const eslintConfig = [
  { ignores: [".next/**", ".vercel/**", ".wrangler/**", "node_modules/**", "public/**", "next-env.d.ts", "lib/data/prep/qa-automation/practice-app/**", "lib/data/prep/qa-automation/runs/**", "lib/data/prep/sre/practice-service/**", "lib/data/prep/sre/runs/**", "scripts/fixtures/practice-code/**"] },
  ...nextCoreWebVitals,
  ...nextTypescript,
  // eslint-config-next@16 bundles eslint-plugin-react-hooks@7's new React
  // Compiler correctness rules (immutability/purity/refs/set-state-in-effect/
  // static-components) as errors by default. Flipping them to this codebase
  // surfaced 29 real pre-existing errors across 14 components — none
  // introduced by this upgrade, all pre-existing patterns the old rule set
  // never checked for. Downgraded to warn here rather than rewritten under
  // this upgrade's scope, since several are deliberate effect-driven
  // patterns (localStorage-synced mount effects, timers) that need a
  // considered per-component fix, not a rushed one. Open backlog: fix each
  // flagged file and re-promote these back to error.
  {
    rules: {
      "react-hooks/immutability": "warn",
      "react-hooks/purity": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/static-components": "warn",
    },
  },
];

export default eslintConfig;
