// E1 offline mode: stand-in for "@clerk/nextjs/server".
//
// Only bundled when SYNFRA_BUILD_TARGET=offline (next.config.ts alias).
// Implements only what this codebase imports: auth, currentUser,
// clerkClient, clerkMiddleware, createRouteMatcher.
//
// Second guard: every call refuses to answer unless OFFLINE_MODE=true is
// also set at runtime, so a mis-built image cannot hand out the owner
// identity on a server where offline mode was never switched on.

import { NextResponse, type NextRequest, type NextFetchEvent } from "next/server";

function assertOffline() {
  if (process.env.OFFLINE_MODE !== "true" || process.env.SYNFRA_BUILD_TARGET !== "offline") {
    throw new Error("Offline auth stand-in used without OFFLINE_MODE=true and SYNFRA_BUILD_TARGET=offline — refusing.");
  }
}

const userId = () => process.env.NEXT_PUBLIC_OFFLINE_USER_ID || "offline-owner";
const token = () => process.env.NEXT_PUBLIC_OFFLINE_USER_JWT || null;

function offlineUser() {
  const name = process.env.NEXT_PUBLIC_OFFLINE_USER_NAME || "Local Owner";
  const email = process.env.NEXT_PUBLIC_OFFLINE_USER_EMAIL || "owner@localhost";
  const [firstName, ...rest] = name.split(" ");
  return {
    id: userId(),
    firstName,
    lastName: rest.join(" ") || null,
    fullName: name,
    username: null,
    imageUrl: "",
    primaryEmailAddress: { emailAddress: email },
    emailAddresses: [{ emailAddress: email }],
  };
}

type AuthObject = {
  userId: string;
  sessionId: string;
  getToken: () => Promise<string | null>;
  protect: () => Promise<AuthObject>;
};

function authObject(): AuthObject {
  const a: AuthObject = {
    userId: userId(),
    sessionId: "offline-session",
    getToken: async () => token(),
    protect: async () => a,
  };
  return a;
}

export async function auth(): Promise<AuthObject> {
  assertOffline();
  return authObject();
}
auth.protect = async () => auth();

export async function currentUser() {
  assertOffline();
  return offlineUser();
}

export async function clerkClient() {
  assertOffline();
  return {
    users: { getUser: async () => offlineUser() },
    authenticateRequest: async () => ({
      status: "signed-in",
      token: token(),
      toAuth: () => ({ userId: userId() }),
    }),
  };
}

type Handler = (
  authFn: typeof auth,
  req: NextRequest,
  event: NextFetchEvent
) => Promise<Response | NextResponse | undefined> | Response | NextResponse | undefined;

export function clerkMiddleware(handler?: Handler) {
  return async (req: NextRequest, event: NextFetchEvent) => {
    if (!handler) return NextResponse.next();
    return (await handler(auth, req, event)) ?? NextResponse.next();
  };
}

// Supports the two pattern forms used in proxy.ts: "/x(.*)" and ":param".
export function createRouteMatcher(patterns: string[]) {
  // Patterns are literal path text plus "(.*)" (already regex) and ":param".
  const res = patterns.map((p) => new RegExp(`^${p.replace(/:[A-Za-z]+/g, "[^/]+")}$`));
  return (req: NextRequest) => res.some((r) => r.test(req.nextUrl.pathname));
}
