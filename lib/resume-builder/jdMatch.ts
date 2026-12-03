// Two-layer JD keyword check for the Standard Resume Builder (IP-7 Part F).
// Pure, rule-based, no AI, no network — mirrors the determinism discipline
// of lib/interview/jdMatch.ts so scripts/test-resume-parse.mjs can assert
// exact output.
//
// Layer 1 ("exact ATS scan") approximates what a literal keyword-matching
// ATS actually does: pull out concrete phrases the JD states (comma/slash
// lists after "experience with"/"proficiency in"/"knowledge of", acronyms,
// and Capitalized multi-word technical terms) and check each one for a
// verbatim, case-insensitive match in the resume text. This is the layer
// that explains a "0% match" a real ATS would also produce if the resume
// never spells out a term the posting uses.
//
// Layer 2 ("skill-alias check") reuses the existing skills dictionary
// (lib/interview/skills.ts) via detectSkills, so a resume that says
// "Kubernetes" still matches a JD that only ever says "K8s" — catching the
// synonym gap Layer 1 can't see by design, same alias logic already
// trusted for /interview/jd-match.

import { detectSkills } from "@/lib/interview/jdMatch";

export interface ExactKeywordResult {
  phrase: string;
  present: boolean;
}

export interface AliasSkillResult {
  skillId: string;
  label: string;
  present: boolean;
}

export interface JdMatchReport {
  exact: ExactKeywordResult[];
  aliasSkills: AliasSkillResult[];
  exactMissing: string[];
  aliasMissing: string[];
  // A phrase caught by Layer 2 (resume has the skill under a different
  // alias) but missing from Layer 1's exact scan — the concrete "a plain
  // ATS might still miss this" list the builder's UI calls out.
  aliasOnlyMatches: string[];
}

const LIST_INTRO_RE = /(?:experience with|proficiency in|knowledge of|familiarity with|skills?\s*:?)\s*([^.;\n]+)/gi;
const ACRONYM_RE = /\b[A-Z]{2,6}\b/g;
const CAPITALIZED_TERM_RE = /\b[A-Z][a-zA-Z0-9+#.]*(?:\s[A-Z][a-zA-Z0-9+#.]*){0,2}\b/g;

const STOPWORD_ACRONYMS = new Set(["THE", "AND", "FOR", "WITH", "YOU", "OUR", "ARE", "ETC"]);

function extractExactPhrases(jd: string): string[] {
  const phrases = new Set<string>();

  for (const m of jd.matchAll(LIST_INTRO_RE)) {
    const list = m[1];
    for (const part of list.split(/[,/]| and /i)) {
      const cleaned = part.trim().replace(/[.;]$/, "");
      if (cleaned.length >= 2 && cleaned.length <= 40) phrases.add(cleaned);
    }
  }

  for (const m of jd.matchAll(ACRONYM_RE)) {
    if (!STOPWORD_ACRONYMS.has(m[0])) phrases.add(m[0]);
  }

  for (const m of jd.matchAll(CAPITALIZED_TERM_RE)) {
    const term = m[0].trim();
    if (term.split(/\s+/).length >= 1 && term.length >= 3 && !STOPWORD_ACRONYMS.has(term.toUpperCase())) {
      phrases.add(term);
    }
  }

  return [...phrases];
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsPhrase(text: string, phrase: string): boolean {
  const re = new RegExp(`\\b${escapeRegExp(phrase.toLowerCase())}\\b`);
  return re.test(text.toLowerCase());
}

export function checkJdMatch(jd: string, resumeText: string): JdMatchReport {
  const exactPhrases = extractExactPhrases(jd);
  const exact: ExactKeywordResult[] = exactPhrases.map((phrase) => ({
    phrase,
    present: containsPhrase(resumeText, phrase),
  }));

  const detected = detectSkills(jd);
  const aliasSkills: AliasSkillResult[] = detected.map(({ skill }) => ({
    skillId: skill.id,
    label: skill.label,
    present: skill.aliases.some((alias) => containsPhrase(resumeText, alias)) || containsPhrase(resumeText, skill.label),
  }));

  const exactMissing = exact.filter((r) => !r.present).map((r) => r.phrase);
  const aliasMissing = aliasSkills.filter((r) => !r.present).map((r) => r.label);

  const exactPresentLower = new Set(exact.filter((r) => r.present).map((r) => r.phrase.toLowerCase()));
  const aliasOnlyMatches = aliasSkills
    .filter((r) => r.present)
    .filter((r) => !exactPresentLower.has(r.label.toLowerCase()))
    .map((r) => r.label);

  return { exact, aliasSkills, exactMissing, aliasMissing, aliasOnlyMatches };
}
