// CC-TASK-P1 — the one switch for the launch period.
//
// While true, premium content is free for any signed-in user and shown as
// "Free during launch". Set to false only when real payments are live.
export const PREMIUM_FREE_DURING_LAUNCH = true;

// Flipping the flag to false is NOT enough on its own to start charging:
// lib/billing/access.ts must first get a real subscription lookup (its
// placeholder still lets every signed-in user in), and /premium, About and
// Terms must be rewritten.
// `npm run test:premium` (scripts/test-premium-config.mjs) keeps the flag,
// the access check and the labels below in step.

export type PremiumLabel = {
  /** Short text for the badge on a premium paper. */
  badge: string;
  /** One or more plain sentences shown under a premium paper's details. */
  note: string;
};

const LAUNCH_LABEL: PremiumLabel = {
  badge: "✨ Premium · Free during launch",
  note: "Premium papers are free for signed-in users during our launch period. Later they may need a paid plan. Core lessons always stay free.",
};

const PAID_LABEL: PremiumLabel = {
  badge: "✨ Premium",
  note: "This paper needs a premium plan.",
};

/** The wording for premium content. Call it with no argument everywhere,
 * so the labels always follow the flag. The argument exists for the one
 * message that describes the "payments are live" state on purpose (the
 * `?locked=1` notice on a paper page) and for the test. */
export function premiumLabel(freeDuringLaunch: boolean = PREMIUM_FREE_DURING_LAUNCH): PremiumLabel {
  return freeDuringLaunch ? LAUNCH_LABEL : PAID_LABEL;
}

/** Shown to a signed-out visitor on a premium paper while the launch
 * period is on. Starting any paper already needs sign-in (see
 * app/api/question-bank/start/route.ts) — this only says so up front. */
export const PREMIUM_SIGN_IN_PROMPT = "Sign in (free) to start this premium paper.";

const PYQ_SIGN_IN_LAUNCH = "Sign in (free) to see the full model answers — premium is free during launch.";
const PYQ_SIGN_IN_PAID = "Sign in to see the full model answers.";

/** Shown to a signed-out visitor on a /pyq-bank/[slug] page. Follows the
 * flag, so it stops saying "free during launch" the day the flag is false. */
export function pyqSignInPrompt(freeDuringLaunch: boolean = PREMIUM_FREE_DURING_LAUNCH): string {
  return freeDuringLaunch ? PYQ_SIGN_IN_LAUNCH : PYQ_SIGN_IN_PAID;
}

/** The page that explains what Premium is. */
export const PREMIUM_INFO_PATH = "/premium";
