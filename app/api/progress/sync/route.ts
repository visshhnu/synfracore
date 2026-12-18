import { NextRequest, NextResponse } from "next/server";
import { getAuthSafely } from "@/lib/clerk/authFallback";
import { createServiceRoleClient } from "@/lib/supabase/serviceRole";
import { hasContent } from "@/lib/content";
import { withTrackModules } from "@/lib/progress/trackProgress";
import { withPrepItems } from "@/lib/progress/prepProgress";
import { getBlogKv, isRateLimited } from "@/lib/rateLimit";
import { validateSyncBody } from "@/lib/progress/validate";
import { syncProgress } from "@/lib/progress/server";
import { MAX_SYNC_BODY_BYTES, SYNC_ROW_CAP } from "@/lib/progress/types";

// G0 — POST /api/progress/sync: the one-time merge of a browser's
// localStorage progress into the signed-in user's account. UNION ONLY: it
// adds completions and results, never deletes or downgrades a DB row, and
// handles at most SYNC_ROW_CAP (2,000) rows per call (the client sends
// larger sets in chunks). Returns every completed section so the browser
// can show ticks made on other devices.
export async function POST(req: NextRequest) {
  const { userId } = await getAuthSafely();
  if (!userId) return NextResponse.json({ ok: false, error: "sign in to sync progress" }, { status: 401 });

  // JSON only: a cross-site <form> cannot send application/json without a
  // CORS preflight, so this closes the form-POST (CSRF) route on top of
  // Clerk's SameSite=Lax session cookie.
  if (!(req.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ ok: false, error: "send application/json" }, { status: 415 });
  }
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > MAX_SYNC_BODY_BYTES) return NextResponse.json({ ok: false, error: "body too large" }, { status: 413 });

  // KV-backed (lib/rateLimit.ts): sync runs about once per user per browser,
  // so the KV write budget is not at risk here. Fails open without KV.
  if (await isRateLimited(getBlogKv(), `progress-sync:${userId}`, 20, 3600)) {
    return NextResponse.json({ ok: false, error: "too many requests" }, { status: 429 });
  }

  const parsed = validateSyncBody(await req.text(), withPrepItems(withTrackModules(hasContent)));
  if (!parsed.ok) return NextResponse.json({ ok: false, error: parsed.error }, { status: parsed.status });

  try {
    const outcome = await syncProgress(createServiceRoleClient(), userId, parsed.value, SYNC_ROW_CAP);
    return NextResponse.json({ ok: true, ...outcome });
  } catch (err) {
    console.error("POST /api/progress/sync failed:", err);
    return NextResponse.json({ ok: false, error: "could not sync" }, { status: 500 });
  }
}
