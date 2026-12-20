// DASH2 (2026-12-19): dashboard v2 maths. Pure and UTC-based like
// lib/progress/stats.ts; fixture-tested in scripts/test-dashboard-insights.mjs.
// Reads only what loadDashboard() already returns: no query, no AI call.
import { utcDay } from "./stats";
import { activityTarget, resultHref, resultTitle, type ActivityLike, type ResultLike } from "./present";
import { getTrackByMockSet, getTrack } from "@/lib/data/tracks/cybersecurity";
import { getWorkbook } from "@/lib/data/prep";
import { PREP_ACADEMY } from "./prepAcademy";
import { learningPaths } from "@/lib/data/paths";
import { resolvePath } from "@/lib/paths/resolve";
import { kindsStarted, pathProgress, serverIsDone } from "@/lib/paths/progress";

export type ActivityLogRow = { created_at: string; activity_type: string; academy_slug: string | null };
export type TimedResult = ResultLike & { created_at: string };

const DAY_MS = 86_400_000;
const pct = (score: number, total: number) => (total > 0 ? Math.round((score / total) * 100) : 0);

/** Pseudo-academies whose ticks are not lessons (career tracks, prep). */
export const NON_LESSON_ACADEMIES = new Set(["roadmaps", PREP_ACADEMY]);

/** Result kinds whose `total` is a question count (not a 0–100 score). */
export const QUESTION_KINDS = new Set(["practice-set", "daily", "question-bank"]);

// ── 7-day trends ────────────────────────────────────────────────────────

export type Trend = { last7: number; prev7: number; delta: number };

/** Sum of `weight` for events in the last 7 UTC days (today included) and
 * the 7 before. Days, not 24-hour windows, so it matches the streak. */
export function trend7<T>(items: T[], at: (x: T) => string, nowIso: string, weight: (x: T) => number = () => 1): Trend {
  const today = Date.parse(`${utcDay(nowIso)}T00:00:00Z`);
  let last7 = 0, prev7 = 0;
  for (const x of items) {
    const days = Math.floor((today - Date.parse(`${utcDay(at(x))}T00:00:00Z`)) / DAY_MS);
    if (days >= 0 && days < 7) last7 += weight(x);
    else if (days >= 7 && days < 14) prev7 += weight(x);
  }
  return { last7, prev7, delta: last7 - prev7 };
}

/** Distinct active UTC days, last 7 vs the 7 before. */
export function activeDaysTrend(times: string[], nowIso: string): Trend {
  const days = [...new Set(times.map(utcDay))];
  return trend7(days, (d) => `${d}T00:00:00Z`, nowIso);
}

/** "+3 vs last week" / "−2 vs last week" / "same as last week". */
export function trendText(t: Trend, unit = ""): string {
  if (t.delta === 0) return t.last7 === 0 ? "none this week" : "same as last week";
  return `${t.delta > 0 ? "+" : "−"}${Math.abs(t.delta)}${unit} vs last week`;
}

// ── Capped reads (DASH2 review) ─────────────────────────────────────────

/** "(last 100)", "(last 1,000 activities)": the label a figure gets when it
 * comes from a read that hit its row limit. */
export function capLabel(limit: number, noun = ""): string {
  return `(last ${limit.toLocaleString("en-US")}${noun ? ` ${noun}` : ""})`;
}

/** The oldest timestamp a read returned, or null when the read did not hit
 * its limit (then every row is there and nothing is capped). */
export function capOldest(times: string[], limit: number): string | null {
  if (times.length < limit) return null;
  return times.reduce((min, t) => (t < min ? t : min), times[0]);
}

/** True when a window starting at `windowStartIso` reaches back past the
 * oldest row of a capped read: rows inside it may be missing. */
export function windowCapped(oldestIso: string | null, windowStartIso: string): boolean {
  return oldestIso !== null && Date.parse(oldestIso) > Date.parse(windowStartIso);
}

/** Start (00:00 UTC) of the day `days - 1` days before today: the first day
 * of a `days`-day window ending today. */
export function windowStart(nowIso: string, days: number): string {
  return new Date(Date.parse(`${utcDay(nowIso)}T00:00:00Z`) - (days - 1) * DAY_MS).toISOString();
}

// ── Activity chart ──────────────────────────────────────────────────────

export type ActivityDay = { date: string; count: number; streak: boolean };

/** The last `n` UTC days, oldest first, with each day's activity count and
 * whether it belongs to the current streak (same rule as streakDays). */
export function activityDays(times: string[], nowIso: string, n = 30): ActivityDay[] {
  const counts = new Map<string, number>();
  for (const t of times) counts.set(utcDay(t), (counts.get(utcDay(t)) ?? 0) + 1);
  const today = Date.parse(`${utcDay(nowIso)}T00:00:00Z`);
  const days: ActivityDay[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const date = new Date(today - i * DAY_MS).toISOString().slice(0, 10);
    days.push({ date, count: counts.get(date) ?? 0, streak: false });
  }
  // Streak: back from today, or from yesterday if today is still empty.
  let i = days.length - 1;
  if (days[i].count === 0) i--;
  for (; i >= 0 && days[i].count > 0; i--) days[i].streak = true;
  return days;
}

// ── Practice ────────────────────────────────────────────────────────────

/** Questions answered and the average over question-count results. */
export function practiceStats(results: ResultLike[]): { answered: number; correct: number; avgPct: number } {
  let answered = 0, correct = 0;
  for (const r of results) if (QUESTION_KINDS.has(r.kind) && r.total > 0) { answered += r.total; correct += Math.min(r.score, r.total); }
  return { answered, correct, avgPct: pct(correct, answered) };
}

export type PracticeArea = { key: string; title: string; href: string | null; answered: number; avgPct: number };

/** The practice area a result belongs to: one practice set, one Daily 5
 * track, one question-bank paper. */
function areaOf(r: ResultLike): { key: string; title: string; href: string | null } {
  if (r.kind === "daily") {
    const track = r.item_id.split(":")[0];
    return { key: `daily:${track}`, title: resultTitle("daily", `${track}:`).replace(/ — $/, ""), href: "/daily" };
  }
  return { key: `${r.kind}:${r.item_id}`, title: resultTitle(r.kind, r.item_id), href: resultHref(r.kind, r.item_id) };
}

/** Practice areas with at least `minAnswers` answers, weakest first. */
export function practiceAreas(results: ResultLike[], minAnswers = 5): PracticeArea[] {
  const by = new Map<string, PracticeArea & { correct: number }>();
  for (const r of results) {
    if (!QUESTION_KINDS.has(r.kind) || r.total <= 0) continue;
    const a = areaOf(r);
    const cur = by.get(a.key) ?? { ...a, answered: 0, correct: 0, avgPct: 0 };
    cur.answered += r.total;
    cur.correct += Math.min(r.score, r.total);
    by.set(a.key, cur);
  }
  return [...by.values()]
    .map(({ correct, ...a }) => ({ ...a, avgPct: pct(correct, a.answered) }))
    .filter((a) => a.answered >= minAnswers)
    .sort((x, y) => x.avgPct - y.avgPct || y.answered - x.answered || x.key.localeCompare(y.key));
}

export type ScorePoint = { at: string; pct: number; title: string; passPct: number | null };

/** Practice-set and question-bank scores, oldest first (at most `max`),
 * each with its pass mark where one exists (a career-track mock exam). */
export function scoreSeries(results: TimedResult[], max = 20): ScorePoint[] {
  return results
    .filter((r) => (r.kind === "practice-set" || r.kind === "question-bank") && r.total > 0)
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .slice(-max)
    .map((r) => ({
      at: r.created_at,
      pct: pct(r.score, r.total),
      title: resultTitle(r.kind, r.item_id, r.detail),
      passPct: r.kind === "practice-set" ? getTrackByMockSet(r.item_id)?.mockExam?.passPct ?? null : null,
    }));
}

// ── "Your next best step" (rule-based, no AI) ───────────────────────────

export type NextStep = { rule: "resume" | "weakest" | "mock" | "path" | "prep" | "start"; title: string; href: string; reason: string };

export type NextStepInput = {
  /** "Continue" targets, newest first (continueItems), with their row. */
  recent: { href: string; label: string; activityType: string; key: string | null }[];
  /** "academy|technology|section" of every completed lesson_progress row. */
  completedKeys: Set<string>;
  results: ResultLike[];
  /** Career tracks with at least one ticked module. */
  trackSlugs: string[];
  /** Per workbook: done/total, and done per section. */
  prep: { slug: string; done: number; sections: { slug: string; title: string; done: number; total: number }[] }[];
  /** The results read hit its limit: say the averages are over the last N. */
  resultsCap?: number | null;
};

/**
 * In order:
 * 1. resume the last unfinished lesson (newest Continue target that is a
 *    lesson and is not completed);
 * 2. the weakest practice area (lowest average, at least 5 answers);
 * 3. a mock test not yet taken in a track or prep workbook the learner has
 *    started;
 * 4. the next step of a learning path the learner is following (its lessons
 *    AND another kind of step started, e.g. a workbook — Phase 8; a
 *    workbook-and-mock learner keeps rules 3 and 5);
 * 5. the prep workbook section with the fewest ticks (in a started workbook);
 * 6. otherwise: a first step.
 */
export function nextBestStep(input: NextStepInput): NextStep {
  for (const r of input.recent) {
    if (!r.key || r.activityType === "practice_completed") continue;
    const academy = r.key.split("|")[0];
    if (NON_LESSON_ACADEMIES.has(academy)) continue;
    if (!input.completedKeys.has(r.key)) return { rule: "resume", title: `Resume: ${r.label}`, href: r.href, reason: "You opened this lesson and haven't marked it complete yet." };
  }
  const weakest = practiceAreas(input.results)[0];
  if (weakest?.href) {
    const cap = input.resultsCap ? ` ${capLabel(input.resultsCap, "results")}` : "";
    return { rule: "weakest", title: `Practise again: ${weakest.title}`, href: weakest.href, reason: `Your lowest score is ${weakest.title}, ${weakest.avgPct}% over ${weakest.answered} answers${cap}.` };
  }
  const taken = new Set(input.results.filter((r) => r.kind === "practice-set").map((r) => r.item_id));
  for (const slug of input.trackSlugs) {
    const track = getTrack(slug);
    if (track?.mockExam && !taken.has(track.mockExam.setSlug)) {
      return { rule: "mock", title: `Take the mock exam: ${track.title}`, href: `/roadmaps/${slug}/mock-exam`, reason: `You've started the ${track.title} track but haven't taken its mock exam.` };
    }
  }
  const started = input.prep.filter((w) => w.done > 0);
  for (const w of started) {
    const mock = getWorkbook(w.slug)?.mockTest;
    if (mock && !taken.has(mock.setSlug)) {
      return { rule: "mock", title: `Take the mock test: ${getWorkbook(w.slug)!.title}`, href: `/practice/${mock.setSlug}`, reason: `You've ticked ${w.done} items in this workbook but haven't taken its mock test.` };
    }
  }
  const isDone = serverIsDone(input.completedKeys, input.results);
  for (const path of learningPaths) {
    const steps = resolvePath(path);
    const p = pathProgress(steps, isDone);
    const kinds = kindsStarted(steps, p);
    if (p.current === null || !p.resumeHref || !kinds.has("lessons") || kinds.size < 2) continue;
    const cap = input.resultsCap ? ` Mock tests are checked in your last ${input.resultsCap} results.` : "";
    return { rule: "path", title: `Next on your ${path.role} path: ${steps[p.current].title}`, href: p.resumeHref, reason: `You are ${p.pct}% through the ${path.role} learning path (${p.stepsDone} of ${steps.length} steps fully done).${cap}` };
  }
  let best: { wb: string; s: NextStepInput["prep"][number]["sections"][number] } | null = null;
  for (const w of started) for (const s of w.sections) {
    const ratio = s.total > 0 ? s.done / s.total : 1;
    if (ratio < 1 && (!best || ratio < best.s.done / best.s.total)) best = { wb: w.slug, s };
  }
  if (best) {
    return { rule: "prep", title: `Next prep section: ${best.s.title}`, href: `/prep/${best.wb}/${best.s.slug}`, reason: `Fewest ticks in your workbook: ${best.s.done} of ${best.s.total} items.` };
  }
  return { rule: "start", title: "Start your first lesson", href: "/academies", reason: "No activity yet: pick an academy, open a lesson and mark it complete when you're done." };
}

/** Like continueItems (the last `n` distinct places), plus the lesson key
 * "academy|technology|section" so rule 1 can skip completed lessons. */
export function recentTargets(rows: ActivityLike[], n: number): NextStepInput["recent"] {
  const out: NextStepInput["recent"] = [];
  const seen = new Set<string>();
  for (const r of rows) {
    const t = activityTarget(r);
    if (!t || seen.has(t.href)) continue;
    seen.add(t.href);
    const key = r.academy_slug && r.technology_slug ? `${r.academy_slug}|${r.technology_slug}|${r.section_slug || "overview"}` : null;
    out.push({ ...t, activityType: r.activity_type, key });
    if (out.length === n) break;
  }
  return out;
}

/** Ticked items per section, for every workbook (from the completed "prep"
 * rows the dashboard already reads). */
export function prepSections(rows: { academy_slug: string; technology_slug: string; section_slug: string }[], workbookSlugs: string[]): NextStepInput["prep"] {
  return workbookSlugs.map((slug) => {
    const wb = getWorkbook(slug)!;
    const ticked = new Set(rows.filter((r) => r.academy_slug === PREP_ACADEMY && r.technology_slug === slug).map((r) => r.section_slug));
    const sections = wb.sections.map((s) => ({ slug: s.slug, title: s.title, total: s.items.length, done: s.items.filter((i) => ticked.has(i.id)).length }));
    return { slug, done: sections.reduce((n, s) => n + s.done, 0), sections };
  });
}

// ── "Ask AI about my progress" ──────────────────────────────────────────

export type ProgressSummaryInput = {
  lessonsCompleted: number;
  academies: string[];
  streak: number;
  practice: { answered: number; avgPct: number };
  /** Set when the practice figures come from a capped read. */
  resultsCap?: number | null;
  weakest: PracticeArea | undefined;
  prep: { title: string; done: number; total: number }[];
  tracks: { title: string; pct: number }[];
};

/** A prompt for the AI Assistant: counts and topic names only — never a
 * name, email, id or date. Built only when the learner clicks the button. */
export function aiProgressPrompt(s: ProgressSummaryInput): string {
  const parts = [`I've completed ${s.lessonsCompleted} lesson${s.lessonsCompleted === 1 ? "" : "s"}${s.academies.length ? ` (${s.academies.slice(0, 5).join(", ")})` : ""}`, `my streak is ${s.streak} day${s.streak === 1 ? "" : "s"}`];
  if (s.practice.answered > 0) parts.push(`I've answered ${s.practice.answered} practice questions${s.resultsCap ? ` in my last ${s.resultsCap} results` : ""} with a ${s.practice.avgPct}% average`);
  if (s.weakest) parts.push(`my weakest practice area is ${s.weakest.title} (${s.weakest.avgPct}%)`);
  const prep = s.prep.filter((p) => p.done > 0).map((p) => `${p.title}: ${p.done}/${p.total} items`);
  if (prep.length) parts.push(`prep workbooks: ${prep.join("; ")}`);
  const tracks = s.tracks.map((t) => `${t.title} ${t.pct}%`);
  if (tracks.length) parts.push(`career tracks: ${tracks.join("; ")}`);
  return `Here is my SynfraCore progress: ${parts.join("; ")}. What should I focus on next, and how should I plan this week?`;
}

