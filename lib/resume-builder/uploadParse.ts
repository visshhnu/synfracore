// Upload-an-old-resume support for the Standard Resume Builder (IP-7 Part
// F2). Browser-only text extraction — nothing is ever sent to a server.
// Both `mammoth` (.docx) and `pdfjs-dist` (.pdf) are imported dynamically,
// only from inside the click handler in ResumeBuilderClient.tsx that
// actually processes an upload, so neither library adds a single byte to
// the resume builder page's first-load JS — same lazy-import discipline as
// exportDocx.ts's `docx` import.
//
// pdfjs-dist's worker is served from this repo's own /public/pdf-worker
// (copied from node_modules/pdfjs-dist/build/pdf.worker.min.mjs, committed
// as a static asset — see "Resume Builder" in CLAUDE.md), never a CDN
// URL, so this feature keeps working fully offline and never depends on
// an external host being reachable. scripts/check-resume-offline.mjs
// enforces this: any pdfjs worker reference outside that local path fails
// the check.

export type UploadParseResult =
  | { kind: "text"; text: string }
  | { kind: "scanned"; message: string }
  | { kind: "error"; message: string };

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const PDF_WORKER_SRC = "/pdf-worker/pdf.worker.min.mjs";

export interface ParseUploadOptions {
  // Overrides pdfjs's worker URL — used only by scripts/test-resume-parse.mjs,
  // which runs under Node against a real on-disk worker file path (Node has
  // no origin to resolve the browser-relative "/pdf-worker/..." URL against).
  // The real app never passes this, so production always uses
  // PDF_WORKER_SRC, the committed /public/pdf-worker copy.
  pdfWorkerSrc?: string;
}

export async function parseUploadedResume(file: File, options: ParseUploadOptions = {}): Promise<UploadParseResult> {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { kind: "error", message: "That file is over 5 MB — please upload a smaller file." };
  }

  const name = file.name.toLowerCase();
  if (name.endsWith(".doc")) {
    // A plain ".doc" (legacy binary Word format) isn't something a
    // browser-only parser can reliably read — mammoth only understands
    // the .docx (OOXML/zip) format.
    return { kind: "error", message: "Please save as .docx first." };
  }
  if (name.endsWith(".docx")) return extractDocxText(file);
  if (name.endsWith(".pdf")) return extractPdfText(file, options.pdfWorkerSrc ?? PDF_WORKER_SRC);
  return { kind: "error", message: "Unsupported file type — please upload a .docx or .pdf file." };
}

async function extractDocxText(file: File): Promise<UploadParseResult> {
  // convertToHtml, not extractRawText — mammoth's raw-text mode flattens
  // every paragraph (including table cells) into a sequence of lines with
  // no indication of which cells belonged to the same table row, which is
  // exactly what fed parsePaste.ts's duplicate-title/duplicate-bullet bug
  // for table-based resumes (see docxHtml.ts's file header for the full
  // explanation). The HTML output keeps real <table><tr><td> structure,
  // which docxHtml.ts's htmlToLines() walks row-by-row.
  const mammoth = await import("mammoth");
  const { htmlToLines } = await import("./docxHtml");
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.convertToHtml({ arrayBuffer });
  const text = htmlToLines(result.value).join("\n").trim();
  if (!text) return { kind: "error", message: "Couldn't find any text in this .docx file." };
  return { kind: "text", text };
}

interface PositionedItem {
  x: number;
  y: number;
  str: string;
}

// Groups text items into lines by y-position with a small tolerance,
// rather than an exact match — a PDF's text items on the same visual line
// rarely share the exact same baseline float value (kerning, mixed font
// sizes, subscripts), so an exact-y grouping would split one real line
// into several. Lines are sorted top-to-bottom (descending y, PDF's
// coordinate origin is bottom-left) and items within a line left-to-right
// (ascending x).
function groupItemsIntoLines(items: PositionedItem[], yTolerance = 2): string[] {
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const lines: PositionedItem[][] = [];
  for (const item of sorted) {
    const currentLine = lines[lines.length - 1];
    if (currentLine && Math.abs(currentLine[0].y - item.y) <= yTolerance) {
      currentLine.push(item);
    } else {
      lines.push([item]);
    }
  }
  return lines
    .map((line) =>
      line
        .sort((a, b) => a.x - b.x)
        .map((i) => i.str)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim()
    )
    .filter(Boolean);
}

async function extractPdfText(file: File, workerSrc: string): Promise<UploadParseResult> {
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

  const arrayBuffer = await file.arrayBuffer();
  // isEvalSupported: false — pdfjs can otherwise use `new Function()` as a
  // faster path for certain embedded PDF content (some font/colorspace
  // handling); disabling it keeps this feature's CSP/eval posture clean
  // and avoids executing any code embedded in an uploaded file.
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer, isEvalSupported: false }).promise;

  const pageLines: string[] = [];
  let sawAnyTextItem = false;

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const items: PositionedItem[] = [];
    for (const raw of content.items) {
      // `str` only exists on real text items, not the marked-content
      // markers TextContent can also include.
      if (typeof (raw as { str?: unknown }).str === "string") {
        const item = raw as { str: string; transform: number[] };
        if (item.str.trim().length > 0) sawAnyTextItem = true;
        items.push({ x: item.transform[4], y: item.transform[5], str: item.str });
      }
    }
    pageLines.push(...groupItemsIntoLines(items));
  }

  if (!sawAnyTextItem) {
    return { kind: "scanned", message: "This looks like a scanned PDF. Please paste the text instead." };
  }

  const text = pageLines.join("\n").trim();
  if (!text) {
    return { kind: "scanned", message: "This looks like a scanned PDF. Please paste the text instead." };
  }
  return { kind: "text", text };
}
