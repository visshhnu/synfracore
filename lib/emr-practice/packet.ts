// EMR v2.1 — builds one ordered referral packet for a case: the seven
// original documents plus the extra pages in `emrCase.packet`.
// Used by the packet viewer and by scripts/validate-emr-cases.mjs, so the
// page titles a medication-review entry cites are the same in both.
import type { EmrCase, ExistingDocKey, PacketDocType, ReviewDocType } from "@/lib/data/emr/types";

export const ORIGINAL_DOCS: { key: ExistingDocKey; title: string; origin: "fax" | "agency" }[] = [
  { key: "referral", title: "Referral / Intake", origin: "fax" },
  { key: "faceToFace", title: "Face-to-Face Encounter", origin: "fax" },
  { key: "dischargeSummary", title: "Hospital Discharge Summary", origin: "fax" },
  { key: "historyAndPhysical", title: "History & Physical", origin: "agency" },
  { key: "medicationList", title: "Medication Profile", origin: "agency" },
  { key: "planOfCareOrders", title: "Physician Orders", origin: "agency" },
  { key: "socVisitNote", title: "SOC Visit Note", origin: "agency" },
];

export type BuiltPage = {
  /** Stable id, e.g. "doc:referral" or "extra:2". */
  id: string;
  pageNumber: number;
  pageTitle: string;
  docType: PacketDocType | ReviewDocType | "original";
  /** Set for original documents and for duplicates of them. */
  docKey?: ExistingDocKey;
  date?: string;
  lines: string[];
  origin: "fax" | "agency";
  /** True for the seven original documents only. */
  isOriginal: boolean;
  /** EMR v3: an OASIS excerpt or Plan of Care draft (emrCase.review.docs). */
  isReview?: boolean;
};

function originalLines(emrCase: EmrCase, key: ExistingDocKey): string[] | null {
  if (key === "medicationList") return emrCase.documents.medicationList;
  const text = emrCase.documents[key];
  return text ? text.split("\n") : null;
}

/** EMR v3: the review documents (OASIS excerpt, Plan of Care draft) show
 * diagnosis codes, so the viewer passes includeReview only after the first
 * Submit to QA. They always go last, so every other page keeps its number. */
export function buildPacket(emrCase: EmrCase, opts: { includeReview?: boolean } = {}): BuiltPage[] {
  const pages: Omit<BuiltPage, "pageNumber">[] = [];
  const extras = emrCase.packet ?? [];

  const pushExtras = (anchor: "start" | ExistingDocKey) => {
    extras.forEach((p, i) => {
      if (p.insertAfter !== anchor) return;
      const lines = p.docType === "duplicate" && p.duplicateOf
        ? originalLines(emrCase, p.duplicateOf) ?? []
        : p.lines;
      pages.push({
        id: `extra:${i}`,
        pageTitle: p.pageTitle,
        docType: p.docType,
        docKey: p.duplicateOf,
        date: p.date,
        lines,
        origin: p.origin ?? (p.docType === "scheduling" ? "agency" : "fax"),
        isOriginal: false,
      });
    });
  };

  pushExtras("start");
  for (const doc of ORIGINAL_DOCS) {
    const lines = originalLines(emrCase, doc.key);
    if (lines) {
      pages.push({
        id: `doc:${doc.key}`,
        pageTitle: doc.title,
        docType: "original",
        docKey: doc.key,
        lines,
        origin: doc.origin,
        isOriginal: true,
      });
    }
    pushExtras(doc.key);
  }

  if (opts.includeReview) {
    (emrCase.review?.docs ?? []).forEach((d, i) => {
      pages.push({
        id: `review:${i}`,
        pageTitle: d.pageTitle,
        docType: d.docType,
        date: d.date,
        lines: d.lines,
        origin: "agency",
        isOriginal: false,
        isReview: true,
      });
    });
  }

  return pages.map((p, i) => ({ ...p, pageNumber: i + 1 }));
}

/** The date printed on the "Received via fax" stamp: the fax cover's date. */
export function faxReceivedDate(emrCase: EmrCase): string | undefined {
  return (emrCase.packet ?? []).find((p) => p.docType === "fax-cover")?.date;
}

export type PacketHit = { pageIndex: number; lineIndex: number; start: number; length: number };

/** Plain, case-insensitive text search across every page of a packet. */
export function searchPacket(pages: BuiltPage[], query: string): PacketHit[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const hits: PacketHit[] = [];
  pages.forEach((page, pageIndex) => {
    page.lines.forEach((line, lineIndex) => {
      const lower = line.toLowerCase();
      let from = 0;
      for (;;) {
        const at = lower.indexOf(q, from);
        if (at === -1) break;
        hits.push({ pageIndex, lineIndex, start: at, length: q.length });
        from = at + q.length;
      }
    });
  });
  return hits;
}
