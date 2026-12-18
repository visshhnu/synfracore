// G0 dashboard wording and links. Pure (no DB), fixture-tested.
import type { ResultKind } from "./types";
import { getTrackByMockSet } from "@/lib/data/tracks/cybersecurity";
import { PREP_ACADEMY, prepItemHref, prepItemLabel } from "./prepProgress";

export type ActivityLike = {
  activity_type: string;
  academy_slug: string | null;
  technology_slug: string | null;
  section_slug: string | null;
  metadata?: Record<string, unknown> | null;
};

export type ResultLike = {
  kind: string;
  item_id: string;
  score: number;
  total: number;
  detail?: Record<string, unknown> | null;
};

const words = (slug: string) => slug.replace(/[-/]/g, " ");
/** Sentence case for a slug label: "icd-10-cm" -> "Icd 10 cm". */
const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const pct = (score: number, total: number) => (total > 0 ? Math.round((score / total) * 100) : 0);

const TRACK_LABELS: Record<string, string> = {
  all: "All", "tech-ai": "Tech & AI", data: "Data", healthcare: "Healthcare Coding",
  "govt-exams": "Govt Exams", marketing: "Marketing",
};

/** Link for a lesson. /learn content is stored as academy "education" with
 * a "board/subject" technology slug (see app/learn/[board]/[subject]/[chapter]). */
export function sectionHref(academy: string, technology: string, section: string): string {
  if (academy === "education" && technology.includes("/")) return `/learn/${technology}/${section}`;
  // Career-track module ticks are stored under the pseudo-academy "roadmaps"
  // (lib/progress/trackProgress.ts): /roadmaps/<track>/<module>.
  if (academy === "roadmaps") return `/roadmaps/${technology}/${section}`;
  // Prep workbook item ticks: pseudo-academy "prep" (lib/progress/prepProgress.ts).
  if (academy === PREP_ACADEMY) return prepItemHref(technology, section);
  return `/academies/${academy}/${technology}/${section}`;
}

export function resultHref(kind: string, itemId: string): string | null {
  switch (kind as ResultKind) {
    case "emr": return `/emr-practice/${itemId}`;
    case "daily": return "/daily";
    case "interview": return `/interview/${itemId.split(":")[0]}/practice`;
    case "practice-set": {
      // A track's timed mock exam has no /practice page of its own.
      const track = getTrackByMockSet(itemId);
      return track ? `/roadmaps/${track.slug}/mock-exam` : `/practice/${itemId}`;
    }
    case "question-bank": return `/question-bank/${itemId}`;
    default: return null;
  }
}

/** `detail.module` (a track module's number) marks a result for one
 * module's questions from a larger practice set. */
export function resultTitle(kind: string, itemId: string, detail?: Record<string, unknown> | null): string {
  switch (kind as ResultKind) {
    case "emr": {
      const n = Number(itemId.replace("case-", ""));
      return Number.isFinite(n) ? `EMR case ${n}` : `EMR ${itemId}`;
    }
    case "daily": {
      const [track, date] = itemId.split(":");
      return `Daily 5 (${TRACK_LABELS[track] ?? track}) — ${date}`;
    }
    case "interview": {
      const [role, level] = itemId.split(":");
      return `Interview practice: ${words(role)} (${level})`;
    }
    case "practice-set": {
      const track = getTrackByMockSet(itemId);
      if (track) return `Mock exam: ${track.title}`;
      const mod = detail?.module;
      return typeof mod === "number" && Number.isInteger(mod) ? `Practice set: ${words(itemId)} — module ${mod}` : `Practice set: ${words(itemId)}`;
    }
    case "question-bank": return `Question bank: ${words(itemId)}`;
    default: return words(itemId);
  }
}

/** e.g. "coding 80%, medications 100%" or "4/5 (80%)". An EMR v3 review
 * result (detail.overall set; score = overall) reads
 * "overall 78% — coding 100%, medications 80%, OASIS 75%, POC 67%, SDOH 0%". */
export function resultScoreText(r: ResultLike): string {
  if (r.kind === "emr") {
    const d = r.detail ?? {};
    const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
    const medCorrect = Number(d.medCorrect), medTotal = Number(d.medTotal);
    const meds = Number.isFinite(medCorrect) && medTotal > 0 ? `, medications ${pct(medCorrect, medTotal)}%` : "";
    const overall = num(d.overall);
    if (overall === null) return `coding ${pct(r.score, r.total)}%${meds}`;
    const parts = [`coding ${num(d.coding) ?? 0}%${meds}`];
    for (const [key, name] of [["oasis", "OASIS"], ["poc", "POC"], ["sdoh", "SDOH"]] as const) {
      const v = num(d[key]);
      if (v !== null) parts.push(`${name} ${v}%`);
    }
    return `overall ${overall}% — ${parts.join(", ")}`;
  }
  if (r.total === 100) return `${r.score}%`;
  return `${r.score}/${r.total} (${pct(r.score, r.total)}%)`;
}

/** "Continue" target and label for one activity row, or null if the row
 * has nothing to go back to (e.g. onboarding, a sync). */
export function activityTarget(a: ActivityLike): { href: string; label: string } | null {
  if (a.academy_slug && a.technology_slug) {
    const section = a.section_slug || "overview";
    const prepLabel = a.academy_slug === PREP_ACADEMY ? prepItemLabel(a.technology_slug, section) : null;
    if (prepLabel) return { href: sectionHref(a.academy_slug, a.technology_slug, section), label: prepLabel };
    return { href: sectionHref(a.academy_slug, a.technology_slug, section), label: sentence(`${words(a.technology_slug)} — ${words(section)}`) };
  }
  const m = a.metadata ?? {};
  if (a.activity_type === "practice_completed" && typeof m.kind === "string" && typeof m.itemId === "string") {
    const href = resultHref(m.kind, m.itemId);
    return href ? { href, label: resultTitle(m.kind, m.itemId) } : null;
  }
  return null;
}

/** The last `n` DISTINCT places to go back to, newest first. */
export function continueItems(rows: ActivityLike[], n: number): { href: string; label: string; activityType: string }[] {
  const out: { href: string; label: string; activityType: string }[] = [];
  const seen = new Set<string>();
  for (const r of rows) {
    const t = activityTarget(r);
    if (!t || seen.has(t.href)) continue;
    seen.add(t.href);
    out.push({ ...t, activityType: r.activity_type });
    if (out.length === n) break;
  }
  return out;
}
