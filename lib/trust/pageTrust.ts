// CC-TASK-T1 Part 3 — typed access to data/page-trust.json, the single
// source for the "Sources · Last checked · Expert review" line shown at
// the top of flagship pages (components/trust/TrustLine.tsx).
//
// Rules for editing data/page-trust.json (enforced by
// `npm run check:page-trust`, scripts/check-page-trust.mjs):
//   - every key is a real route on this site
//   - every source url is https
//   - lastChecked is a real date, not in the future
//   - preparedBy is null or a non-empty string (a real name, given with
//     that person's consent)
//   - reviewer is null until a real, named person with a real credential
//     has actually reviewed that page. Never fill it in on their behalf.
import pageTrustData from "@/data/page-trust.json";

export type TrustSource = { name: string; url: string };
export type TrustReviewer = { name: string; credential: string };
export type PageTrust = {
  sources: TrustSource[];
  /** YYYY-MM-DD */
  lastChecked: string;
  /** Who prepared the page. null until the owner supplies a name, with
   * that person's consent. Never fill it in on someone's behalf. */
  preparedBy?: string | null;
  reviewer: TrustReviewer | null;
  /** Optional plain-English note on what was (and was not) checked. */
  note?: string;
};

const pageTrust = pageTrustData as Record<string, PageTrust>;

export function getPageTrust(path: string): PageTrust | undefined {
  return Object.prototype.hasOwnProperty.call(pageTrust, path) ? pageTrust[path] : undefined;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-05" -> "5 Dec 2026". Hand-rolled so server and client can never
 * disagree on locale/time-zone formatting. */
export function formatTrustDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1] ?? m[2]} ${m[1]}`;
}
