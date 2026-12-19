// DASH2 (2026-12-19): fictional dashboard data for tests, the page-weight
// fixture render and screenshots. Imported only by scripts and by
// app/fixture/dashboard/page.fixture.tsx (built only with
// SYNFRA_DASHBOARD_FIXTURE=1), never by a production route. No real person.
import type { DashboardData } from "./dashboard";
import type { Profile } from "@/lib/supabase/queries";
import { EMPTY_DASHBOARD_DATA } from "./dashboard";

export const FIXTURE_NOW = "2026-12-19T10:00:00.000Z";
const at = (daysAgo: number, hour = 9) => new Date(Date.parse(FIXTURE_NOW) - daysAgo * 86_400_000 - (10 - hour) * 3_600_000).toISOString();

export const fixtureProfile: Profile = {
  id: "user_fixture", email: "learner@example.com", full_name: "Test Learner", avatar_url: null, role: "learner",
  country: null, education_level: null, onboarding_completed: true, learner_type: "career-switcher",
  primary_goal: "Get a data analyst job", current_level: "intermediate", goal_timeline: "3-6 months",
  created_at: at(60), last_active_at: at(0),
};
export const fixtureClerkUser = { fullName: "Test Learner", firstName: "Test", imageUrl: null, primaryEmailAddress: { emailAddress: "learner@example.com" } };

// Active days: a 5-day streak (today included), plus scattered days.
const ACTIVE: [number, number][] = [[0, 3], [1, 2], [2, 4], [3, 1], [4, 2], [6, 1], [8, 3], [9, 2], [12, 1], [15, 2], [16, 1], [20, 3], [23, 1], [27, 2]];
const activityLog = ACTIVE.flatMap(([d, n]) => Array.from({ length: n }, (_, i) => ({
  created_at: at(d, 8 + i),
  activity_type: i === 0 ? "lesson_completed" : i === 1 ? "lesson_viewed" : "practice_completed",
  academy_slug: d === 2 && i === 0 ? "prep" : i < 2 ? "data" : null,
}))).sort((a, b) => b.created_at.localeCompare(a.created_at));

const prepIds = ["s01", "s02", "s03", "s04", "s05", "s06", "s07", "s08"];

export const fixtureActive: DashboardData = {
  domainPrefs: ["data", "databases"],
  progressSummary: [
    { academySlug: "data", touched: 14, completed: 11 },
    { academySlug: "databases", touched: 6, completed: 4 },
    { academySlug: "devops", touched: 3, completed: 2 },
    { academySlug: "roadmaps", touched: 3, completed: 3 },
    { academySlug: "prep", touched: 8, completed: 8 },
  ],
  recentActivity: [
    { id: "a1", activity_type: "lesson_viewed", academy_slug: "data", technology_slug: "power-bi", section_slug: "intermediate", metadata: null, created_at: at(0, 9) },
    { id: "a2", activity_type: "lesson_completed", academy_slug: "data", technology_slug: "excel", section_slug: "fundamentals", metadata: null, created_at: at(1, 9) },
    { id: "a3", activity_type: "practice_completed", academy_slug: null, technology_slug: null, section_slug: null, metadata: { kind: "practice-set", itemId: "docker-dca-practice" }, created_at: at(2, 9) },
    { id: "a4", activity_type: "lesson_completed", academy_slug: "prep", technology_slug: "mis", section_slug: "s08", metadata: null, created_at: at(2, 8) },
    { id: "a5", activity_type: "bookmark_added", academy_slug: "databases", technology_slug: "postgresql", section_slug: "advanced", metadata: null, created_at: at(4, 9) },
    { id: "a6", activity_type: "lesson_completed", academy_slug: "databases", technology_slug: "sql", section_slug: "overview", metadata: null, created_at: at(8, 9) },
  ],
  bookmarks: [
    { id: "b1", academy_slug: "databases", technology_slug: "postgresql", section_slug: "advanced", title: "PostgreSQL — Advanced", created_at: at(4) },
    { id: "b2", academy_slug: "data", technology_slug: "power-bi", section_slug: "intermediate", title: "Power BI — Intermediate", created_at: at(9) },
  ],
  quizSummary: { totalAttempts: 9, averageScorePct: 71, weakTopics: [{ academySlug: "databases", technologySlug: "postgresql", scorePct: 48 }] },
  practiceResults: [
    { id: "p1", kind: "practice-set", item_id: "cybersecurity-mock-exam", score: 45, total: 60, detail: null, created_at: at(1, 9) },
    { id: "p2", kind: "practice-set", item_id: "docker-dca-practice", score: 6, total: 12, detail: null, created_at: at(2, 9) },
    { id: "p3", kind: "daily", item_id: "data:2026-12-16", score: 4, total: 5, detail: null, created_at: at(3, 9) },
    { id: "p4", kind: "practice-set", item_id: "prep-mis-mock", score: 29, total: 40, detail: null, created_at: at(5, 9) },
    { id: "p5", kind: "emr", item_id: "case-03", score: 80, total: 100, detail: null, created_at: at(6, 9) },
    { id: "p6", kind: "practice-set", item_id: "cybersecurity-mock-exam", score: 38, total: 60, detail: null, created_at: at(9, 9) },
    { id: "p7", kind: "practice-set", item_id: "typescript-practice", score: 17, total: 20, detail: null, created_at: at(12, 9) },
    { id: "p8", kind: "practice-set", item_id: "docker-dca-practice", score: 7, total: 12, detail: null, created_at: at(15, 9) },
    { id: "p9", kind: "daily", item_id: "data:2026-12-01", score: 3, total: 5, detail: null, created_at: at(18, 9) },
    { id: "p10", kind: "practice-set", item_id: "statistics-practice", score: 14, total: 20, detail: null, created_at: at(23, 9) },
  ],
  activityTimes: activityLog.map((r) => r.created_at),
  activityLog,
  trackRows: ["networks-for-security", "network-security", "linux-windows-basics"].map((m) => ({ academy_slug: "roadmaps", technology_slug: "cybersecurity-ethical-hacking", section_slug: m })),
  prepRows: prepIds.map((id) => ({ academy_slug: "prep", technology_slug: "mis", section_slug: id })),
  completedKeys: [
    "data|excel|fundamentals", "databases|sql|overview",
    ...prepIds.map((id) => `prep|mis|${id}`),
  ],
  // DASH2 fix 3: lessons 4 this week vs 2 last (roadmaps excluded);
  // prep 5 vs 2. Some have no lesson_completed activity row (synced ticks).
  completionTimes: [
    ...[0, 1, 1, 3, 8, 10, 20, 40].map((d) => ({ academy_slug: d < 5 ? "data" : "databases", completed_at: at(d) })),
    { academy_slug: "roadmaps", completed_at: at(2) },
    ...[0, 0, 2, 2, 5, 8, 9, 30].map((d) => ({ academy_slug: "prep", completed_at: at(d) })),
  ],
};

/** A brand-new learner: nothing read yet. */
export const fixtureNew: DashboardData = { ...EMPTY_DASHBOARD_DATA };
export const fixtureNewProfile: Profile = { ...fixtureProfile, onboarding_completed: false, learner_type: null, primary_goal: null, current_level: null, goal_timeline: null };
