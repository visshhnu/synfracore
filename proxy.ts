import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest, type NextFetchEvent } from "next/server";

// clerkMiddleware() throws synchronously on every request if its keys aren't
// configured in the deployment environment (confirmed against @clerk/nextjs
// source — see throwMissingPublishableKeyError). Since middleware runs before
// any page renders, that throw takes down the entire site, not just auth
// pages. Guard it: fall back to a no-op pass-through until the real Clerk
// keys are set in the hosting platform's environment variables (they only
// ever existed in the gitignored .env.local, which never gets deployed).
const hasClerkKeys = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
);

// Routes that require sign-in AND get their signed-out handling enforced
// here, at the middleware level, via auth.protect(). Every academy/roadmap/
// marketing page stays public by design — "all domains remain explorable" is
// a product decision, not just a UI default. /admin is NOT in this list —
// see the comment above its own definition below for why. /settings is ALSO
// deliberately not in this list (removed 2026-09-12, added then removed the
// same week): /settings/social turned out to be admin-only, not a per-user
// feature (a real gap found through actual use — any signed-in visitor could
// otherwise connect their own Telegram channel), so it now follows /admin's
// exact posture instead — see app/settings/social/page.tsx's own comment.
const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/onboarding(.*)",
  "/profile(.*)",
  "/question-bank/:paperSlug/attempt(.*)",
]);

// Product decision (2026-07-10, resolves 3.7's open question): /dashboard and
// /onboarding redirect a signed-out visitor to /sign-in explicitly — there's
// nothing sensitive about confirming these pages exist, and that's normal UX
// for any app. /question-bank/[paperSlug]/attempt(.*) joins this list for the
// same reason (2026-07-13): the practice/results screens are meaningless
// without a signed-in attempt owner, so there's nothing to hide by confirming
// the URL shape exists — unlike /admin below. Note this is defense-in-depth
// only: the actual "can't start a paper" enforcement lives in
// startAttemptAction (app/question-bank/actions.ts), since the Start button's
// request is a Server Action POST against the (public) paper landing page
// URL, not a navigation to /attempt/... — middleware never sees that URL
// until after the action has already decided to redirect there. The catalog
// (/question-bank) and a paper's landing page (/question-bank/[paperSlug])
// deliberately stay OUT of this matcher — both remain publicly browsable.
const isRedirectOnSignedOut = createRouteMatcher([
  "/dashboard(.*)",
  "/onboarding(.*)",
  "/question-bank/:paperSlug/attempt(.*)",
]);

// /admin deliberately does NOT go through auth.protect() here at all — this
// is a second, distinct fix (2026-07-11), not just "leave it as the other
// branch of the above decision". auth.protect()'s default (no explicit
// redirect) signed-out behavior calls notFound() from *middleware*, which
// Clerk implements as an internal NextResponse.rewrite() to a deliberately
// nonexistent path (`/clerk_<timestamp>`) — relying on Next.js's normal
// "no matching route" handling to render our custom not-found.tsx. Confirmed
// live (2026-07-11) that this specific rewrite-to-a-fake-path pattern doesn't
// work correctly on @cloudflare/next-on-pages: multiple independent, already-
// filed issues against the adapter (cloudflare/next-on-pages#177, #283, #546)
// document exactly this — a rewrite to a path that isn't a real route falls
// through to default/home-page handling instead of the intended not-found
// page. Live testing confirmed the exact symptom: a signed-out visit to
// /admin briefly flashed the real 404, then fell through to the homepage —
// on both a cold fresh visit and right after sign-out, ruling out the
// separate, already-documented afterSignOutUrl quirk (Phase 4) as the cause.
// This means /admin's "hide via 404" design intent likely never worked
// reliably in production on this adapter — not a regression from any of
// today's or yesterday's changes (confirmed via git diff that this exact
// auth.protect() call was byte-identical before and after the 3.7 fix).
//
// The fix: don't rely on middleware's notFound()-via-fake-rewrite mechanism
// at all for /admin. clerkMiddleware() below still runs for every request
// (it's not scoped to isProtectedRoute — see the matcher config at the
// bottom), so Clerk's auth context is still correctly established for
// /admin; admin/page.tsx's own Server Component calls notFound() directly
// (already did, for the signed-in-but-not-admin role check) — a native,
// officially-supported use of notFound() that doesn't go through this
// broken middleware rewrite path, and correctly renders a stable 404.

// /privacy and /terms render dynamically on every request (Cloudflare
// compiles them into a Function, like nearly every route here), which means
// next.config.ts's headers() rule for them never applies — Cloudflare Pages'
// _headers mechanism (what next-on-pages compiles headers() into) explicitly
// does not apply to Function-rendered routes, only genuinely static assets.
// Confirmed via a live check: the header showed in local `next dev` but was
// absent on production. Setting it here instead works because middleware
// runs on every request, Function-rendered or not, and can mutate the
// outgoing response directly.
const CACHEABLE_PATHS = new Set(["/privacy", "/terms"]);

function withCacheHeaders(req: NextRequest, res: NextResponse) {
  if (CACHEABLE_PATHS.has(new URL(req.url).pathname)) {
    res.headers.set("Cache-Control", "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400");
  }
  return res;
}

// Stage 2 F4: this exact "no Clerk keys" state already caused one production
// incident (missing CLERK_SECRET_KEY on Cloudflare Pages — the onboarding
// page showed a raw Clerk internal error to real visitors). At the time, no
// unauthorized data was exposed only because currentUser()/auth() calls
// inside dashboard/admin/onboarding also fail without Clerk configured, and
// those pages' own null-profile / notFound() checks happened to catch it —
// an accidental second layer, not a designed one. Keep the no-crash
// pass-through for public routes (clerkMiddleware() itself throws
// synchronously without keys, which would otherwise take down the whole
// site), but protected routes must fail closed on their own, not rely on
// downstream pages continuing to compensate correctly forever.
// Real bug found live via Search Console (2026-09-17): next.config.ts's
// `/academies/infrastructure/:path* -> /academies/devops/:path*` redirect
// (the infrastructure->devops slug-rename alias) blindly reinserts whatever
// it captures for `:path*` into the destination. A request for the exact
// literal string "/academies/infrastructure/:path*" -- which some external
// crawler/tool did make, almost certainly by lifting the pattern straight
// out of this public repo's next.config.ts rather than following a real
// in-app link -- gets the wildcard segment captured AS that literal text,
// producing a 308 to "/academies/devops/:path*", an equally nonexistent
// destination. No real technology/section slug in this app ever contains a
// literal ":" or "*" character, so any request path that does is
// unconditionally garbage (never a legitimate parameter value) -- reject it
// here, before it can reach that redirect rule or any real route.
function hasMalformedPlaceholderSegment(pathname: string): boolean {
  return pathname.includes(":") || pathname.includes("*");
}

function fallbackMiddleware(req: NextRequest) {
  if (hasMalformedPlaceholderSegment(req.nextUrl.pathname)) {
    return new NextResponse(null, { status: 404 });
  }
  if (isProtectedRoute(req)) {
    return NextResponse.redirect(new URL("/sign-in", req.url));
  }
  return withCacheHeaders(req, NextResponse.next());
}

// 2026-11-25 — CPU-limit fix. These page trees are prerendered at build time
// and never call auth()/currentUser() on the server (the Navbar's signed-in
// state is handled client-side by ClerkProvider), so running Clerk's
// middleware on them only burns Worker CPU on every visit and crawler hit.
// They get the cheap fallback path instead (same malformed-path 404 + cache
// headers). Anything that DOES need server-side auth — /api, /dashboard,
// /onboarding, /profile, /admin, /settings, /question-bank, /pyq-bank,
// /schemes, /sign-in, /sign-up — is NOT listed and still runs through Clerk.
// Adding a page here that later starts calling auth() would silently break
// it, so only list fully public, prerendered trees.
const PUBLIC_STATIC_PREFIXES = [
  "/academies", "/blog", "/roadmaps", "/learn", "/careers", "/career",
  "/certifications", "/about", "/privacy", "/terms", "/contact", "/community",
  "/interview", "/labs", "/projects", "/pyqs", "/troubleshooting", "/search",
  "/ai-assistant", "/resume-builder", "/practice", "/emr-practice", "/daily",
  "/hi", "/unsubscribe", "/premium", "/prep", "/paths", "/llms.txt",
];

function isPublicStaticPath(pathname: string): boolean {
  if (pathname === "/") return true;
  return PUBLIC_STATIC_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

const clerkHandler = hasClerkKeys
  ? clerkMiddleware(async (auth, req) => {
      if (hasMalformedPlaceholderSegment(req.nextUrl.pathname)) {
        return new NextResponse(null, { status: 404 });
      }
      if (isProtectedRoute(req)) {
        if (isRedirectOnSignedOut(req)) {
          await auth.protect({ unauthenticatedUrl: new URL("/sign-in", req.url).toString() });
        } else {
          await auth.protect();
        }
      }
      return withCacheHeaders(req, NextResponse.next());
    })
  : fallbackMiddleware;

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  if (isPublicStaticPath(req.nextUrl.pathname)) {
    return fallbackMiddleware(req);
  }
  return clerkHandler(req, event);
}

export const config = {
  // Static files skip the proxy. sql|bas (Phase 3, 2026-12-19): prep-workbook
  // practice files under public/downloads/prep/ (.bas = Excel VBA module; .sh added in
  // Phase 9 for the DevOps practice script; .txt added in Phase 10 for the
  // Kubernetes workbook's saved kubectl output. /robots.txt is public and needs
  // no auth either. log|json|jsonl|pcap added in PREP13 for the SOC workbook's
  // practice logs; this also covers the AI-DevOps workbook's app.log. py added
  // in PREP15 for the AI Engineer workbook's MCP server file. mjs, ts and yml
  // added in PREP16 for the QA & Test Automation workbook's practice app
  // (server.mjs, pricing.mjs, playwright.config.ts, qa-ci-workflow.yml).
  // check:static-no-auth fails if any file type under public/downloads/ would
  // reach Clerk).
  matcher: [
    "/((?!_next|.*\\.(?:html?|css|js|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|md|sql|bas|sh|txt|log|json|jsonl|pcap|py|mjs|ts|yml)).*)",
    "/(api|trpc)(.*)",
  ],
};
