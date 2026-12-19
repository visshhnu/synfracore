import Link from "next/link";
import { auth, currentUser } from "@clerk/nextjs/server";
import { ensureUserRecord } from "@/lib/supabase/ensureUser";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { academies } from "@/lib/data/academies";
import { getSectionTotalsByAcademy } from "@/lib/content";
import { EMPTY_DASHBOARD_DATA, getDashboardData, loadDashboard } from "@/lib/progress/dashboard";
import { trackProgressFromRows, trackProgressLabel } from "@/lib/progress/trackProgress";
import { prepProgressFromRows } from "@/lib/progress/prepProgress";
import { continueItems, resultHref, resultScoreText, resultTitle } from "@/lib/progress/present";
import { percentComplete, STREAK_RULE, streakDays } from "@/lib/progress/stats";

export const metadata = { title: "Dashboard" };

const ACTIVITY_LABELS: Record<string, string> = {
  lesson_viewed: "Viewed",
  lesson_completed: "Completed",
  quiz_attempted: "Took a quiz in",
  bookmark_added: "Bookmarked",
  onboarding_completed: "Completed onboarding",
  practice_completed: "Finished",
  progress_synced: "Synced progress from a browser",
};

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default async function DashboardPage() {
  // PERF4: one Clerk call, one upsert, 7 reads; the reads no longer wait
  // for Clerk or the upsert (lib/progress/dashboard.ts loadDashboard()).
  // currentUser() is a real network call to Clerk's backend API — called
  // once, guarded, and handed to ensureUserRecord() (Clerk's dev/test keys
  // rate-limit hard; two unguarded calls per load used to throw here).
  const { clerkUser, profile, syncError, data } = await loadDashboard({
    getClerkUser: () =>
      currentUser().catch((err) => {
        console.error("currentUser() failed — rendering dashboard in a degraded, signed-out-looking state instead of crashing:", err);
        return null;
      }),
    // Already verified by clerkMiddleware for this request: no network call.
    getSessionUserId: async () => (await auth()).userId,
    ensureUser: (user) => ensureUserRecord(user),
    // Page-level safety net: a client-construction failure (bad env var,
    // unexpected throw) must not crash the page — fall back to the empty
    // state exactly like "no data yet" would look.
    fetchData: async (uid) => {
      try {
        return await getDashboardData(createSupabaseServerClient(), uid);
      } catch (err) {
        console.error("Dashboard data fetch failed — rendering empty state instead of crashing:", err);
        return EMPTY_DASHBOARD_DATA;
      }
    },
  });
  const { domainPrefs, progressSummary, recentActivity, bookmarks, quizSummary, practiceResults, activityTimes, trackRows, prepRows } = data;

  const displayName = profile?.full_name || clerkUser?.fullName || clerkUser?.firstName || "there";
  const avatarUrl = profile?.avatar_url || clerkUser?.imageUrl;
  const onboardingCompleted = profile?.onboarding_completed ?? false;
  const isAdmin = profile?.role === "admin";

  const interestedAcademies = academies.filter(a => domainPrefs.includes(a.slug));
  // Explicit flagship-slug fallback, not a positional slice — same fix as
  // app/page.tsx's AcademyExplorer, and for the same reason: a plain
  // academies.slice(0,4) only ever showed sensible defaults because the
  // array happened to list core tech academies first before the 2026-08-30
  // alphabetical reorder.
  const FALLBACK_RECOMMENDED_SLUGS = ["devops", "cloud", "ai", "databases"];
  const recommendedAcademies = interestedAcademies.length > 0
    ? interestedAcademies
    : FALLBACK_RECOMMENDED_SLUGS.map(slug => academies.find(a => a.slug === slug)!).filter(Boolean);
  const touchedSlugs = new Set(progressSummary.map(p => p.academySlug));
  const progressAcademies = academies.filter(a => touchedSlugs.has(a.slug));

  // G0: "Continue where you left off" = the last 3 distinct places, % complete
  // = completed sections ÷ the academy's registered sections, and a UTC streak.
  const continueList = continueItems(recentActivity, 3);
  const sectionTotals = getSectionTotalsByAcademy();
  const streak = streakDays(activityTimes, new Date().toISOString());
  const feed = recentActivity.slice(0, 6);
  const trackProgressList = trackProgressFromRows(trackRows);
  const prepProgressList = prepProgressFromRows(prepRows);

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 24px 64px" }}>

      {/* Full error text is logged server-side by ensureUserRecord() (visible
          in Cloudflare's Functions logs) — never rendered here. Rendering
          the raw Clerk/Postgres error was a temporary diagnostic measure;
          it exposed internal auth/integration details to end users. */}
      {syncError && (
        <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "12px", padding: "14px 18px", marginBottom: "20px" }}>
          <div style={{ fontWeight: 700, fontSize: "13px", color: "#F87171" }}>⚠️ We couldn&apos;t sync your profile just now</div>
          <div style={{ fontSize: "12px", color: "var(--text-3)", marginTop: "4px" }}>Your account is signed in — this only affects a few personalised fields. Try refreshing in a moment.</div>
        </div>
      )}

      {/* Onboarding prompt */}
      {!onboardingCompleted && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", flexWrap: "wrap", background: "linear-gradient(135deg, rgba(59,130,246,0.1), rgba(139,92,246,0.1))", border: "1px solid rgba(99,102,241,0.25)", borderRadius: "14px", padding: "18px 22px", marginBottom: "28px" }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--text-1)", marginBottom: "2px" }}>Personalize your dashboard</div>
            <div style={{ fontSize: "13px", color: "var(--text-3)" }}>Tell us what you&apos;re learning for — takes under a minute, and never restricts what you can access.</div>
          </div>
          <Link prefetch={false} href="/onboarding" className="btn-primary" style={{ padding: "9px 20px", borderRadius: "8px", fontSize: "13px", fontWeight: 700, whiteSpace: "nowrap" }}>
            Get started →
          </Link>
        </div>
      )}

      {/* Welcome / identity */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "32px" }}>
        {avatarUrl ? (
          // Plain <img>, not next/image: avatar URLs come from Clerk/Supabase
          // and next/image throws at render time for any hostname not in
          // next.config.ts's remotePatterns — that exact mismatch is what
          // was crashing this page. A 56px avatar gains nothing from Next's
          // optimization pipeline; not worth re-introducing the risk.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt={displayName} width={56} height={56} style={{ borderRadius: "50%", height: "56px", width: "56px", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "var(--bg-2)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", fontWeight: 700, color: "var(--text-3)" }}>
            {displayName.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: "24px", fontWeight: 800, marginBottom: "2px" }}>
            Welcome back, {displayName.split(" ")[0]}
          </h1>
          <p style={{ color: "var(--text-4)", fontSize: "13px" }}>{profile?.email || clerkUser?.primaryEmailAddress?.emailAddress}</p>
        </div>
        {isAdmin && (
          <Link prefetch={false} href="/admin" style={{ marginLeft: "auto", padding: "8px 16px", borderRadius: "8px", fontSize: "12px", fontWeight: 700, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", color: "#F87171", textDecoration: "none" }}>
            🛡️ Admin panel
          </Link>
        )}
      </div>

      {/* Profile summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px", marginBottom: "28px" }}>
        {[
          { label: "Learner type", value: profile?.learner_type?.replace(/-/g, " ") || "Not set" },
          { label: "Current level", value: profile?.current_level || "Not set" },
          { label: "Goal", value: profile?.primary_goal || "Not set" },
          { label: "Timeline", value: profile?.goal_timeline || "Not set" },
        ].map(item => (
          <div key={item.label} style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "12px", padding: "14px 16px" }}>
            <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: "4px" }}>{item.label}</div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-1)", textTransform: "capitalize" }}>{item.value}</div>
          </div>
        ))}
        <Link prefetch={false} href="/onboarding" style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-2)", border: "1px dashed var(--border)", borderRadius: "12px", padding: "14px 16px", fontSize: "13px", fontWeight: 600, color: "var(--text-3)", textDecoration: "none" }}>
          ✏️ Edit preferences
        </Link>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: "20px", marginBottom: "20px" }}>
        {/* Continue learning */}
        <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "16px", padding: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", marginBottom: "16px" }}>
            <div style={{ fontWeight: 700, fontSize: "15px" }}>Continue where you left off</div>
            <span data-testid="streak" title={STREAK_RULE} style={{ fontSize: "12px", fontWeight: 700, color: streak > 0 ? "#F59E0B" : "var(--text-4)", cursor: "help", whiteSpace: "nowrap" }}>
              🔥 {streak}-day streak
            </span>
          </div>
          {continueList.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {continueList.map(item => (
                <Link prefetch={false} key={item.href} href={item.href} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "12px 16px", borderRadius: "10px", background: "var(--bg-1)", border: "1px solid var(--border)", textDecoration: "none" }}>
                  <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-1)" }}>{item.label}</span>
                  <span style={{ color: "var(--accent)", fontSize: "13px", fontWeight: 700, whiteSpace: "nowrap" }}>Resume →</span>
                </Link>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "24px 16px" }}>
              <p style={{ color: "var(--text-4)", fontSize: "13px", marginBottom: "14px" }}>You haven&apos;t started a lesson yet — pick any academy and jump in.</p>
              <Link href="/academies" className="btn-primary" style={{ padding: "9px 20px", borderRadius: "8px", fontSize: "13px", fontWeight: 700 }}>Browse academies</Link>
            </div>
          )}
        </div>

        {/* Quiz performance */}
        <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "16px", padding: "24px" }}>
          <div style={{ fontWeight: 700, fontSize: "15px", marginBottom: "16px" }}>Quiz performance</div>
          {quizSummary.totalAttempts > 0 ? (
            <>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginBottom: "10px" }}>
                <span style={{ fontSize: "32px", fontWeight: 800, color: "#3B82F6" }}>{quizSummary.averageScorePct}%</span>
                <span style={{ fontSize: "12px", color: "var(--text-4)" }}>avg across {quizSummary.totalAttempts} attempt{quizSummary.totalAttempts !== 1 ? "s" : ""}</span>
              </div>
              {quizSummary.weakTopics.length > 0 && (
                <div>
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-4)", marginBottom: "6px" }}>NEEDS REVIEW</div>
                  {quizSummary.weakTopics.map(t => (
                    <div key={`${t.academySlug}-${t.technologySlug}`} style={{ fontSize: "12px", color: "var(--text-3)", padding: "4px 0", textTransform: "capitalize" }}>
                      {t.technologySlug.replace(/-/g, " ")} — <span style={{ color: "#F59E0B", fontWeight: 700 }}>{t.scorePct}%</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p style={{ color: "var(--text-4)", fontSize: "13px" }}>No quiz attempts yet — quizzes appear at the bottom of lesson pages as content gets verification questions added.</p>
          )}
        </div>
      </div>

      {/* Progress by domain */}
      <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "16px", padding: "24px", marginBottom: "20px" }}>
        <div style={{ fontWeight: 700, fontSize: "15px", marginBottom: "16px" }}>Progress by domain</div>
        {progressAcademies.length > 0 ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "14px" }}>
            {progressAcademies.map(a => {
              const summary = progressSummary.find(p => p.academySlug === a.slug);
              if (!summary) return null;
              const total = sectionTotals[a.slug] ?? 0;
              const pct = percentComplete(summary.completed, total);
              return (
                <Link key={a.slug} href={`/academies/${a.slug}`} style={{ textDecoration: "none", display: "block", padding: "14px", borderRadius: "12px", border: "1px solid var(--border)", background: "var(--bg-1)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                    <span style={{ fontSize: "16px" }}>{a.icon}</span>
                    <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-1)" }}>{a.title}</span>
                  </div>
                  <div style={{ height: "6px", borderRadius: "3px", background: "var(--bg-2)", overflow: "hidden", marginBottom: "6px" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: a.color, borderRadius: "3px" }} />
                  </div>
                  <div style={{ fontSize: "11px", color: "var(--text-4)" }}>{pct === 0 && summary.completed > 0 ? "<1" : pct}% · {summary.completed} of {total} sections completed</div>
                </Link>
              );
            })}
          </div>
        ) : (
          <p style={{ color: "var(--text-4)", fontSize: "13px" }}>No progress recorded yet — tick &quot;Mark Complete&quot; at the top of any lesson and it shows up here, on every device you sign in on.</p>
        )}
      </div>

      {/* Career tracks: % of modules ticked (any module count). */}
      {trackProgressList.length > 0 && (
        <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "16px", padding: "24px", marginBottom: "20px" }}>
          <div style={{ fontWeight: 700, fontSize: "15px", marginBottom: "14px" }}>Career tracks</div>
          {trackProgressList.map(t => (
            <Link key={t.slug} href={`/roadmaps/${t.slug}`} style={{ textDecoration: "none", display: "block", padding: "14px", borderRadius: "12px", border: "1px solid var(--border)", background: "var(--bg-1)", marginBottom: "10px" }}>
              <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-1)", marginBottom: "8px" }}>{t.title}</div>
              <div style={{ height: "6px", borderRadius: "3px", background: "var(--bg-2)", overflow: "hidden", marginBottom: "6px" }}>
                <div style={{ height: "100%", width: `${t.pct}%`, background: "#EF4444", borderRadius: "3px" }} />
              </div>
              <div style={{ fontSize: "11px", color: "var(--text-4)" }}>{t.pct}% · {trackProgressLabel(t)}</div>
            </Link>
          ))}
        </div>
      )}

      {/* Phase 5: prep workbooks, ticked / total items (from the same
          lesson_progress read as the cards above; no extra query). */}
      <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "16px", padding: "24px", marginBottom: "20px" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "8px", marginBottom: "14px" }}>
          <div style={{ fontWeight: 700, fontSize: "15px" }}>Prep workbooks</div>
          <Link href="/prep" style={{ fontSize: "12px", fontWeight: 600, color: "#3B82F6", textDecoration: "none" }}>All workbooks →</Link>
        </div>
        {prepProgressList.map(w => (
          <Link key={w.slug} href={`/prep/${w.slug}`} style={{ textDecoration: "none", display: "block", padding: "12px 14px", borderRadius: "12px", border: "1px solid var(--border)", background: "var(--bg-1)", marginBottom: "8px" }}>
            <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-1)", marginBottom: "8px" }}>{w.title}</div>
            <div style={{ height: "6px", borderRadius: "3px", background: "var(--bg-2)", overflow: "hidden", marginBottom: "6px" }}>
              <div style={{ height: "100%", width: `${w.pct}%`, background: "#10B981", borderRadius: "3px" }} />
            </div>
            <div style={{ fontSize: "11px", color: "var(--text-4)" }}>{w.done} of {w.total} items ticked</div>
          </Link>
        ))}
      </div>

      {/* Practice results (G0) */}
      <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "16px", padding: "24px", marginBottom: "20px" }}>
        <div style={{ fontWeight: 700, fontSize: "15px", marginBottom: "14px" }}>Practice results</div>
        {practiceResults.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            {practiceResults.map(r => {
              const href = resultHref(r.kind, r.item_id);
              const title = resultTitle(r.kind, r.item_id, r.detail);
              return (
                <div key={r.id} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: "13px", flexWrap: "wrap" }}>
                  {href ? <Link prefetch={false} href={href} style={{ fontWeight: 600, color: "var(--text-1)", textDecoration: "none" }}>{title}</Link> : <span style={{ fontWeight: 600, color: "var(--text-1)" }}>{title}</span>}
                  <span style={{ color: "var(--text-3)" }}>— {resultScoreText(r)}</span>
                  <span style={{ marginLeft: "auto", color: "var(--text-4)", fontSize: "11px" }}>{timeAgo(r.created_at)}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ color: "var(--text-4)", fontSize: "13px" }}>No practice results yet — finish an EMR chart, a Daily 5, an interview session or a practice set and your score is kept here.</p>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "20px", marginBottom: "20px" }}>
        {/* Recommended domains */}
        <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "16px", padding: "24px" }}>
          <div style={{ fontWeight: 700, fontSize: "15px", marginBottom: "4px" }}>
            {interestedAcademies.length > 0 ? "Your domains" : "Recommended for you"}
          </div>
          <p style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "14px" }}>
            {interestedAcademies.length > 0 ? "Picked during onboarding — edit anytime." : "Popular starting points. Every academy is always open to explore."}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {recommendedAcademies.map(a => (
              <Link key={a.slug} href={`/academies/${a.slug}`} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "10px", textDecoration: "none" }}
                >
                <span style={{ fontSize: "15px" }}>{a.icon}</span>
                <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-2)" }}>{a.title}</span>
                <span style={{ marginLeft: "auto", color: a.color, fontSize: "12px", fontWeight: 700 }}>→</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Bookmarks */}
        <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "16px", padding: "24px" }}>
          <div style={{ fontWeight: 700, fontSize: "15px", marginBottom: "14px" }}>Saved topics</div>
          {bookmarks.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {bookmarks.map(b => (
                <Link key={b.id} href={`/academies/${b.academy_slug}/${b.technology_slug}/${b.section_slug}`} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 10px", borderRadius: "8px", textDecoration: "none", fontSize: "13px", color: "var(--text-2)" }}>
                  🔖 {b.title}
                </Link>
              ))}
            </div>
          ) : (
            <p style={{ color: "var(--text-4)", fontSize: "13px" }}>Nothing bookmarked yet — save topics you want to revisit later.</p>
          )}
        </div>
      </div>

      {/* Recent activity */}
      <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "16px", padding: "24px", marginBottom: "28px" }}>
        <div style={{ fontWeight: 700, fontSize: "15px", marginBottom: "14px" }}>Recent activity</div>
        {feed.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            {feed.map(item => (
              <div key={item.id} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: "13px" }}>
                <span style={{ color: "var(--text-3)" }}>{ACTIVITY_LABELS[item.activity_type] || item.activity_type}</span>
                {item.technology_slug && <span style={{ fontWeight: 600, color: "var(--text-1)", textTransform: "capitalize" }}>{item.technology_slug.replace(/[-/]/g, " ")}</span>}
                {!item.technology_slug && typeof item.metadata?.kind === "string" && typeof item.metadata?.itemId === "string" && (
                  <span style={{ fontWeight: 600, color: "var(--text-1)" }}>{resultTitle(item.metadata.kind, item.metadata.itemId)}</span>
                )}
                <span style={{ marginLeft: "auto", color: "var(--text-4)", fontSize: "11px" }}>{timeAgo(item.created_at)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: "var(--text-4)", fontSize: "13px" }}>Your activity — lessons viewed, quizzes taken, bookmarks saved — will show up here.</p>
        )}
      </div>

      {/* Browse all CTA */}
      <div style={{ textAlign: "center", padding: "28px", background: "linear-gradient(135deg, rgba(59,130,246,0.08), rgba(139,92,246,0.08))", border: "1px solid rgba(99,102,241,0.2)", borderRadius: "16px" }}>
        <div style={{ fontWeight: 700, fontSize: "15px", marginBottom: "6px" }}>Every domain, always open</div>
        <p style={{ fontSize: "13px", color: "var(--text-3)", marginBottom: "16px" }}>DevOps, Cloud, AI, Law, Finance, Healthcare, Exams, Wellness, and more — one account, no restrictions.</p>
        <Link href="/academies" className="btn-primary" style={{ padding: "11px 26px", borderRadius: "10px", fontSize: "14px", fontWeight: 700 }}>
          Browse all academies
        </Link>
      </div>
    </div>
  );
}
