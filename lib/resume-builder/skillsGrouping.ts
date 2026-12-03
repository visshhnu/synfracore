// Presentation-layer skills grouping for the two v2 templates (resume
// builder round 3/4). This is deliberately separate from parsePaste.ts's
// own skills parsing, though as of round 4 that parser no longer mis-
// splits a dash/colon-labelled line either (buildSkills() in
// parsePaste.ts) — this module re-groups whatever `ResumeData.skills`
// already contains for display (and still handles hand-typed skills
// that bypass parsePaste.ts entirely), recognizing two label shapes:
//   - "Label — a, b, c" (an em-dash, specifically — never a plain
//     hyphen "-" or en-dash "–", which are far too common inside an
//     ordinary token — "INDEX-MATCH", "end-to-end", "half-yearly" — to
//     ever treat as a separator)
//   - "Label: a, b, c"
// The label itself is 1-3 plain words (no hyphen), same restriction as
// parsePaste.ts's own label regexes, for the same reason: a hyphenated
// word is never mistaken for "the label ends here, the separator
// starts." Anything that matches neither shape (a bare, standalone
// competency with no label) is collected into a synthesized "Core
// Skills" category rather than shown as an orphan line.
//
// Inside a matched category, every separator a template might have used
// for its items (·, ,, ;) is normalized to ", " exactly once — items are
// split on any of the three, trimmed, de-duplicated case-insensitively
// (both within a category and across categories sharing the same
// label), and rejoined with ", " by formatSkillGroupLines.

export interface SkillGroup {
  category: string;
  items: string[];
}

const CORE_SKILLS_LABEL = "Core Skills";
const WORD_LABEL = "[\\w/&]+(?:\\s+[\\w/&]+){0,2}";
const DASH_LABEL_RE = new RegExp(`^(${WORD_LABEL})\\s+—\\s+(.+)$`);
const COLON_LABEL_RE = new RegExp(`^(${WORD_LABEL})\\s*:\\s*(.+)$`);
const ITEM_SEPARATOR_RE = /[·,;]/;

function splitItems(items: string): string[] {
  return items.split(ITEM_SEPARATOR_RE).map((s) => s.trim()).filter(Boolean);
}

function dedupeItems(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const key = item.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item.trim());
  }
  return out;
}

export function groupSkills(skills: string[]): SkillGroup[] {
  const order: string[] = [];
  const byLabel = new Map<string, string[]>();
  const labelDisplay = new Map<string, string>();

  function addTo(label: string, items: string[]) {
    const key = label.toLowerCase();
    if (!byLabel.has(key)) {
      byLabel.set(key, []);
      order.push(key);
    }
    byLabel.get(key)!.push(...items);
    // Preserve the first-seen casing for the label actually shown.
    if (!labelDisplay.has(key)) labelDisplay.set(key, label);
  }

  for (const raw of skills) {
    const line = raw.trim();
    if (!line) continue;

    const dashMatch = line.match(DASH_LABEL_RE);
    if (dashMatch) {
      addTo(dashMatch[1].trim(), splitItems(dashMatch[2]));
      continue;
    }

    const colonMatch = line.match(COLON_LABEL_RE);
    if (colonMatch) {
      addTo(colonMatch[1].trim(), splitItems(colonMatch[2]));
      continue;
    }

    addTo(CORE_SKILLS_LABEL, [line]);
  }

  return order.map((key) => ({
    category: labelDisplay.get(key) ?? key,
    items: dedupeItems(byLabel.get(key) ?? []),
  }));
}

/** Formats grouped skills as "Category: item, item, item" lines, one per category. */
export function formatSkillGroupLines(groups: SkillGroup[]): string[] {
  return groups.map((g) => `${g.category}: ${g.items.join(", ")}`);
}
