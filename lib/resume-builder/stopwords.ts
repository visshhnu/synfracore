// In-repo stopword + generic-JD-word lists for jdMatch.ts's Layer 3
// ("general keyword fallback"). Kept as plain data, not a third-party
// package, so the resume builder stays free of any extra runtime
// dependency for this — consistent with its "no network calls" posture.

export const ENGLISH_STOPWORDS = new Set([
  "a", "an", "the", "and", "or", "but", "if", "then", "else", "of", "to", "in", "on",
  "at", "by", "for", "with", "without", "from", "as", "is", "are", "was", "were", "be",
  "been", "being", "have", "has", "had", "do", "does", "did", "will", "would", "should",
  "could", "can", "may", "might", "must", "this", "that", "these", "those", "it", "its",
  "they", "them", "their", "theirs", "we", "our", "ours", "you", "your", "yours", "he",
  "she", "his", "her", "hers", "i", "me", "my", "mine", "not", "no", "yes", "so", "than",
  "too", "very", "just", "also", "any", "all", "some", "each", "every", "both", "either",
  "neither", "other", "another", "such", "same", "more", "most", "less", "least", "many",
  "much", "few", "several", "about", "above", "across", "after", "against", "along",
  "among", "around", "before", "behind", "below", "beneath", "beside", "between",
  "beyond", "during", "except", "inside", "into", "near", "off", "onto", "out", "outside",
  "over", "through", "throughout", "under", "until", "up", "upon", "within", "there",
  "here", "when", "where", "why", "how", "what", "who", "whom", "which", "while",
  "because", "since", "once", "etc", "e.g", "i.e", "per", "via", "us",
]);

// Generic words that show up constantly in job postings but carry no
// signal about what the role actually needs — kept separate from the
// general stopword list because these are JD-domain-specific, not
// grammar words, and new ones can be added here without touching the
// general English list above.
export const GENERIC_JD_WORDS = new Set([
  "candidate", "candidates", "responsibilities", "requirements", "requirement",
  "experience", "role", "roles", "team", "teams", "ability", "abilities", "strong",
  "excellent", "good", "great", "looking", "seeking", "join", "work", "working",
  "company", "position", "job", "opportunity", "opportunities", "skills", "skill",
  "years", "year", "preferred", "required", "plus", "nice", "ideal", "ideally",
  "successful", "qualified", "qualifications", "qualification", "self", "day",
  "environment", "fast-paced", "fast", "paced", "growing", "dynamic", "passionate",
  "motivated", "detail-oriented", "detail", "oriented", "etc", "including",
  "include", "includes", "related", "various", "overall", "ensure", "ensuring",
  "support", "supporting", "provide", "providing", "maintain", "maintaining",
  "develop", "developing", "manage", "managing", "new", "existing", "across",
  "multiple", "level", "levels", "high", "well", "effective", "effectively",
]);
