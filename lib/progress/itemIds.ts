// Allowed item ids per result kind. Format rules only (cheap: the API route
// must not load every EMR case, interview bank and practice set just to
// check an id). scripts/test-progress.mjs proves every REAL id in the repo
// passes these rules, so a new case/role/set can't be silently rejected.
import type { ResultKind } from "./types";

const SLUG = "[a-z0-9]+(?:-[a-z0-9]+)*";
const DATE = "\\d{4}-\\d{2}-\\d{2}";

export const DAILY_TRACKS = ["all", "tech-ai", "data", "healthcare", "govt-exams", "marketing"] as const;
export const INTERVIEW_LEVELS = ["fresher", "mid", "senior", "mixed"] as const;

const RULES: Record<ResultKind, RegExp> = {
  emr: /^case-\d{2}$/,
  daily: new RegExp(`^(?:${DAILY_TRACKS.join("|")}):${DATE}$`),
  interview: new RegExp(`^${SLUG}:(?:${INTERVIEW_LEVELS.join("|")})$`),
  "practice-set": new RegExp(`^${SLUG}$`),
  "question-bank": new RegExp(`^${SLUG}$`),
};

export function isValidItemId(kind: ResultKind, itemId: string): boolean {
  return itemId.length <= 100 && RULES[kind].test(itemId);
}
