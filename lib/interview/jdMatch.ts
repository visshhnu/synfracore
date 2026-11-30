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
// while still matching "a SQL database" correctly.
function countMentions(text: string, alias: string): number {
  const re = new RegExp(`\\b${escapeRegExp(alias.toLowerCase())}\\b`, "g");
  return (text.match(re) ?? []).length;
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
 * Builds a 10-question session matched to a job description.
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
  const mainSlots = includeHr ? SESSION_SIZE - 1 : SESSION_SIZE;

  const detected = detectSkills(jd).filter((d) => d.skill.targets.length > 0);

  const nonHrQuestions = allQuestions.filter((q) => q.role !== "hr-behavioural");
  const hrQuestions = allQuestions.filter((q) => q.role === "hr-behavioural");

  // One shuffled, level-filtered candidate pool per detected non-HR skill,
  // in mentions-descending order — used for the weighted round robin below.
  const skillPools = detected
    .map((d) => {
      const matching = nonHrQuestions.filter((q) =>
        d.skill.targets.some((t) => t.role === q.role && t.topic === q.topic)
      );
      return { id: d.skill.id, mentions: d.mentions, pool: seededShuffle(poolAtLevel(matching, level), seed) };
    })
    .filter((s) => s.pool.length > 0);

  const chosen: InterviewQuestion[] = [];
  const usedIds = new Set<string>();

  // Round-robin, highest-mentions skill first each round, so every
  // detected skill gets at least one question before any skill gets a
  // second — this is what "cover as many distinct skills as possible"
  // means in practice, while mentions still bias which skill gets picked
  // from first within each round.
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

  // Fallback: the corpus is large enough that this should rarely trigger,
  // but if detected skills alone can't fill every slot, widen to any
  // remaining question at the target level (then any level at all) rather
  // than returning a short session.
  if (chosen.length < mainSlots) {
    const remaining = seededShuffle(
      poolAtLevel(nonHrQuestions, level).filter((q) => !usedIds.has(q.id)),
      seed + 1
    );
    for (const q of remaining) {
      if (chosen.length >= mainSlots) break;
      chosen.push(q);
      usedIds.add(q.id);
    }
  }
  if (chosen.length < mainSlots) {
    const anyLeft = seededShuffle(nonHrQuestions.filter((q) => !usedIds.has(q.id)), seed + 2);
    for (const q of anyLeft) {
      if (chosen.length >= mainSlots) break;
      chosen.push(q);
      usedIds.add(q.id);
    }
  }

  if (includeHr && hrQuestions.length > 0) {
    const detectedHrSkillIds = new Set(detected.filter((d) => HR_SKILL_IDS.has(d.skill.id)).map((d) => d.skill.id));
    const hrSkillTopics = new Set(
      skills
        .filter((s) => detectedHrSkillIds.has(s.id))
        .flatMap((s) => s.targets.map((t) => t.topic))
    );
    const preferred = hrQuestions.filter((q) => hrSkillTopics.has(q.topic));
    const hrPool = seededShuffle(poolAtLevel(preferred.length > 0 ? preferred : hrQuestions, level), seed + 3);
    const hrPick = hrPool[0] ?? seededShuffle(hrQuestions, seed + 3)[0];
    if (hrPick) chosen.push(hrPick);
  }

  return seededShuffle(chosen, seed + 4);
}
