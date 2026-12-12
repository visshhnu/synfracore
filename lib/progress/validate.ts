// Strict body validation for POST /api/progress and /api/progress/sync.
// Pure: the section check (`hasSection`) is injected so tests can use a
// fixture registry and the route uses lib/content's hasContent().
import { isValidItemId } from "./itemIds";
import {
  CLIENT_ACTIVITY_TYPES, MAX_BODY_BYTES, MAX_SYNC_BODY_BYTES, RESULT_KINDS, SYNC_ROW_CAP,
  type ProgressBody, type ResultDetail, type ResultKind, type SectionRef, type SyncBody, type SyncResult,
} from "./types";

export type Invalid = { ok: false; status: 400 | 413; error: string };
export type Valid<T> = { ok: true; value: T };
export type HasSection = (academy: string, technology: string, section: string) => boolean;

const bad = (error: string): Invalid => ({ ok: false, status: 400, error });

// Slug characters only. `technology` may hold one "/" (the /learn pages use
// "board/subject", e.g. "cbse10/maths"); the registry check is the real gate.
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TECH_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?$/;
const DETAIL_KEY_RE = /^[a-z][a-zA-Z0-9]{0,23}$/;
const CLIENT_REF_RE = /^[a-z0-9][a-z0-9:._-]{0,119}$/;
const MAX_TOTAL = 1000;
const MAX_DETAIL_KEYS = 8;

function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function onlyKeys(o: Record<string, unknown>, allowed: string[]): boolean {
  return Object.keys(o).every((k) => allowed.includes(k));
}

function checkSection(o: Record<string, unknown>, hasSection: HasSection): SectionRef | string {
  const { academy, technology, section } = o;
  if (typeof academy !== "string" || !SLUG_RE.test(academy)) return "academy is not a valid slug";
  if (typeof technology !== "string" || !TECH_RE.test(technology)) return "technology is not a valid slug";
  if (typeof section !== "string" || !SLUG_RE.test(section)) return "section is not a valid slug";
  if (!hasSection(academy, technology, section)) return "unknown section";
  return { academy, technology, section };
}

function checkDetail(v: unknown): ResultDetail | undefined | string {
  if (v === undefined) return undefined;
  if (!isPlainObject(v)) return "detail must be an object";
  const keys = Object.keys(v);
  if (keys.length > MAX_DETAIL_KEYS) return "detail has too many keys";
  const out: ResultDetail = {};
  for (const k of keys) {
    if (!DETAIL_KEY_RE.test(k)) return `detail key "${k.slice(0, 30)}" is not allowed`;
    const val = v[k];
    if (typeof val === "boolean") out[k] = val;
    else if (typeof val === "number" && Number.isFinite(val) && val >= 0 && val <= 100000) out[k] = val;
    else return `detail.${k} must be a number 0–100000 or a boolean`;
  }
  return out;
}

function checkResult(o: Record<string, unknown>, requireRef: boolean): Omit<SyncResult, "clientRef"> & { clientRef?: string } | string {
  const { kind, itemId, score, total, clientRef } = o;
  if (typeof kind !== "string" || !(RESULT_KINDS as readonly string[]).includes(kind)) return "unknown kind";
  if (typeof itemId !== "string" || !isValidItemId(kind as ResultKind, itemId)) return "itemId is not valid for this kind";
  if (!Number.isInteger(total) || (total as number) < 1 || (total as number) > MAX_TOTAL) return `total must be an integer 1–${MAX_TOTAL}`;
  if (!Number.isInteger(score) || (score as number) < 0) return "score must be a whole number, 0 or more";
  if ((score as number) > (total as number)) return "score is greater than total";
  if (clientRef !== undefined || requireRef) {
    if (typeof clientRef !== "string" || !CLIENT_REF_RE.test(clientRef)) return "clientRef is not valid";
  }
  const detail = checkDetail(o.detail);
  if (typeof detail === "string") return detail;
  return {
    kind: kind as ResultKind, itemId, score: score as number, total: total as number,
    ...(detail ? { detail } : {}),
    ...(typeof clientRef === "string" ? { clientRef } : {}),
  };
}

function parseJson(raw: string, limit: number): Record<string, unknown> | Invalid {
  if (byteLength(raw) > limit) return { ok: false, status: 413, error: `body is larger than ${limit} bytes` };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return bad("body is not valid JSON");
  }
  if (!isPlainObject(parsed)) return bad("body must be a JSON object");
  return parsed;
}

const isInvalid = (v: unknown): v is Invalid => isPlainObject(v) && v.ok === false;

export function validateProgressBody(raw: string, hasSection: HasSection): Valid<ProgressBody> | Invalid {
  const o = parseJson(raw, MAX_BODY_BYTES);
  if (isInvalid(o)) return o;
  switch (o.type) {
    case "section": {
      if (!onlyKeys(o, ["type", "academy", "technology", "section", "completed"])) return bad("unexpected field");
      if (typeof o.completed !== "boolean") return bad("completed must be true or false");
      const s = checkSection(o, hasSection);
      if (typeof s === "string") return bad(s);
      return { ok: true, value: { type: "section", ...s, completed: o.completed } };
    }
    case "result": {
      if (!onlyKeys(o, ["type", "kind", "itemId", "score", "total", "detail", "clientRef"])) return bad("unexpected field");
      const r = checkResult(o, false);
      if (typeof r === "string") return bad(r);
      return { ok: true, value: { type: "result", ...r } };
    }
    case "activity": {
      if (!onlyKeys(o, ["type", "activityType", "academy", "technology", "section"])) return bad("unexpected field");
      if (typeof o.activityType !== "string" || !(CLIENT_ACTIVITY_TYPES as readonly string[]).includes(o.activityType)) return bad("unknown activityType");
      const s = checkSection(o, hasSection);
      if (typeof s === "string") return bad(s);
      return { ok: true, value: { type: "activity", activityType: o.activityType as "lesson_viewed", ...s } };
    }
    default:
      return bad("type must be section, result or activity");
  }
}

/** Invalid rows inside a sync body are skipped (counted), not fatal: one
 * stale localStorage key from a renamed section must not block the rest. */
export function validateSyncBody(raw: string, hasSection: HasSection):
  Valid<SyncBody & { skipped: number; truncated: boolean }> | Invalid {
  const o = parseJson(raw, MAX_SYNC_BODY_BYTES);
  if (isInvalid(o)) return o;
  if (!onlyKeys(o, ["sections", "results"])) return bad("unexpected field");
  if (!Array.isArray(o.sections) || !Array.isArray(o.results)) return bad("sections and results must be arrays");
  const rowCount = o.sections.length + o.results.length;
  const truncated = rowCount > SYNC_ROW_CAP;
  let budget = SYNC_ROW_CAP;
  let skipped = 0;
  const sections: SectionRef[] = [];
  const results: SyncResult[] = [];
  for (const s of o.sections) {
    if (budget === 0) break;
    budget--;
    const c = isPlainObject(s) && onlyKeys(s, ["academy", "technology", "section"]) ? checkSection(s, hasSection) : "bad row";
    if (typeof c === "string") skipped++;
    else sections.push(c);
  }
  for (const r of o.results) {
    if (budget === 0) break;
    budget--;
    const c = isPlainObject(r) && onlyKeys(r, ["kind", "itemId", "score", "total", "detail", "clientRef"]) ? checkResult(r, true) : "bad row";
    if (typeof c === "string") skipped++;
    else results.push(c as SyncResult);
  }
  return { ok: true, value: { sections, results, skipped, truncated } };
}
