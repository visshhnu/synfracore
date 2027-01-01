// Phase 7 (2026-12-19): expert review records — wording and coverage.
// Pure: the pages, the print view and scripts/check-prep.mjs share it.
// A record never holds a name: role + credential + date + scope only.
import type { ExpertReview, PrepWorkbook } from "./types";

export const REVIEW_PLACEHOLDER = "{review}";
/** The only fields a record may have (check:prep fails on any other). */
export const REVIEW_FIELDS = ["role", "credential", "date", "sections", "items"] as const;

// Letters whose spoken name starts with a vowel sound: "an MRA", "a BCHH-C".
const VOWEL_SOUND_LETTERS = new Set("AEFHILMNORSX");

/** "Reviewed by a BCHH-C certified home health coder on 2027-01-15." */
export function reviewSentence(r: ExpertReview): string {
  const article = VOWEL_SOUND_LETTERS.has(r.credential.charAt(0).toUpperCase()) ? "an" : "a";
  return `Reviewed by ${article} ${r.credential} certified ${r.role} on ${r.date}.`;
}

/** The newest record covering this item (by its section or by id), if any. */
export function itemReview(w: PrepWorkbook, itemId: string): ExpertReview | undefined {
  const section = w.sections.find((s) => s.items.some((i) => i.id === itemId))?.slug;
  return (w.reviews ?? [])
    .filter((r) => r.items?.includes(itemId) || (section !== undefined && r.sections?.includes(section)))
    .sort((a, b) => b.date.localeCompare(a.date))[0];
}

/** PREP17 launch (2027-01-01): the review to print on ONE item of a page
 * showing `pageItemIds`. When every item on the page is covered, the banner
 * already carries the reviewed sentence, so only needs-verification items
 * repeat it (next to their "Needs verification" note); otherwise every
 * covered item shows its own line. Keeps page weight down on a page whose
 * whole section was reviewed. */
export function itemReviewLine(w: PrepWorkbook, item: { id: string; verification: { status: string } }, pageItemIds: string[]): ExpertReview | undefined {
  const r = itemReview(w, item.id);
  if (!r || item.verification.status === "needs-verification") return r;
  const bannerCovers = w.banner.includes(REVIEW_PLACEHOLDER) && pageItemIds.length > 0 && pageItemIds.every((id) => itemReview(w, id));
  return bannerCovers ? undefined : r;
}

/** The banner for a page showing `itemIds`: {review} becomes the reviewed
 * sentence(s) only when EVERY item on the page is covered; otherwise the
 * workbook's reviewPending sentence. Items keep their own reviewed line. */
export function bannerText(w: PrepWorkbook, itemIds: string[]): string {
  if (!w.banner.includes(REVIEW_PLACEHOLDER)) return w.banner;
  const covering = itemIds.map((id) => itemReview(w, id));
  const all = itemIds.length > 0 && covering.every(Boolean);
  const text = all
    ? [...new Set(covering.map((r) => reviewSentence(r!)))].join(" ")
    : (w.reviewPending ?? "");
  return w.banner.replace(REVIEW_PLACEHOLDER, text).replace(/\s{2,}/g, " ").trim();
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;
// A job role in lower case: a capitalised word is likely a person's name.
const ROLE_RE = /^[a-z][a-z-]*(?: [a-z][a-z-]*){0,6}$/;
// Credential acronym(s): "BCHH-C", "CPC", "CCS-P".
const CREDENTIAL_RE = /^[A-Z][A-Z0-9-]{1,15}(?: [A-Z][A-Z0-9-]{1,15}){0,2}$/;
const NAME_LIKE_KEY = /name|reviewer|person|who|by|email|phone|contact|sign|linkedin|employer|org/i;

/** Problems with a workbook's review records and its {review} banner. */
export function reviewProblems(w: PrepWorkbook, today: string): string[] {
  const out: string[] = [];
  const P = (m: string) => out.push(`${w.slug}: ${m}`);
  const hasPlaceholder = w.banner.includes(REVIEW_PLACEHOLDER);
  if (w.healthcare && !hasPlaceholder) P(`healthcare workbook banner needs the ${REVIEW_PLACEHOLDER} placeholder (expert-review gate)`);
  if (hasPlaceholder && !w.reviewPending?.trim()) P(`banner has ${REVIEW_PLACEHOLDER} but no reviewPending sentence`);
  if (!hasPlaceholder && (w.reviews ?? []).length > 0) P(`reviews recorded but the banner has no ${REVIEW_PLACEHOLDER} placeholder`);
  const sectionSlugs = new Set(w.sections.map((s) => s.slug));
  const itemIds = new Set(w.sections.flatMap((s) => s.items.map((i) => i.id)));
  (w.reviews ?? []).forEach((r, n) => {
    const R = `review #${n + 1}`;
    for (const key of Object.keys(r)) {
      if (!(REVIEW_FIELDS as readonly string[]).includes(key)) {
        P(`${R}: field "${key}" is not allowed${NAME_LIKE_KEY.test(key) ? " (name-like: never record who the reviewer is)" : ""}; allowed: ${REVIEW_FIELDS.join(", ")}`);
      }
    }
    if (!r.date) P(`${R}: no date`);
    else if (!ISO.test(r.date) || Number.isNaN(Date.parse(r.date))) P(`${R}: date "${r.date}" is not YYYY-MM-DD`);
    else if (r.date > today) P(`${R}: date ${r.date} is in the future`);
    if (typeof r.role !== "string" || !ROLE_RE.test(r.role)) P(`${R}: role must be a job role in lower case (e.g. "home health coder"), not a name`);
    if (typeof r.credential !== "string" || !CREDENTIAL_RE.test(r.credential)) P(`${R}: credential must be an acronym (e.g. "BCHH-C")`);
    const secs = r.sections ?? [], items = r.items ?? [];
    if (secs.length + items.length === 0) P(`${R}: no sections or items reviewed`);
    for (const s of secs) if (!sectionSlugs.has(s)) P(`${R}: unknown section "${s}"`);
    for (const i of items) if (!itemIds.has(i)) P(`${R}: unknown item "${i}"`);
  });
  return out;
}
