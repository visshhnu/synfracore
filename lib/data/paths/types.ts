// Phase 8 (2026-12-20): learning paths. A path is one job role that strings
// together content that ALREADY exists, in order: academy lessons → prep
// workbook parts → practice cases → mock tests (→ a certificate, where one
// exists). No new content, no new table: progress is the learner's existing
// ticks and results (lib/paths/progress.ts). check:paths validates every
// reference against the real registries.

/** One step of a path. Every step points at existing content only. */
export type PathStepDef =
  /** Academy lessons: the sections of one technology, in order. */
  | { kind: "lessons"; title: string; academy: string; technology: string; sections: string[] }
  /** One part of a prep workbook (its `printParts` entry): every item in it. */
  | { kind: "prep"; title: string; workbook: string; part: string }
  /** Practice EMR cases (/emr-practice/<id>). */
  | { kind: "emr"; title: string; cases: string[] }
  /** A /practice mock test, done once finished. */
  | { kind: "mock"; title: string; set: string };

export type PathStepKind = PathStepDef["kind"];

/** Steps must appear in this order on every path (check:paths). */
export const STEP_ORDER: readonly PathStepKind[] = ["lessons", "prep", "emr", "mock"];

export type LearningPath = {
  /** Lowercase kebab: the URL segment /paths/<slug>. */
  slug: string;
  /** PREP17: "review" while its workbook is in expert review. The page
   * builds (noindex) but no hub, roadmap, sitemap or dashboard lists it. */
  status?: "review";
  /** The job role, as a learner would search for it. */
  role: string;
  /** One or two sentences for the card and the page. Plain text. */
  summary: string;
  color: string;
  /** The matching roadmap (/roadmaps/<slug>), which links back here. */
  roadmap: string;
  /** A career track with a mock exam and certificate (lib/data/tracks).
   * Shown as the last step only where one exists. None yet. */
  certificateTrack?: string;
  steps: PathStepDef[];
};
