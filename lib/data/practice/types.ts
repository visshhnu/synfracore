// Phase-B2 Part 1: static, free, no-login practice-question sets — a
// separate system from the Supabase-backed /question-bank (which stays
// completely untouched; see CLAUDE.md's "Challenges system" context and
// this task's own "permanently off-limits for BCHHC exam-bank content"
// rule). Reuses QuizQuestion from lib/data/quizzes.ts's shape rather than
// inventing a parallel one.

import type { QuizQuestion } from "@/lib/data/quizzes";

// Every practice question is a QuizQuestion plus an optional `domain` tag
// — free-text when a set has no official weighted domains, or one of
// `officialDomains[].name` when it does (validated by
// scripts/validate-practice.mjs, not enforced by the type system itself,
// since that requires cross-referencing the owning PracticeSet).
export type PracticeQuestion = QuizQuestion & {
  domain?: string;
  /** PRAC1: keep this question's options in stored order when the runner
   * shuffles (only for an option that refers to the others, such as "all of
   * the above"; rewriting the option is preferred). check:practice-quality. */
  fixedOptions?: boolean;
};

export type OfficialDomain = {
  name: string;
  weightPct: number;
};

export type PracticeSource = {
  label: string;
  url: string;
};

export type PracticeSet = {
  slug: string;
  /** ≤47 characters — " | SynfraCore" is appended by generateMetadata. */
  title: string;
  academy: string;
  technology: string;
  /** The real exam/credential name, when this set targets one (e.g. "Prometheus Certified Associate (PCA)"). Omitted for non-certification topic practice (e.g. plain TypeScript language practice). */
  examName?: string;
  /** Only present when the vendor publishes real percentage weights per domain — see each set file's own `sources` for where these were read. */
  officialDomains?: OfficialDomain[];
  level: "Beginner" | "Intermediate" | "Advanced";
  questions: PracticeQuestion[];
  sources: PracticeSource[];
  /** ISO date (YYYY-MM-DD) this set's facts/domains were last checked against the sources above. */
  lastVerified: string;
  /** Show the "Premium · Free during launch" label (premium option B, owner
   * 2026-12-18): a label only — no gating, the set stays free and public. */
  premiumLabel?: boolean;
  /** PREP17: "review" while its workbook is in expert review: the page
   * builds (noindex) but /practice, the sitemap and the Daily pool skip it. */
  status?: "review";
  /** PRAC1 C1: show domain chips above the questions so a learner can
   * practise one domain at a time (filtering only hides cards; scoring,
   * the saved best and the G0 save still count the whole set). */
  domainFilter?: boolean;
};
