import { NextRequest, NextResponse } from "next/server";
import { getAuthSafely } from "@/lib/clerk/authFallback";
import { createServiceRoleClient } from "@/lib/supabase/serviceRole";
import { hasContent } from "@/lib/content";
import { withTrackModules } from "@/lib/progress/trackProgress";
import { withPrepItems } from "@/lib/progress/prepProgress";
import { validateProgressBody } from "@/lib/progress/validate";
import { writeActivity, writeResult, writeSection } from "@/lib/progress/server";
import { isMemoryRateLimited } from "@/lib/progress/memoryLimit";
import { MAX_BODY_BYTES } from "@/lib/progress/types";

// G0 — POST /api/progress: one signed-in progress write (a section tick, a
// practice result, or an activity row). The user id comes ONLY from the
// Clerk session (getAuthSafely), never from the body. Callers are client
// components on static pages (lib/progress/useSaveProgress.ts); the pages
// themselves stay static — only this route is dynamic.
export async function POST(req: NextRequest) {
  const { userId } = await getAuthSafely();
  if (!userId) return NextResponse.json({ ok: false, error: "sign in to save progress" }, { status: 401 });

  // JSON only: a cross-site <form> cannot send application/json without a
  // CORS preflight, so this closes the form-POST (CSRF) route on top of
  // Clerk's SameSite=Lax session cookie.
  if (!(req.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ ok: false, error: "send application/json" }, { status: 415 });
  }
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) return NextResponse.json({ ok: false, error: "body too large" }, { status: 413 });

  // 60 writes a minute per user per isolate: far above real use (a tick or
  // a finished set every few seconds), low enough to stop a runaway loop.
  if (isMemoryRateLimited(`progress:${userId}`, 60, 60_000)) {
    return NextResponse.json({ ok: false, error: "too many requests" }, { status: 429 });
  }

  const raw = await req.text();
  const parsed = validateProgressBody(raw, withPrepItems(withTrackModules(hasContent)));
  if (!parsed.ok) return NextResponse.json({ ok: false, error: parsed.error }, { status: parsed.status });

  try {
    const db = createServiceRoleClient();
    const body = parsed.value;
    if (body.type === "section") await writeSection(db, userId, body);
    else if (body.type === "result") await writeResult(db, userId, body);
    else await writeActivity(db, userId, body);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/progress failed:", err);
    return NextResponse.json({ ok: false, error: "could not save" }, { status: 500 });
  }
}
