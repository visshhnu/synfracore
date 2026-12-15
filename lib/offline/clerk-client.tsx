"use client";
// E1 offline mode: stand-in for "@clerk/nextjs" (client side).
//
// Only ever bundled when SYNFRA_BUILD_TARGET=offline — next.config.ts
// aliases "@clerk/nextjs" to this file for that build and nothing else.
// The Cloudflare production build never sees it.
//
// Clerk cannot run without the internet, so offline mode has exactly one
// user: the local owner, always signed in. The token handed to Supabase
// is a long-lived local JWT signed with the local PostgREST secret
// (scripts/backup/make-local-keys.mjs) — it means nothing to the real
// Supabase project.
//
// Implements only what this codebase imports (checked with grep, E1 Part 0):
// ClerkProvider, useAuth, useUser, useSession, useClerk, SignInButton,
// UserButton, SignIn, SignUp.

import { useEffect, type ReactNode } from "react";

const LABEL = "Offline mode — local only";
const USER_ID = process.env.NEXT_PUBLIC_OFFLINE_USER_ID || "offline-owner";
const USER_NAME = process.env.NEXT_PUBLIC_OFFLINE_USER_NAME || "Local Owner";
const USER_EMAIL = process.env.NEXT_PUBLIC_OFFLINE_USER_EMAIL || "owner@localhost";
const USER_JWT = process.env.NEXT_PUBLIC_OFFLINE_USER_JWT || "";

const [firstName, ...rest] = USER_NAME.split(" ");
const offlineUser = {
  id: USER_ID,
  fullName: USER_NAME,
  firstName,
  lastName: rest.join(" ") || null,
  username: null,
  imageUrl: "",
  primaryEmailAddress: { emailAddress: USER_EMAIL },
  emailAddresses: [{ emailAddress: USER_EMAIL }],
};

const getToken = async () => USER_JWT || null;
const session = { id: "offline-session", getToken, user: offlineUser };
const notAvailable = () => {
  if (typeof window !== "undefined") window.alert(`${LABEL}: account settings need the internet (Clerk).`);
};

export function ClerkProvider({ children }: { children: ReactNode; [k: string]: unknown }) {
  // The provider wraps <html>, so the label is added to <body> after mount.
  useEffect(() => {
    if (document.getElementById("synfra-offline-banner")) return;
    const el = document.createElement("div");
    el.id = "synfra-offline-banner";
    el.setAttribute("role", "status");
    el.textContent = `${LABEL} · signed in as ${USER_NAME}`;
    el.style.cssText =
      "position:fixed;bottom:12px;left:12px;z-index:9999;background:#7c2d12;color:#fff;" +
      "font:600 12px/1.4 system-ui,sans-serif;padding:6px 10px;border-radius:8px;opacity:.92";
    document.body.appendChild(el);
  }, []);
  return <>{children}</>;
}

export function useAuth() {
  return { isLoaded: true, isSignedIn: true, userId: USER_ID, sessionId: session.id, getToken, signOut: async () => notAvailable() };
}

export function useUser() {
  return { isLoaded: true, isSignedIn: true, user: offlineUser };
}

export function useSession() {
  return { isLoaded: true, isSignedIn: true, session };
}

export function useClerk() {
  return {
    loaded: true,
    session,
    user: offlineUser,
    openUserProfile: notAvailable,
    openSignIn: notAvailable,
    signOut: async () => notAvailable(),
  };
}

export function SignInButton({ children }: { children?: ReactNode; [k: string]: unknown }) {
  return <>{children ?? <button type="button">Sign in</button>}</>;
}

export function UserButton() {
  return (
    <span title={LABEL} style={{ fontSize: "12px", fontWeight: 600, padding: "4px 8px", borderRadius: "999px", background: "#7c2d12", color: "#fff" }}>
      {USER_NAME} · offline
    </span>
  );
}

function OfflineAuthNotice() {
  return (
    <div style={{ maxWidth: 420, padding: 24, border: "1px solid var(--border)", borderRadius: 12 }}>
      <strong>{LABEL}</strong>
      <p>Sign-in needs the internet. In offline mode you are always signed in as {USER_NAME}.</p>
      <a href="/dashboard">Go to the dashboard</a>
    </div>
  );
}
export const SignIn = OfflineAuthNotice;
export const SignUp = OfflineAuthNotice;
