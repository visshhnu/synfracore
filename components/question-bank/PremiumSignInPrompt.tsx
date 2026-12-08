"use client";

import { useAuth } from "@clerk/nextjs";
import { PREMIUM_FREE_DURING_LAUNCH, PREMIUM_SIGN_IN_PROMPT } from "@/lib/billing/config";

// CC-TASK-P1 Part 2: tells a signed-out visitor on a premium paper that
// signing in is free. Wording only — it changes nothing about access. The
// Start button's own /api/question-bank/start call already sends a
// signed-out visitor to sign-in.
//
// Client component for the same reason as AttemptStatusButtons: signing in
// or out through the Navbar's modal does not re-run the page's server
// render, so the server's snapshot (`initialSignedIn`) is only trusted
// until Clerk has loaded in the browser.
export default function PremiumSignInPrompt({ initialSignedIn }: { initialSignedIn: boolean }) {
  const { isLoaded, isSignedIn } = useAuth();
  const signedIn = isLoaded ? !!isSignedIn : initialSignedIn;
  if (!PREMIUM_FREE_DURING_LAUNCH || signedIn) return null;
  return (
    <p style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-1)", marginBottom: "16px" }}>
      {PREMIUM_SIGN_IN_PROMPT}
    </p>
  );
}
