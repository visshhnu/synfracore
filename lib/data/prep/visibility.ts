// PREP17 (2026-12-29): the expert-review gate. A workbook, practice set or
// learning path with `status: "review"` builds its own pages (so the
// reviewer can read them) but is listed and linked nowhere else: these
// helpers are what the pages use to drop such links and to mark their own
// pages noindex. Pure; check:prep and the review workbook's guard
// (scripts/test-prep-hcc-em.mjs) test them.
import type { Metadata } from "next";
import { allPrepWorkbooks } from "./index";
import { allPracticeSets } from "../practice";
import { allLearningPaths } from "../paths";

/** Every page path that belongs to something in review: /prep/<wb>(/…),
 * /practice/<set>, /paths/<path>. */
export function reviewPrefixes(): string[] {
  return [
    ...allPrepWorkbooks.filter((w) => w.status).map((w) => `/prep/${w.slug}`),
    ...allPracticeSets.filter((s) => s.status).map((s) => `/practice/${s.slug}`),
    ...allLearningPaths.filter((p) => p.status).map((p) => `/paths/${p.slug}`),
  ];
}

/** True when `href` points at a page in review (so it must not be linked
 * from a listed page). */
export function isReviewHref(href: string): boolean {
  const path = href.split(/[?#]/)[0];
  return reviewPrefixes().some((p) => path === p || path.startsWith(`${p}/`));
}

/** Links shown on a page: drops links to pages in review, unless the page
 * itself is in review (a review workbook may link to its own mock/path). */
export function visibleLinks<T extends { href: string }>(links: T[], ownerInReview = false): T[] {
  return ownerInReview ? links : links.filter((l) => !isReviewHref(l.href));
}

/** Merged into a review page's metadata: keep it out of search results. */
export const REVIEW_ROBOTS: Metadata["robots"] = { index: false, follow: false };
