// Presentation-layer skills grouping for the two v2 templates (resume
// builder round 3). This is deliberately separate from parsePaste.ts's
// own skills parsing — the parser has a known, deferred bug (backlog:
// "don't split 'Label — items' skill lines on commas") where a
// dash-labelled line with comma-separated items gets exploded into bare
// tokens, losing the category. Rather than fix that parser bug now, the
// template/export layer re-groups whatever `ResumeData.skills` already
// contains for display, recognizing two label shapes:
//   - "Label — a · b · c" (middle-dot separated items — chosen
//     specifically because the parser's bug only fires on COMMA-separated
//     items after a dash; a middle dot never trips it, so this shape
//     survives the parser intact as one array entry)
//   - "Label: a, b, c" (the existing comma-labelled shape parsePaste.ts
//     already keeps intact)
// Anything else (a bare, standalone competency with no label) is
// collected into a synthesized "Core Skills" category rather than shown
// as an orphan line. Items are de-duplicated case-insensitively, both
// within a category and across categories carrying the same label.

export interface SkillGroup {
  category: string;
  items: string[];
}

const CORE_SKILLS_LABEL = "Core Skills";
const DASH_LABEL_RE = /^(.+?)\s*[-–—]\s*(.+)$/;
const COLON_LABEL_RE = /^([^:]{1,40}):\s*(.+)$/;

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

  const labelDisplay = new Map<string, string>();

  for (const raw of skills) {
    const line = raw.trim();
    if (!line) continue;

    const dashMatch = line.match(DASH_LABEL_RE);
    if (dashMatch && dashMatch[2].includes("·")) {
      addTo(dashMatch[1].trim(), dashMatch[2].split("·").map((s) => s.trim()).filter(Boolean));
      continue;
    }

    const colonMatch = line.match(COLON_LABEL_RE);
    if (colonMatch) {
      addTo(colonMatch[1].trim(), colonMatch[2].split(",").map((s) => s.trim()).filter(Boolean));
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
