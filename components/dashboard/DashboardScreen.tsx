// DASH2 (2026-12-19): the dashboard's markup, from props only, so the
// signed-in page (app/dashboard/page.tsx) and the fixture render used for
// the page-weight budget and screenshots (app/fixture/dashboard, built only
// with SYNFRA_DASHBOARD_FIXTURE=1) are the same component. Server component.
import Link from "next/link";
import { academies } from "@/lib/data/academies";
import type { DashboardData } from "@/lib/progress/dashboard";
import type { Profile } from "@/lib/supabase/queries";
import { trackProgressLabel } from "@/lib/progress/trackProgress";
import { resultHref, resultScoreText, resultTitle } from "@/lib/progress/present";
import { STREAK_RULE } from "@/lib/progress/stats";
import { trendText } from "@/lib/progress/insights";
import { buildDashboardView } from "@/lib/progress/dashboardView";
import { ActivityBars, Card, DASH_CSS, Ring, ScoreTrend, StatTile } from "@/components/dashboard/Charts";

const ACTIVITY_LABELS: Record<string, string> = {
  lesson_viewed: "Viewed",
  lesson_completed: "Completed",
  quiz_attempted: "Took a quiz in",
  bookmark_added: "Bookmarked",
  onboarding_completed: "Completed onboarding",
  practice_completed: "Finished",
  progress_synced: "Synced progress from a browser",
};

function timeAgo(iso: string, nowIso: string): string {
  const diffMs = Date.parse(nowIso) - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/** The Clerk user fields the screen reads (a fixture can supply them). */
export type ClerkUserLike = {
  fullName?: string | null;
  firstName?: string | null;
  imageUrl?: string | null;
  primaryEmailAddress?: { emailAddress: string } | null;
} | null;

export type DashboardScreenProps = {
  clerkUser: ClerkUserLike;
  profile: Profile | null;
  syncError: string | null;
  data: DashboardData;
  nowIso: string;
  sectionTotals: Record<string, number>;
};

export default function DashboardScreen({ clerkUser, profile, syncError, data, nowIso, sectionTotals }: DashboardScreenProps) {
  const { domainPrefs, progressSummary, recentActivity, bookmarks, quizSummary, practiceResults, activityTimes, trackRows, prepRows, completedKeys, activityLog } = data;
  const view = buildDashboardView({ progressSummary, recentActivity, practiceResults, activityTimes, activityLog, trackRows, prepRows, completedKeys, nowIso, sectionTotals });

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

  const feed = recentActivity.slice(0, 6);
  const GRID2 = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: "16px", marginBottom: "16px" } as const;
  const LINK_SM = { fontSize: "12px", fontWeight: 600, color: "var(--accent)", textDecoration: "none" } as const;

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "32px 20px 64px" }}>
      <style>{DASH_CSS}</style>

      {/* Full error text is logged server-side by ensureUserRecord() (visible
          in Cloudflare's Functions logs) — never rendered here. */}
      {syncError && (
        <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "12px", padding: "14px 18px", marginBottom: "20px" }}>
          <div style={{ fontWeight: 700, fontSize: "13px", color: "#F87171" }}>⚠️ We couldn&apos;t sync your profile just now</div>
          <div style={{ fontSize: "12px", color: "var(--text-3)", marginTop: "4px" }}>Your account is signed in — this only affects a few personalised fields. Try refreshing in a moment.</div>
        </div>
      )}

      {/* Onboarding prompt */}
      {!onboardingCompleted && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", flexWrap: "wrap", background: "linear-gradient(135deg, rgba(59,130,246,0.1), rgba(139,92,246,0.1))", border: "1px solid rgba(99,102,241,0.25)", borderRadius: "14px", padding: "18px 22px", marginBottom: "24px" }}>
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
      <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "20px", flexWrap: "wrap" }}>
        {avatarUrl ? (
          // Plain <img>, not next/image: avatar URLs come from Clerk/Supabase
          // and next/image throws at render time for any hostname not in
          // next.config.ts's remotePatterns — that exact mismatch is what
          // was crashing this page.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt={displayName} width={52} height={52} style={{ borderRadius: "50%", height: "52px", width: "52px", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "52px", height: "52px", borderRadius: "50%", background: "var(--bg-2)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", fontWeight: 700, color: "var(--text-3)" }}>
            {displayName.charAt(0).toUpperCase()}
          </div>
        )}
        <div style={{ minWidth: 0, flex: "1 1 200px" }}>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: "24px", fontWeight: 800, margin: "0 0 2px" }}>
            Welcome back, {displayName.split(" ")[0]}
          </h1>
          <p style={{ color: "var(--text-4)", fontSize: "13px", margin: 0, overflowWrap: "anywhere" }}>{profile?.email || clerkUser?.primaryEmailAddress?.emailAddress}</p>
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {/* DASH2: opens the AI Assistant with a prefilled, privacy-safe
              summary (counts and topic names only) in the URL hash, which is
              never sent to a server. Nothing runs until the learner sends it. */}
          <Link prefetch={false} href={`/ai-assistant#ask=${encodeURIComponent(view.aiPrompt)}`} data-testid="ask-ai" style={{ padding: "8px 14px", borderRadius: "8px", fontSize: "12px", fontWeight: 700, background: "rgba(139,92,246,0.12)", border: "1px solid rgba(139,92,246,0.3)", color: "#8B5CF6", textDecoration: "none", whiteSpace: "nowrap" }}>
            ✨ Ask AI about my progress
          </Link>
          {isAdmin && (
            <Link prefetch={false} href="/admin" style={{ padding: "8px 14px", borderRadius: "8px", fontSize: "12px", fontWeight: 700, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", color: "#F87171", textDecoration: "none", whiteSpace: "nowrap" }}>
              🛡️ Admin panel
            </Link>
          )}
        </div>
      </div>

      {/* DASH2 Part B1: top stats, each with its 7-day trend. */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 150px), 1fr))", gap: "12px", marginBottom: "16px" }}>
        <StatTile testId="stat-lessons" label="Lessons completed" value={view.lessonsCompleted} note={`${trendText(view.trends.lessons)}${view.caps.trends ? ` ${view.capText.activity}` : ""}`} color="var(--accent)" />
        <StatTile testId="streak" label={view.caps.streak ? `Current streak ${view.capText.activity}` : "Current streak"} value={<span title={STREAK_RULE}>🔥 {view.streak} day{view.streak === 1 ? "" : "s"}</span>} note={`${view.trends.activeDays.last7} of 7 days active · ${trendText(view.trends.activeDays, " days")}${view.caps.trends ? ` ${view.capText.activity}` : ""}`} color="var(--amber-text)" />
        <StatTile testId="stat-practice" label={view.caps.practice ? `Practice questions ${view.capText.practice}` : "Practice questions"} value={view.practice.answered} note={view.practice.answered > 0 ? `avg ${view.practice.avgPct}% · ${trendText(view.trends.practice)}` : "none answered yet"} color="#8B5CF6" />
        <StatTile testId="stat-prep" label="Prep items ticked" value={view.prepTicked} note={`${trendText(view.trends.prep)}${view.caps.trends ? ` ${view.capText.activity}` : ""}`} color="#10B981" />
      </div>

      {/* DASH2 Part B7: a friendly start for a learner with no data yet. */}
      {view.isNew && (
        <Card title="Start here" style={{ marginBottom: "16px" }}>
          <ol style={{ margin: 0, paddingLeft: "20px", display: "grid", gap: "8px", fontSize: "13px", color: "var(--text-2)", lineHeight: 1.6 }}>
            <li><Link prefetch={false} href="/academies" style={{ color: "var(--text-1)", fontWeight: 600 }}>Pick an academy</Link>, open a lesson and tick &quot;Mark Complete&quot; when you&apos;re done: it counts here on every device.</li>
            <li>Try a <Link prefetch={false} href="/practice" style={{ color: "var(--text-1)", fontWeight: 600 }}>free practice set</Link> or the <Link prefetch={false} href="/daily" style={{ color: "var(--text-1)", fontWeight: 600 }}>Daily 5</Link>: your scores build the chart below.</li>
            <li>Preparing for a job? Open a <Link prefetch={false} href="/prep" style={{ color: "var(--text-1)", fontWeight: 600 }}>prep workbook</Link> and tick what you can do.</li>
          </ol>
        </Card>
      )}

      <div style={GRID2}>
        {/* DASH2 Part B5: rule-based next step, no AI call. */}
        <Card title="Your next best step">
          <Link prefetch={false} href={view.nextStep.href} data-testid="next-step" data-rule={view.nextStep.rule} style={{ display: "block", padding: "14px 16px", borderRadius: "12px", background: "linear-gradient(135deg, rgba(59,130,246,0.10), rgba(16,185,129,0.10))", border: "1px solid rgba(59,130,246,0.25)", textDecoration: "none" }}>
            <span style={{ display: "block", fontSize: "15px", fontWeight: 700, color: "var(--text-1)", marginBottom: "4px" }}>{view.nextStep.title} →</span>
            <span style={{ display: "block", fontSize: "12px", color: "var(--text-3)", lineHeight: 1.5 }}>{view.nextStep.reason}</span>
          </Link>
        </Card>

        {/* DASH2 Part B2: last 30 days, streak days highlighted. */}
        <Card title="Study activity" action={<span style={{ fontSize: "11px", color: "var(--text-4)" }}>last 30 days, UTC{view.caps.chart ? ` ${view.capText.activity}` : ""}</span>}>
          <ActivityBars days={view.activity} />
        </Card>
      </div>

      <div style={GRID2}>
        {/* Continue learning */}
        <Card title="Continue where you left off">
          {view.continueList.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {view.continueList.map(item => (
                <Link prefetch={false} key={item.href} href={item.href} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "11px 14px", borderRadius: "10px", background: "var(--bg-1)", border: "1px solid var(--border)", textDecoration: "none" }}>
                  <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-1)", minWidth: 0, overflowWrap: "anywhere" }}>{item.label}</span>
                  <span style={{ color: "var(--accent)", fontSize: "13px", fontWeight: 700, whiteSpace: "nowrap" }}>Resume →</span>
                </Link>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "16px 8px" }}>
              <p className="db-empty" style={{ marginBottom: "14px" }}>You haven&apos;t started a lesson yet — pick any academy and jump in.</p>
              <Link prefetch={false} href="/academies" className="btn-primary" style={{ padding: "9px 20px", borderRadius: "8px", fontSize: "13px", fontWeight: 700 }}>Browse academies</Link>
            </div>
          )}
        </Card>

        {/* DASH2 Part B4: scores over time, pass mark where one exists. */}
        <Card title="Score trend" action={<span style={{ fontSize: "11px", color: "var(--text-4)" }}>practice sets &amp; mocks</span>}>
          {view.scores.length > 0 ? <ScoreTrend points={view.scores} /> : <p className="db-empty">Finish a practice set or a mock exam and your scores are plotted here, with the pass mark where there is one.</p>}
        </Card>
      </div>

      <div style={GRID2}>
        {/* Progress by domain (DASH2 Part B3: rings). */}
        <Card title="Progress by domain">
          {view.domains.length > 0 ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 220px), 1fr))", gap: "10px" }}>
              {view.domains.map(d => <Ring key={d.slug} href={`/academies/${d.slug}`} pct={d.pct} color={d.color} label={`${d.icon} ${d.title}`} detail={`${d.pct === 0 && d.completed > 0 ? "<1% · " : ""}${d.completed} of ${d.total} sections completed`} />)}
            </div>
          ) : (
            <p className="db-empty">No progress recorded yet — tick &quot;Mark Complete&quot; at the top of any lesson and it shows up here, on every device you sign in on.</p>
          )}
        </Card>

        {/* Phase 5 prep workbooks, ticked / total (DASH2: rings). */}
        <Card title="Prep workbooks" action={<Link prefetch={false} href="/prep" style={LINK_SM}>All workbooks →</Link>}>
          <div style={{ display: "grid", gap: "10px" }}>
            {view.prepList.map(w => <Ring key={w.slug} href={`/prep/${w.slug}`} pct={w.pct} color="#10B981" label={w.title} detail={`${w.done} of ${w.total} items ticked`} />)}
          </div>
        </Card>
      </div>

      {/* Career tracks: % of modules ticked (any module count). */}
      {view.tracks.length > 0 && (
        <Card title="Career tracks" style={{ marginBottom: "16px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))", gap: "10px" }}>
            {view.tracks.map(t => <Ring key={t.slug} href={`/roadmaps/${t.slug}`} pct={t.pct} color="#EF4444" label={t.title} detail={trackProgressLabel(t)} />)}
          </div>
        </Card>
      )}

      <div style={GRID2}>
        {/* Quiz performance */}
        <Card title="Quiz performance">
          {quizSummary.totalAttempts > 0 ? (
            <>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginBottom: "10px" }}>
                <span style={{ fontSize: "30px", fontWeight: 800, color: "var(--accent)" }}>{quizSummary.averageScorePct}%</span>
                <span style={{ fontSize: "12px", color: "var(--text-4)" }}>avg across {quizSummary.totalAttempts} attempt{quizSummary.totalAttempts !== 1 ? "s" : ""}</span>
              </div>
              {quizSummary.weakTopics.length > 0 && (
                <div>
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-4)", marginBottom: "6px" }}>NEEDS REVIEW</div>
                  {quizSummary.weakTopics.map(t => (
                    <div key={`${t.academySlug}-${t.technologySlug}`} style={{ fontSize: "12px", color: "var(--text-3)", padding: "4px 0", textTransform: "capitalize" }}>
                      {t.technologySlug.replace(/-/g, " ")} — <span style={{ color: "var(--amber-text)", fontWeight: 700 }}>{t.scorePct}%</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="db-empty">No quiz attempts yet — quizzes appear at the bottom of lesson pages as content gets verification questions added.</p>
          )}
        </Card>

        {/* Practice results (G0): the newest 5. */}
        <Card title="Practice results">
          {view.latestResults.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column" }}>
              {view.latestResults.map(r => {
                const href = resultHref(r.kind, r.item_id);
                const title = resultTitle(r.kind, r.item_id, r.detail);
                return (
                  <div key={r.id} className="db-row">
                    {href ? <Link prefetch={false} href={href} className="db-strong">{title}</Link> : <span className="db-strong">{title}</span>}
                    <span className="db-muted">— {resultScoreText(r)}</span>
                    <span className="db-ago">{timeAgo(r.created_at, nowIso)}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="db-empty">No practice results yet — finish an EMR chart, a Daily 5, an interview session or a practice set and your score is kept here.</p>
          )}
        </Card>
      </div>

      <div style={GRID2}>
        {/* Recommended domains + profile summary */}
        <Card title={interestedAcademies.length > 0 ? "Your domains" : "Recommended for you"} action={<Link prefetch={false} href="/onboarding" style={LINK_SM}>✏️ Edit preferences</Link>}>
          <p style={{ fontSize: "12px", color: "var(--text-4)", margin: "-6px 0 12px" }}>
            {interestedAcademies.length > 0 ? "Picked during onboarding — edit anytime." : "Popular starting points. Every academy is always open to explore."}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "2px", marginBottom: "12px" }}>
            {recommendedAcademies.map(a => (
              <Link prefetch={false} key={a.slug} href={`/academies/${a.slug}`} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 10px", borderRadius: "10px", textDecoration: "none" }}>
                <span style={{ fontSize: "15px" }}>{a.icon}</span>
                <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-2)" }}>{a.title}</span>
                <span style={{ marginLeft: "auto", color: a.color, fontSize: "12px", fontWeight: 700 }}>→</span>
              </Link>
            ))}
          </div>
          <dl style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px", margin: 0 }}>
            {[
              { label: "Learner type", value: profile?.learner_type?.replace(/-/g, " ") || "Not set" },
              { label: "Current level", value: profile?.current_level || "Not set" },
              { label: "Goal", value: profile?.primary_goal || "Not set" },
              { label: "Timeline", value: profile?.goal_timeline || "Not set" },
            ].map(item => (
              <div key={item.label} style={{ background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "10px", padding: "8px 10px", minWidth: 0 }}>
                <dt style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--text-4)" }}>{item.label}</dt>
                <dd style={{ margin: 0, fontSize: "13px", fontWeight: 600, color: "var(--text-1)", textTransform: "capitalize", overflowWrap: "anywhere" }}>{item.value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        {/* Bookmarks */}
        <Card title="Saved topics">
          {bookmarks.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              {bookmarks.map(b => (
                <Link prefetch={false} key={b.id} href={`/academies/${b.academy_slug}/${b.technology_slug}/${b.section_slug}`} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 10px", borderRadius: "8px", textDecoration: "none", fontSize: "13px", color: "var(--text-2)" }}>
                  🔖 {b.title}
                </Link>
              ))}
            </div>
          ) : (
            <p className="db-empty">Nothing bookmarked yet — save topics you want to revisit later.</p>
          )}
        </Card>
      </div>

      {/* Recent activity */}
      <Card title="Recent activity" style={{ marginBottom: "24px" }}>
        {feed.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {feed.map(item => (
              <div key={item.id} className="db-row">
                <span className="db-muted">{ACTIVITY_LABELS[item.activity_type] || item.activity_type}</span>
                {item.technology_slug && <span className="db-strong" style={{ textTransform: "capitalize" }}>{item.technology_slug.replace(/[-/]/g, " ")}</span>}
                {!item.technology_slug && typeof item.metadata?.kind === "string" && typeof item.metadata?.itemId === "string" && (
                  <span className="db-strong">{resultTitle(item.metadata.kind, item.metadata.itemId)}</span>
                )}
                <span className="db-ago">{timeAgo(item.created_at, nowIso)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="db-empty">Your activity — lessons viewed, quizzes taken, bookmarks saved — will show up here.</p>
        )}
      </Card>

      {/* Browse all CTA */}
      <div style={{ textAlign: "center", padding: "24px", background: "linear-gradient(135deg, rgba(59,130,246,0.08), rgba(139,92,246,0.08))", border: "1px solid rgba(99,102,241,0.2)", borderRadius: "16px" }}>
        <div style={{ fontWeight: 700, fontSize: "15px", marginBottom: "6px" }}>Every domain, always open</div>
        <p style={{ fontSize: "13px", color: "var(--text-3)", marginBottom: "16px" }}>DevOps, Cloud, AI, Law, Finance, Healthcare, Exams, Wellness, and more — one account, no restrictions.</p>
        <Link prefetch={false} href="/academies" className="btn-primary" style={{ padding: "11px 26px", borderRadius: "10px", fontSize: "14px", fontWeight: 700 }}>
          Browse all academies
        </Link>
      </div>
    </div>
  );
}
