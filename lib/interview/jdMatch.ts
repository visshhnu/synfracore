// Pure, unit-testable JD-matching logic for /interview/jd-match. Nothing in
// this file touches the DOM, the network, or Math.random() at module scope
// — every function is deterministic given its inputs, which is what lets
// scripts/test-jd-match.mjs exercise it directly with sample JDs. The only
// place real randomness (Date.now()-derived or similar) is allowed to feed
// in is the `seed` argument to buildSession, and the UI is responsible for
// generating that seed only inside a click handler, never at render time —
// see components/interview/JdMatchClient.tsx.

import { skills, type Skill } from "./skills";
import type { InterviewQuestion, Level } from "@/lib/data/interview-bank/types";

export interface SkillMatch {
  skill: Skill;
  mentions: number;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Word-boundary matching on a lowercased alias phrase — "\b" around a
// multi-word alias like "ci/cd" or "machine learning" only anchors the
// very first and last characters of the phrase, which is exactly what's
// wanted: it stops "sql" from matching inside "mysql" (no boundary there)
// while still matching "a SQL database" correctly. Two deliberate
// flexibilities beyond a literal match: hyphen and whitespace inside a
// multi-word alias are interchangeable ("post-mortem" alias also matches
// "post mortem" in the JD, and vice versa), and an optional trailing
// "s"/"es" lets a singular alias match the plural a real JD is far more
// likely to use ("error budget" -> also matches "error budgets", "slo"
// -> also matches "SLOs").
function buildAliasRegex(alias: string): RegExp {
  const flexible = escapeRegExp(alias.toLowerCase()).replace(/[\s-]+/g, "[-\\s]+");
  return new RegExp(`\\b${flexible}(?:es|s)?\\b`, "g");
}

function countMentions(text: string, alias: string): number {
  return (text.match(buildAliasRegex(alias)) ?? []).length;
}

/** Detects every skill with at least one alias mention, sorted by mentions descending. */
export function detectSkills(jd: string): SkillMatch[] {
  const text = jd.toLowerCase();
  const matches: SkillMatch[] = [];
  for (const skill of skills) {
    let mentions = 0;
    for (const alias of skill.aliases) {
      mentions += countMentions(text, alias);
    }
    if (mentions > 0) matches.push({ skill, mentions });
  }
  return matches.sort((a, b) => b.mentions - a.mentions);
}

const SENIOR_KEYWORDS = ["senior", "lead", "principal", "staff"];
const FRESHER_KEYWORDS = ["junior", "graduate", "fresher", "intern", "entry level", "entry-level"];

/** Infers the target difficulty level from years-of-experience phrasing, falling back to seniority keywords, then mid by default. */
export function inferLevel(jd: string): { level: Level; reason: string } {
  const text = jd.toLowerCase();

  // A range ("5-7 years", "2 to 4 years") is checked before the plain
  // single-number pattern below, since that pattern alone would just
  // match the range's second number ("7 years" inside "5-7 years") and
  // infer the wrong level — the midpoint, rounded down, is what the
  // range actually means.
  const rangeMatch = text.match(/(\d+)\s*(?:-|to)\s*(\d+)\s*\+?\s*years?/);
  if (rangeMatch) {
    const lo = parseInt(rangeMatch[1], 10);
    const hi = parseInt(rangeMatch[2], 10);
    const midpoint = Math.floor((lo + hi) / 2);
    const level: Level = midpoint < 3 ? "fresher" : midpoint <= 6 ? "mid" : "senior";
    return { level, reason: `"${rangeMatch[0].trim()}" of experience mentioned — midpoint ${midpoint}` };
  }

  const yearsMatch = text.match(/(\d+)\s*\+?\s*years?/);
  if (yearsMatch) {
    const n = parseInt(yearsMatch[1], 10);
    const level: Level = n < 3 ? "fresher" : n <= 6 ? "mid" : "senior";
    return { level, reason: `"${yearsMatch[0].trim()}" of experience mentioned` };
  }

  for (const kw of SENIOR_KEYWORDS) {
    if (countMentions(text, kw) > 0) {
      return { level: "senior", reason: `the word "${kw}" appears in the job description` };
    }
  }
  for (const kw of FRESHER_KEYWORDS) {
    if (countMentions(text, kw) > 0) {
      return { level: "fresher", reason: `the phrase "${kw}" appears in the job description` };
    }
  }

  return { level: "mid", reason: "no years-of-experience or seniority keyword found — defaulting to mid-level" };
}

const ADJACENT_LEVEL: Record<Level, Level[]> = {
  fresher: ["mid"],
  mid: ["fresher", "senior"],
  senior: ["mid"],
};

// mulberry32 — a small, fast, deterministic PRNG. Good enough for shuffling
// a 10-question session; not used for anything security-sensitive.
function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const rng = mulberry32(seed);
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface BuildSessionOptions {
  /** Overrides the level inferSession would otherwise compute from the JD. */
  level?: Level;
  /** Whether to reserve exactly one hr-behavioural question. Defaults to true. */
  includeHr?: boolean;
  /** Seed for deterministic shuffling — same seed, same session. Defaults to a fixed value so calling without a seed stays deterministic for tests. */
  seed?: number;
}

const DEFAULT_SEED = 42;
const SESSION_SIZE = 10;
const HR_SKILL_IDS = new Set(["leadership", "teamwork", "self-intro", "strengths-weaknesses", "resilience", "interview-logistics"]);

function poolAtLevel(questions: InterviewQuestion[], level: Level): InterviewQuestion[] {
  const exact = questions.filter((q) => q.level === level);
  if (exact.length > 0) return exact;
  const adjacent = questions.filter((q) => ADJACENT_LEVEL[level].includes(q.level));
  return adjacent.length > 0 ? adjacent : questions;
}

/**
 * Builds a session matched to a job description — up to 10 questions, but
 * never padded with anything unrelated: every non-HR question comes from a
 * detected skill's own targets, filtered to the requested level first and
 * only widened to the adjacent level if that specific target's pool is
 * thin. If fewer than 10 real matches exist, the session is shorter than
 * 10 rather than topped up from an unmatched topic. If fewer than 2 skills
 * with real questions are detected at all, this returns an empty array —
 * the UI treats that as "no match" and offers the role picker instead.
 *
 * `allQuestions` is the full flattened pool of every bank's questions
 * (callers import the real banks via dynamic import and flatten them;
 * tests can pass a small fake array instead, since this function never
 * imports the banks itself).
 */
export function buildSession(
  jd: string,
  allQuestions: InterviewQuestion[],
  opts: BuildSessionOptions = {}
): InterviewQuestion[] {
  const includeHr = opts.includeHr ?? true;
  const level = opts.level ?? inferLevel(jd).level;
  const seed = opts.seed ?? DEFAULT_SEED;

  const detected = detectSkills(jd).filter((d) => d.skill.targets.length > 0);
  if (detected.length < 2) return [];

  const nonHrQuestions = allQuestions.filter((q) => q.role !== "hr-behavioural");
  const hrQuestions = allQuestions.filter((q) => q.role === "hr-behavioural");

  // Role affinity: how many distinct detected skills target each role —
  // used below to resolve a skill that targets several roles (e.g.
  // "python" targets ai-engineer, sre-engineer, and devops-engineer) in
  // favor of whichever role the rest of this JD already points toward,
  // rather than an arbitrary or always-the-same-role default.
  const roleScore = new Map<string, number>();
  for (const d of detected) {
    for (const role of new Set(d.skill.targets.map((t) => t.role))) {
      roleScore.set(role, (roleScore.get(role) ?? 0) + 1);
    }
  }

  // Non-HR skills only — a skill whose every target is hr-behavioural
  // (leadership, teamwork, ...) contributes to the dedicated HR pick
  // below instead of the main pool.
  const nonHrDetected = detected.filter((d) => d.skill.targets.some((t) => t.role !== "hr-behavioural"));
  const mainSlots = includeHr ? SESSION_SIZE - 1 : SESSION_SIZE;

  // One shuffled pool per detected non-HR skill, restricted to exactly
  // that skill's own targets — never any other topic. When a skill
  // targets multiple roles, only the highest-role-affinity target that
  // actually has questions at this level (or the adjacent level) is used;
  // a lower-affinity role's questions are never pulled in just because
  // the top one happened to be thin.
  const skillPools = nonHrDetected
    .map((d) => {
      const rolesByAffinity = [...new Set(d.skill.targets.filter((t) => t.role !== "hr-behavioural").map((t) => t.role))].sort(
        (a, b) => (roleScore.get(b) ?? 0) - (roleScore.get(a) ?? 0)
      );
      let pool: InterviewQuestion[] = [];
      for (const role of rolesByAffinity) {
        const topicsForRole = d.skill.targets.filter((t) => t.role === role).map((t) => t.topic);
        const matching = nonHrQuestions.filter((q) => q.role === role && topicsForRole.includes(q.topic));
        const atLevel = poolAtLevel(matching, level);
        if (atLevel.length > 0) {
          pool = atLevel;
          break;
        }
      }
      return { id: d.skill.id, mentions: d.mentions, pool: seededShuffle(pool, seed) };
    })
    .filter((s) => s.pool.length > 0);

  const chosen: InterviewQuestion[] = [];
  const usedIds = new Set<string>();

  // Round-robin, highest-mentions skill first each round, so every
  // detected skill gets at least one question before any skill gets a
  // second — this is what "cover as many distinct skills as possible"
  // means in practice, while mentions still bias which skill gets picked
  // from first within each round. No fallback beyond this: if the matched
  // pools run out before mainSlots is reached, the session is just
  // shorter — see the doc comment above for why.
  let madeProgress = true;
  while (chosen.length < mainSlots && madeProgress) {
    madeProgress = false;
    for (const s of skillPools) {
      if (chosen.length >= mainSlots) break;
      const next = s.pool.find((q) => !usedIds.has(q.id));
      if (next) {
        chosen.push(next);
        usedIds.add(next.id);
        madeProgress = true;
      }
    }
  }

  if (includeHr && hrQuestions.length > 0) {
    const hrEligible = detected.filter((d) => HR_SKILL_IDS.has(d.skill.id));
    const hrSkillTopics = new Set(
      skills.filter((s) => hrEligible.some((d) => d.skill.id === s.id)).flatMap((s) => s.targets.map((t) => t.topic))
    );
    const preferred = hrQuestions.filter((q) => hrSkillTopics.has(q.topic));
    const hrPoolAtLevel = poolAtLevel(preferred.length > 0 ? preferred : hrQuestions, level);
    const hrPick = seededShuffle(hrPoolAtLevel, seed + 3)[0];
    if (hrPick) chosen.push(hrPick);
  }

  return seededShuffle(chosen, seed + 4);
}
