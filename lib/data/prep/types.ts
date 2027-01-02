// Prep Workbooks (Phase 1, 2026-12-18) — the content model.
// Workbook → Sections → Items. Pure data: no DOM, network or database.
// Checked by scripts/check-prep.mjs (npm run check:prep, in predeploy).
//
// Item types arrive phase by phase. Only the types listed in ITEM_TYPES
// have a renderer (components/prep/PrepItemBody.tsx); check:prep fails on
// any other type, so a later phase adds the type, its renderer and its
// check together. Phase 1: qa, glossary. Phase 2 (2026-12-19): note (text
// and table blocks) and chart (a practice chart with its answer key).
// Phase 3 (2026-12-19): task (SQL / Python / Power Query practice with code,
// a stored output from a real run, or the result to check) and code blocks.
// Phase 4 (2026-12-19): statuses data-checked (Excel) and code-reviewed (VBA).

export const LEVELS = ["Basic", "Intermediate", "Advanced", "Scenario"] as const;
export type Level = (typeof LEVELS)[number];

export const ITEM_TYPES = ["qa", "glossary", "note", "chart", "task"] as const;
export type ItemType = (typeof ITEM_TYPES)[number];

/** How an item's facts were checked. Only the first three show a
 * "Checked" badge; "needs-verification" shows "Needs verification". An item
 * marked `volatile` may not be "author-reviewed" (check:prep). */
export const VERIFICATION_STATUSES = [
  "source-checked", // facts read against the cited official source
  "code-list-checked", // every ICD-10-CM code checked against the FY code files
  "run-verified", // output produced by really running the code (SQL/Python)
  "author-reviewed", // a plain definition with no changing facts; no badge either way
  "not-executed", // code written from vendor docs (Power Query M, DAX) that cannot run here
  "data-checked", // Excel: expected value recomputed from the practice data on every build; formula not run in Excel
  "validated", // PREP11: Terraform/Bicep passed `terraform validate` / `az bicep build` (syntax and schema), from a stored record; never deployed
  "code-reviewed", // reviewed line by line, not executed: VBA (Excel), or code that needs the `engine` named in the record (Jenkins, Argo CD)
  "needs-verification", // not yet checked against a current source
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];
export const VERIFIED_STATUSES: readonly VerificationStatus[] = ["source-checked", "code-list-checked", "run-verified"];

export type Source = { label: string; url: string };

export type Verification = {
  status: VerificationStatus;
  /** code-reviewed only, for code other than VBA: what it needs to run
   * ("Jenkins", "a GitHub repository"). Shown in the note under the item. */
  engine?: string;
  /** What was done, in plain words ("read against 42 CFR 484.55, 2024 CFR edition"). */
  method: string;
  /** ISO date the check was done (YYYY-MM-DD). */
  checkedOn: string;
  /** validated only (PREP13): replaces the default "Validated (syntax/schema),
   * not deployed." headline, e.g. for a Sigma rule: "Validated and converted to
   * SPL (sigma-cli 3.1.0) …, not run in a SIEM." */
  headline?: string;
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

/** A table. Cells are inline markdown (bold, italics, links). */
export type Table = { columns: string[]; rows: string[][] };

/** Code shown with a Copy button. `lang` is a label only (no highlighting). */
export type CodeBlock = { label: string; lang: string; code: string };

/** One block of a note: a markdown paragraph/list, a table or code. (The
 * site's markdown renderer has no table plugin, so tables are data.) */
export type Block = { md: string } | { table: Table } | { code: CodeBlock };

/** A result set from a REAL run, stored as produced (cells as text, "NULL"
 * for null). `rows` may be the first rows only; `total` is the full count. */
export type ResultSet = { cols: string[]; rows: string[][]; total: number };

/** Reading content (a workflow step table, a rule, an OASIS item card).
 * Shown open; the tick means "read and understood". */
export type NoteItem = ItemBase & { type: "note"; body: Block[] };

/** One row of a practice chart's answer key. `code` is null when the
 * answer is an action (e.g. "query first"). Its description is not typed
 * here: it comes from lib/data/prep/codeDescriptions.ts, which check:prep
 * keeps equal to the FY 2027 code list. */
export type ChartCode = { position: string; code: string | null; why: string };

/** A fictional practice chart: excerpt → task → answer key (codes in
 * order, OASIS/POC findings, scoring) and a link to the matching
 * Practice EMR case. */
export type ChartItem = ItemBase & {
  type: "chart";
  /** The chart excerpt, one markdown line per document. */
  chart: string[];
  task: string;
  codes: ChartCode[];
  findings: string[];
  /** Heading over `findings` (default "OASIS / POC findings", the Home
   * Health charts). PREP17 uses "HCCs, MDM and E/M level". */
  findingsLabel?: string;
  scoring: string;
  /** The Practice EMR case for the same skill (/emr-practice/<id>). Linked,
   * never copied. `related` when the topic matches but the case differs.
   * Required on Home Health charts (check:prep); PREP17's HCC/E/M charts
   * have no matching EMR case (the Practice EMR is home health only). */
  emrCase?: { id: string; title: string; related?: boolean };
};

/** A practice task: question → (click path) → solution code → the verified
 * output of a real run, or the result to check when the code can't run here
 * (Power Query). Shown try-first: everything after the task is hidden until
 * "Show solution". */
export type TaskItem = ItemBase & {
  type: "task";
  /** The business question, markdown. */
  task: string;
  /** Where to try it first (one line, markdown). */
  tryIn?: string;
  /** PREP19: a hints ladder, shown before the solution, each hint behind its
   * own "Hint n" reveal (markdown, one line each, weakest first). */
  hints?: string[];
  /** Click path, one markdown line per step (Power Query labs, Excel). */
  steps?: string[];
  /** Heading for `steps` (default "Click path"; "Steps" for VBA build steps). */
  stepsLabel?: string;
  /** Code shown under "Solution". May be empty when `steps` is the whole
   * answer (an Excel pivot built by clicking). */
  solution: CodeBlock[];
  /** Stored output of a real run: result tables (SQL) or printed text (Python). */
  output?: { label: string; sets?: ResultSet[]; text?: string };
  /** The result to check, when there is no stored run. Markdown. */
  expected?: string;
  /** Shown after the output (e.g. the SQL Server version). */
  after?: Block[];
  /** SQL tasks: the SQLite version that CI re-runs (scripts/test-prep-sql.mjs):
   * its own code, `same` when the MySQL query runs unchanged, or why there is none. */
  sqlite?: { code: string } | { same: true } | { none: string };
};

export type PrepItem = QaItem | GlossaryItem | NoteItem | ChartItem | TaskItem;

export type PrepSection = {
  /** Lowercase kebab, unique within the workbook (URL segment). */
  slug: string;
  title: string;
  /** One or two sentences, markdown. */
  intro: string;
  /** Replaces the automatic count ("16 topics") on the workbook home. */
  countLabel?: string;
  items: PrepItem[];
};

/** Phase 7 (2026-12-19): /prep hub filters. */
export const PREP_DOMAINS = ["Tech", "Data", "Healthcare", "Business"] as const;
export type PrepDomain = (typeof PREP_DOMAINS)[number];
/** The level a learner should be at to START the workbook. */
export const PREP_LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
export type PrepLevel = (typeof PREP_LEVELS)[number];

/** Phase 7: an expert review, recorded WITHOUT the reviewer's name. The
 * owner keeps the name and the reviewer's consent privately, outside the
 * repo. check:prep fails on any other field (name-like or not), a missing
 * or future date, a capitalised role (a name), or a scope that doesn't
 * exist. Example: { role: "home health coder", credential: "BCHH-C",
 * date: "2027-01-15", sections: ["coding-rules"] }. */
export type ExpertReview = {
  /** The reviewer's job role, lower case ("home health coder"). */
  role: string;
  /** The credential, as its acronym ("BCHH-C"). */
  credential: string;
  /** ISO date of the review (YYYY-MM-DD). */
  date: string;
  /** Whole sections reviewed (every item in them). */
  sections?: string[];
  /** Single items reviewed. */
  items?: string[];
};

/** PREP17 (2026-12-29): a workbook waiting for expert sign-off. Its pages
 * build (so the reviewer can read them) but it is not listed or linked
 * anywhere: no /prep or /interview card, no entry-point card, no path card,
 * no link from another workbook, not in the sitemap, pages `noindex`
 * (lib/data/prep/visibility.ts; enforced by check:prep and each review
 * workbook's guard). Launch = delete the `status` line. */
export type PublishStatus = "review";

export type PrepWorkbook = {
  /** Lowercase kebab (URL segment, lesson_progress.technology_slug). */
  slug: string;
  /** "review": hidden until expert sign-off (see PublishStatus). */
  status?: PublishStatus;
  title: string;
  /** One-line description for the index card and metadata. */
  summary: string;
  /** One short sentence for entry-point cards (/interview, academy and
   * roadmap pages): plain text, under 100 characters (check:prep). */
  tagline: string;
  /** Short safety note shown on every page of the workbook. A
   * "{review}" placeholder is replaced by `reviewPending`, or — on a page
   * whose items are all covered by `reviews` — by "Reviewed by a
   * <credential> certified <role> on <date>." (Phase 7). */
  banner: string;
  /** The sentence shown in place of {review} until an expert review covers
   * the page. Required on healthcare workbooks (check:prep). */
  reviewPending?: string;
  /** Expert reviews (no names). None recorded yet. */
  reviews?: ExpertReview[];
  /** Hub filters (Phase 7). */
  domains: PrepDomain[];
  /** Job roles the workbook prepares for ("MIS Executive"). */
  roles: string[];
  level: PrepLevel;
  /** Accent colour (the matching academy's colour). */
  color: string;
  /** Related pages elsewhere on the site. */
  links: { label: string; href: string }[];
  /** The workbook's mock test: a /practice set (shuffled MCQs). */
  mockTest?: { setSlug: string; title: string };
  /** ICD-10-CM and SDOH checks apply (healthcare workbooks). */
  healthcare?: boolean;
  /** Practice files under public/downloads/prep/<workbook>/ (premium label).
   * `bytes` is checked against the file by check:prep. */
  downloads?: { file: string; bytes: number; use: string }[];
  /** Print the workbook in parts (/prep/<wb>/print/<part>) when one page
   * would be too heavy for the Worker (page weight = CPU). */
  printParts?: { slug: string; title: string; sections: string[] }[];
  sections: PrepSection[];
};
