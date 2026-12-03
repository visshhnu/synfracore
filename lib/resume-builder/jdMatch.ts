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
//
// Layer 3 ("general keyword fallback", task spec Part F step 4(b)) is for
// everything Layer 1's phrase patterns and Layer 2's skills dictionary
// weren't built to catch — a JD for a non-technical role (sales, teaching,
// accounting, nursing, a telecom field role) has almost nothing that looks
// like a tech acronym or a known skill alias, but still has real,
// role-specific phrases ("lesson planning," "inventory management,"
// "patient care") worth flagging as missing. It's a RAKE-style candidate-
// phrase extraction, not a real NLP model: split the JD into segments at
// punctuation, break each segment into runs at stopword/generic-word
// boundaries, and count every unigram/bigram/trigram inside those runs —
// so "lesson planning, grading assignments" yields "lesson planning" and
// "grading assignments" as candidates, never a cross-boundary "planning
// grading." Lines under a Requirements/Skills/Qualifications heading get
// a frequency boost, since that's where a JD's real must-haves cluster.

import { detectSkills } from "@/lib/interview/jdMatch";
import { ENGLISH_STOPWORDS, GENERIC_JD_WORDS } from "./stopwords";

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
  // Layer 3 — up to 20 general-vocabulary terms missing from the resume,
  // ranked by weighted JD frequency, excluding anything already surfaced
  // by Layer 1 or Layer 2. Shown in the UI as "Other important words in
  // this job description" — deliberately no scores, just a ranked list.
  generalMissing: string[];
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

const BOOST_HEADING_RE = /^(requirements?|skills?|qualifications?)\s*:?\s*$/i;
// Any other short, heading-shaped line ("Responsibilities", "About Us",
// "Benefits") ends the boost — a real JD almost always moves from a
// Requirements-type section into something else before it ends.
const OTHER_HEADING_RE = /^[A-Z][A-Za-z\s/&-]{1,35}:?\s*$/;
const BOOST_WEIGHT = 3;
const MAX_GENERAL_RESULTS = 20;
const NGRAM_SIZES = [1, 2, 3];

// Light, deliberately naive plural stemming (s/es/ies) — not a real
// stemmer, just enough to group "requirement"/"requirements" and
// "lesson"/"lessons" under one counted key without conflating unrelated
// short words ("as," "is," "gas") that happen to end in "s".
function stem(word: string): string {
  if (word.length > 4 && word.endsWith("ies")) return word.slice(0, -3) + "y";
  if (word.length > 4 && word.endsWith("es")) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

function tokenizeWord(raw: string): string | null {
  const w = raw.toLowerCase().replace(/[^a-z0-9-]/g, "");
  return w.length > 0 ? w : null;
}

function isContentWord(token: string): boolean {
  return !ENGLISH_STOPWORDS.has(token) && !GENERIC_JD_WORDS.has(token) && token.length > 1;
}

interface Candidate {
  display: string;
  count: number;
}

function extractGeneralCandidates(jd: string): Candidate[] {
  const lines = jd.replace(/\r\n/g, "\n").split("\n");
  const counts = new Map<string, Candidate>();
  let boosted = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    // A bulleted line is always content, never a heading, no matter how
    // short or title-case it looks ("- Patient care experience" must not
    // be mistaken for a new section header and silently cancel the boost).
    const isBulleted = /^[-*•●▪➤>]\s*/.test(line);

    if (!isBulleted && BOOST_HEADING_RE.test(line)) {
      boosted = true;
      continue;
    }
    if (!isBulleted && OTHER_HEADING_RE.test(line) && line.split(/\s+/).length <= 5) {
      boosted = false;
      continue;
    }

    const weight = boosted ? BOOST_WEIGHT : 1;

    // Split into segments at punctuation first, so a comma/semicolon-
    // separated list never lets an n-gram straddle two unrelated phrases.
    const segments = line.split(/[,;.()/|•\-–—]+| and | or /i);
    for (const segment of segments) {
      const rawWords = segment.trim().split(/\s+/).filter(Boolean);
      // Break each segment into runs at stopword/generic-word boundaries
      // (the actual RAKE-style step) — a run is a maximal span of
      // consecutive content words.
      let run: [string, string][] = [];
      const flushRun = () => {
        for (const n of NGRAM_SIZES) {
          for (let i = 0; i + n <= run.length; i++) {
            const slice = run.slice(i, i + n);
            const key = slice.map(([stemmed]) => stemmed).join(" ");
            const display = slice.map(([, original]) => original).join(" ");
            const existing = counts.get(key);
            if (existing) existing.count += weight;
            else counts.set(key, { display, count: weight });
          }
        }
        run = [];
      };
      for (const raw of rawWords) {
        const token = tokenizeWord(raw);
        if (token && isContentWord(token)) {
          run.push([stem(token), token]);
        } else {
          flushRun();
        }
      }
      flushRun();
    }
  }

  return [...counts.values()].sort((a, b) => b.count - a.count || b.display.length - a.display.length);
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

  // Everything Layer 1 or Layer 2 already names, lowercased, so Layer 3
  // never repeats a phrase (or one of a matched skill's aliases) the
  // candidate has already been told about.
  const covered = new Set<string>();
  for (const p of exactPhrases) covered.add(p.toLowerCase());
  for (const { skill } of detected) {
    covered.add(skill.label.toLowerCase());
    for (const alias of skill.aliases) covered.add(alias.toLowerCase());
  }

  const generalMissing: string[] = [];
  for (const candidate of extractGeneralCandidates(jd)) {
    if (generalMissing.length >= MAX_GENERAL_RESULTS) break;
    const lower = candidate.display.toLowerCase();
    if (covered.has(lower)) continue;
    if (containsPhrase(resumeText, candidate.display)) continue;
    generalMissing.push(candidate.display);
  }

  return { exact, aliasSkills, exactMissing, aliasMissing, aliasOnlyMatches, generalMissing };
}
