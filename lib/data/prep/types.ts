// Prep Workbooks (Phase 1, 2026-12-18) — the content model.
// Workbook → Sections → Items. Pure data: no DOM, network or database.
// Checked by scripts/check-prep.mjs (npm run check:prep, in predeploy).
//
// Item types arrive phase by phase. Only the types listed in ITEM_TYPES
// have a renderer (components/prep/PrepItemBody.tsx); check:prep fails on
// any other type, so a later phase adds the type, its renderer and its
// check together.

export const LEVELS = ["Basic", "Intermediate", "Advanced", "Scenario"] as const;
export type Level = (typeof LEVELS)[number];

export const ITEM_TYPES = ["qa", "glossary"] as const;
export type ItemType = (typeof ITEM_TYPES)[number];

/** How an item's facts were checked. Only the first three show a
 * "Checked" badge; "needs-verification" shows "Needs verification". An item
 * marked `volatile` may not be "author-reviewed" (check:prep). */
export const VERIFICATION_STATUSES = [
  "source-checked", // facts read against the cited official source
  "code-list-checked", // every ICD-10-CM code checked against the FY code files
  "run-verified", // output produced by really running the code (SQL/Python)
  "author-reviewed", // a plain definition with no changing facts; no badge either way
  "needs-verification", // not yet checked against a current source
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];
export const VERIFIED_STATUSES: readonly VerificationStatus[] = ["source-checked", "code-list-checked", "run-verified"];

export type Source = { label: string; url: string };

export type Verification = {
  status: VerificationStatus;
  /** What was done, in plain words ("read against 42 CFR 484.55, 2024 CFR edition"). */
  method: string;
  /** ISO date the check was done (YYYY-MM-DD). */
  checkedOn: string;
};

type ItemBase = {
  /** Lowercase kebab, unique within the workbook. Stored as
   * lesson_progress.section_slug, so it must never be renamed once live. */
  id: string;
  level: Level;
  title: string;
  tags: string[];
  /** Optional teaching extras, shown under the answer. Markdown. */
  whyItMatters?: string;
  mistake?: { mistake: string; fix: string };
  sources: Source[];
  /** Set when the item holds a fact that changes (rules, versions, payment). */
  volatile?: { lastChecked: string };
  verification: Verification;
};

/** Question → answer, shown try-first (answer hidden until opened). */
export type QaItem = ItemBase & { type: "qa"; answer: string };

/** A group of short terms. */
export type GlossaryItem = ItemBase & { type: "glossary"; terms: { term: string; meaning: string }[] };

export type PrepItem = QaItem | GlossaryItem;

export type PrepSection = {
  /** Lowercase kebab, unique within the workbook (URL segment). */
  slug: string;
  title: string;
  /** One or two sentences, markdown. */
  intro: string;
  items: PrepItem[];
};

export type PrepWorkbook = {
  /** Lowercase kebab (URL segment, lesson_progress.technology_slug). */
  slug: string;
  title: string;
  /** One-line description for the index card and metadata. */
  summary: string;
  /** Short safety note shown on every page of the workbook. */
  banner: string;
  /** Accent colour (the matching academy's colour). */
  color: string;
  /** Related pages elsewhere on the site. */
  links: { label: string; href: string }[];
  sections: PrepSection[];
};
