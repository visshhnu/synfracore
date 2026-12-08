import { PREMIUM_FREE_DURING_LAUNCH } from "./config";

// Premium-access check, isolated to one function so wiring a real Razorpay/
// Stripe subscription check later (payments not yet integrated — see
// CLAUDE.md) is a one-function change with no route/schema/caller change.
//
// Launch period (CC-TASK-P1): while PREMIUM_FREE_DURING_LAUNCH is true, any
// signed-in user has access to any is_premium content. The caller has
// already required sign-in — this function is only ever reached with a real
// user id.
export async function hasActivePremiumAccess(userId: string): Promise<boolean> {
  if (PREMIUM_FREE_DURING_LAUNCH) return true;

  // Placeholder for the future subscription lookup (payments not built yet).
  // userId is intentionally accepted (unused today) so the real
  // implementation's signature is already correct — it will need to look up
  // a subscription row keyed by user_id.
  //
  // This still returns true, so nobody is locked out by accident. It also
  // means setting the flag to false does NOT start charging on its own: the
  // labels would say "needs a premium plan" while every signed-in user
  // still gets in. Write the real lookup here BEFORE the flag is set to false.
  void userId;
  return true;
}
