// Minimal, dependency-free HTML-to-lines walker for the Standard Resume
// Builder's .docx upload path (IP-7 Part F2 bug fix). Pure string
// processing — no DOMParser (not available under Node, where
// scripts/test-resume-parse.mjs needs to exercise this), no network.
//
// Why this exists: mammoth's extractRawText() flattens a document purely
// by recursing through paragraphs with no notion of "these two paragraphs
// are cells in the same table row." A real-world table-based resume (a
// 2-column header row with the job title in one cell and the date range
// in the next) comes out as two SEPARATE raw-text lines with no
// indication they belonged together — which is what fed parsePaste.ts's
// "every non-bulleted line is a brand-new entry header" assumption and
// produced the duplicate-title ("Senior MIS Executive — Senior MIS
// Executive") and garbled-date ("Present — Present — Nov 2023") bugs.
// Walking mammoth's HTML output instead gives real `<table><tr><td>`
// structure to work with: each row's cells get joined onto ONE line
// (deliberately deduplicating two adjacent cells that hold the exact same
// text — "each cell once," per the task spec — as a defensive measure,
// even though the real duplication turned out to live downstream in
// parsePaste.ts, not in mammoth's own extraction), while a cell that
// itself contains a bullet list or multiple paragraphs still expands into
// its own separate lines so bullet granularity isn't lost.

interface HtmlNode {
  tag: string;
  children: (HtmlNode | string)[];
}

const VOID_TAGS = new Set(["br", "img", "hr", "col", "meta", "link"]);
const ROW_SEP = " — ";

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"');
}

// A small, forgiving tag/text tokenizer tuned to mammoth's own HTML output
// (plain semantic tags, no scripts/styles, no attribute-value quoting
// edge cases worth handling generically) rather than a general-purpose
// HTML parser.
function parseHtml(html: string): HtmlNode {
  const root: HtmlNode = { tag: "#root", children: [] };
  const stack: HtmlNode[] = [root];
  const tokenRe = /<(\/?)([a-zA-Z0-9]+)([^>]*)>|([^<]+)/g;
  let m: RegExpExecArray | null;
  while ((m = tokenRe.exec(html))) {
    const [, closing, rawTag, , text] = m;
    if (text !== undefined) {
      stack[stack.length - 1].children.push(decodeEntities(text));
      continue;
    }
    const tag = rawTag.toLowerCase();
    if (closing) {
      for (let i = stack.length - 1; i >= 1; i--) {
        if (stack[i].tag === tag) {
          stack.length = i;
          break;
        }
      }
    } else {
      const node: HtmlNode = { tag, children: [] };
      stack[stack.length - 1].children.push(node);
      if (!VOID_TAGS.has(tag)) stack.push(node);
    }
  }
  return root;
}

function nodeText(node: HtmlNode | string): string {
  if (typeof node === "string") return node;
  return node.children.map(nodeText).join("");
}

function cleanText(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

function childElements(node: HtmlNode, tags: string[]): HtmlNode[] {
  const out: HtmlNode[] = [];
  for (const child of node.children) {
    if (typeof child === "string") continue;
    if (tags.includes(child.tag)) out.push(child);
    else if (child.tag === "tbody" || child.tag === "thead" || child.tag === "tfoot") out.push(...childElements(child, tags));
  }
  return out;
}

// Each table cell is linearized on its own (recursing through
// `htmlNodeToLines`), so a cell that's just a simple paragraph produces
// one line (safe to join onto its row), while a cell containing a bullet
// list or several paragraphs produces several — those get flushed as
// their own lines rather than squashed into the row join, which is what
// keeps bullet granularity intact even for a bulleted list living inside
// a table cell.
function walkTable(table: HtmlNode, lines: string[]): void {
  for (const row of childElements(table, ["tr"])) {
    const cells = childElements(row, ["td", "th"]);
    const cellLineGroups = cells.map((cell) => htmlNodeToLines(cell)).filter((g) => g.length > 0);

    const simpleRowCells: string[] = [];
    for (const group of cellLineGroups) {
      if (group.length === 1) {
        // "each cell once" — skip a cell whose text exactly repeats the
        // immediately preceding cell's text in this row, rather than
        // joining the same string onto itself.
        if (simpleRowCells[simpleRowCells.length - 1] !== group[0]) {
          simpleRowCells.push(group[0]);
        }
      } else {
        if (simpleRowCells.length > 0) {
          lines.push(simpleRowCells.join(ROW_SEP));
          simpleRowCells.length = 0;
        }
        lines.push(...group);
      }
    }
    if (simpleRowCells.length > 0) lines.push(simpleRowCells.join(ROW_SEP));
  }
}

function htmlNodeToLines(root: HtmlNode): string[] {
  const lines: string[] = [];
  function walk(node: HtmlNode | string) {
    if (typeof node === "string") return;
    switch (node.tag) {
      case "table":
        walkTable(node, lines);
        break;
      case "ul":
      case "ol":
        for (const li of childElements(node, ["li"])) {
          const text = cleanText(nodeText(li));
          if (text) lines.push("- " + text);
        }
        break;
      case "p":
      case "h1": case "h2": case "h3": case "h4": case "h5": case "h6": {
        const text = cleanText(nodeText(node));
        if (text) lines.push(text);
        break;
      }
      default:
        for (const child of node.children) walk(child);
    }
  }
  for (const child of root.children) walk(child);
  return lines;
}

/** Converts mammoth's convertToHtml() output into plain text lines, one per paragraph/heading/list-item/table-row. */
export function htmlToLines(html: string): string[] {
  return htmlNodeToLines(parseHtml(html));
}
