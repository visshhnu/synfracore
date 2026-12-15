import { NextRequest, NextResponse } from "next/server";
import { getAuthSafely } from "@/lib/clerk/authFallback";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTrack } from "@/lib/data/tracks/cybersecurity";
import { TRACK_ACADEMY, trackProgress } from "@/lib/progress/trackProgress";
import { isMemoryRateLimited } from "@/lib/progress/memoryLimit";
import { bestPct, certificateEligibility, certificateId, isUsableCertSecret, pctOf } from "@/lib/tracks/mockExam";

// SEC1 Stage 3 — GET /api/certificate/<track>: is the signed-in user's
// completion certificate earned? Read-only. The user id comes ONLY from the
// Clerk session, and both reads use the user's own RLS-scoped client
// (lesson_progress and practice_results "read own" policies), never the
// service role. The response carries no name or email: the page takes the
// name from the Clerk profile in the browser. The URL holds only the
// track's slug — no personal data.
//
// Rules: every module of the track ticked (lesson_progress, pseudo-academy
// "roadmaps", status completed) AND a best mock-exam result
// (practice_results, kind practice-set, item_id = the track's mock set) at
// or above the track's pass mark.
//
// Certificate IDs are HMAC-SHA-256 with the Workers secret CERT_ID_SECRET
// (owner step: `npx wrangler secret put CERT_ID_SECRET`, see
// docs/OPERATIONAL-GUIDE.md). Without a usable secret this route answers
// 503 and never falls back to a plain hash.
type Ctx = { params: Promise<{ track: string }> };

const noStore = { "cache-control": "private, no-store" };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const { track: slug } = await params;
  const track = getTrack(slug);
  if (!track?.mockExam) return NextResponse.json({ ok: false, error: "unknown track" }, { status: 404, headers: noStore });

  const secret = process.env.CERT_ID_SECRET;
  if (!isUsableCertSecret(secret)) {
    console.error("GET /api/certificate: CERT_ID_SECRET is not set (or shorter than the minimum)");
    return NextResponse.json({ ok: false, error: "certificates are not available right now" }, { status: 503, headers: noStore });
  }

  const { userId } = await getAuthSafely();
  if (!userId) return NextResponse.json({ ok: false, error: "sign in to see your certificate" }, { status: 401, headers: noStore });
  if (isMemoryRateLimited(`certificate:${userId}`, 30, 60_000)) {
    return NextResponse.json({ ok: false, error: "too many requests" }, { status: 429, headers: noStore });
  }

  try {
    const db = createSupabaseServerClient();
    const [ticks, results] = await Promise.all([
      db.from("lesson_progress")
        .select("section_slug, completed_at")
        .eq("user_id", userId).eq("academy_slug", TRACK_ACADEMY).eq("technology_slug", track.slug).eq("status", "completed"),
      db.from("practice_results")
        .select("score, total, created_at")
        .eq("user_id", userId).eq("kind", "practice-set").eq("item_id", track.mockExam.setSlug)
        .order("created_at", { ascending: true }),
    ]);
    if (ticks.error) throw ticks.error;
    if (results.error) throw results.error;

    const tickRows = (ticks.data ?? []) as { section_slug: string; completed_at: string | null }[];
    const resultRows = (results.data ?? []) as { score: number; total: number; created_at: string }[];
    const progress = trackProgress(track, tickRows.map((r) => r.section_slug));
    const best = bestPct(resultRows);
    const e = certificateEligibility(progress.done, progress.total, best, track.mockExam.passPct);

    let certificate: { id: string; issuedOn: string; mockPct: number } | null = null;
    if (e.eligible) {
      // Issued on the day the second condition was met: the later of the
      // last module tick and the first passing mock attempt.
      const valid = new Set(track.modules.map((m) => m.slug));
      const lastTick = tickRows.filter((r) => valid.has(r.section_slug)).map((r) => r.completed_at ?? "").sort().at(-1) ?? "";
      const firstPass = resultRows.find((r) => pctOf(r.score, r.total) >= track.mockExam!.passPct)?.created_at ?? "";
      const issued = [lastTick, firstPass].sort().at(-1) || new Date().toISOString();
      certificate = {
        id: await certificateId(userId, track.slug, track.mockExam.certificateCode, secret),
        issuedOn: issued.slice(0, 10),
        mockPct: best ?? 0,
      };
    }
    return NextResponse.json({ ok: true, ...e, certificate }, { headers: noStore });
  } catch (err) {
    console.error("GET /api/certificate failed:", err);
    return NextResponse.json({ ok: false, error: "could not check right now" }, { status: 500, headers: noStore });
  }
}
