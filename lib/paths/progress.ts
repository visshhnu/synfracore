// Phase 8: a learning path's steps, resolved into the units progress is
// counted in, and the progress math. Shared by the static /paths pages
// (browser ticks, components/paths/pathLocal.ts) and the dashboard's next
// best step (the lesson_progress + practice_results rows it already reads).
//
// Unit keys:
//   "academy|technology|section"  a lesson tick (also a prep item: "prep|<wb>|<item>")
//   "emr:<caseId>"                 a Practice EMR case with at least one attempt
//   "set:<practiceSlug>"           a /practice mock test finished at least once
//
// Pure: no content data here, so the /paths client bundle stays small (the
// resolver that reads the workbooks is lib/paths/resolve.ts, server only).
import type { PathStepKind } from "@/lib/data/paths/types";

/** Compact, so the static page carries little data: one group per page;
 * a unit's key is `base + id`, its link `h` (+ `#id` when `anchor`). */
export type PathStep = {
  title: string;
  kind: PathStepKind;
  base: string;
  anchor?: true;
  groups: { h: string; ids: string[] }[];
};

export type StepProgress = { done: number; total: number; complete: boolean; next: string | null };
export type PathProgress = {
  steps: StepProgress[];
  stepsDone: number;
  /** Mean of the step fractions, floored: every step weighs the same and a
   * part-done step counts for its share (owner decision, Phase 8 review).
   * `stepsDone` counts only steps at 100%. */
  pct: number;
  /** Index of the first unfinished step, or null when the path is done. */
  current: number | null;
  /** Link to the first unfinished unit of that step. */
  resumeHref: string | null;
  /** At least one unit done anywhere on the path. */
  started: boolean;
};

export function unitKeys(step: PathStep): string[] {
  return step.groups.flatMap((g) => g.ids.map((id) => step.base + id));
}

export function pathProgress(steps: PathStep[], isDone: (key: string) => boolean): PathProgress {
  const out = steps.map((step): StepProgress => {
    let done = 0, total = 0, next: string | null = null;
    for (const g of step.groups) for (const id of g.ids) {
      total++;
      if (isDone(step.base + id)) done++;
      else if (next === null) next = step.anchor ? `${g.h}#${id}` : g.h;
    }
    return { done, total, complete: total > 0 && done === total, next };
  });
  const frac = out.reduce((n, s) => n + (s.total > 0 ? s.done / s.total : 0), 0);
  const current = out.findIndex((s) => !s.complete);
  return {
    steps: out,
    stepsDone: out.filter((s) => s.complete).length,
    pct: steps.length > 0 ? Math.floor((frac / steps.length) * 100) : 0,
    current: current === -1 ? null : current,
    resumeHref: current === -1 ? null : out[current].next ?? steps[current].groups[0]?.h ?? null,
    started: out.some((s) => s.done > 0),
  };
}

/** Kinds of step with at least one unit done: the dashboard only suggests
 * a path step once the learner has started its lessons AND another kind. */
export function kindsStarted(steps: PathStep[], p: PathProgress): Set<PathStepKind> {
  return new Set(steps.filter((_, i) => p.steps[i].done > 0).map((s) => s.kind));
}

/** Done-check from the rows the dashboard already reads. */
export function serverIsDone(completedKeys: Set<string>, results: { kind: string; item_id: string }[]): (key: string) => boolean {
  const emr = new Set(results.filter((r) => r.kind === "emr").map((r) => r.item_id));
  const sets = new Set(results.filter((r) => r.kind === "practice-set").map((r) => r.item_id));
  return (key) => {
    if (key.startsWith("emr:")) return emr.has(key.slice(4));
    if (key.startsWith("set:")) return sets.has(key.slice(4));
    return completedKeys.has(key);
  };
}
