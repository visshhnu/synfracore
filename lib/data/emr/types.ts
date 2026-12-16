// Phase-D2: case data for the Practice EMR (/emr-practice). Every `code`
// field must be a real, billable FY2027 ICD-10-CM code (checked against
// data/icd10cm/fy2027-billable-codes.tsv by scripts/validate-emr-cases.mjs)
// — this is fictional-patient practice content, but the codes and the
// guideline citations behind them are not fictional.
export type AnswerCode = {
  code: string;
  why: string;
  guideline: string;
};

export type SecondaryAnswerCode = AnswerCode & {
  required: boolean;
};

export type CommonMistake = {
  wrongCode: string;
  whyWrong: string;
};

// ── EMR v2.1: referral packet ────────────────────────────────────────────
// The seven original documents (EmrCase["documents"]) stay exactly as they
// were. `packet` holds the EXTRA pages a real referral packet has around
// them — fax cover, face sheet, vitals flowsheet, a progress note, the
// visit schedule, a duplicate, a blank or unreadable page.
// lib/emr-practice/packet.ts merges both into one ordered list of pages.
//
// Hard rule (scripts/validate-emr-cases.mjs): an extra page may not contain
// an ICD-10-CM code, and may not name any diagnosis that is not already in
// the case's `documentedDiagnoses`. Extra pages add paperwork, not
// medical claims.
export type ExistingDocKey =
  | "referral" | "faceToFace" | "dischargeSummary" | "historyAndPhysical"
  | "medicationList" | "planOfCareOrders" | "socVisitNote";

export type PacketDocType =
  | "fax-cover" | "face-sheet" | "vitals-flowsheet" | "progress-note"
  | "scheduling" | "duplicate" | "blank" | "unreadable";

export type PacketPage = {
  pageTitle: string;
  docType: PacketDocType;
  /** YYYY-MM-DD, the date on the page itself, if it has one. */
  date?: string;
  /** The page's text, one printed line per entry. For a "duplicate" page
   * leave this empty and set `duplicateOf`: the text is copied from that
   * original document when the packet is built, so the two can never drift. */
  lines: string[];
  /** Where this page sits in the packet: straight after this original
   * document, or at the very front ("start"). Pages that share an anchor
   * keep the order they have in the array. */
  insertAfter: "start" | ExistingDocKey;
  /** Only for docType "duplicate". */
  duplicateOf?: ExistingDocKey;
  /** "fax" = arrived in the faxed referral; "agency" = written by the home
   * health agency after the referral. Defaults by docType (scheduling is an
   * agency record, everything else is faxed). */
  origin?: "fax" | "agency";
};

// ── EMR v2.1: medication review ──────────────────────────────────────────
// For each medicine the learner decides: is there a documented diagnosis it
// fits, or not? A coder can never code a diagnosis from a medicine alone.
//
// Every entry is checked by scripts/validate-emr-cases.mjs:
//   - "supported": `supports` is one of documentedDiagnoses, and
//     `evidence` is an exact quote that really appears on the `sourceDoc`
//     page. The citation is machine-checked, not trusted.
//   - "no-documented-dx": `absentTerms` lists the words that WOULD show the
//     matching diagnosis (e.g. "cholesterol", "lipid" for a statin). None of
//     them may appear on any page of the packet — the absence is
//     machine-checked too.
export const NO_DOCUMENTED_DX = "no-documented-dx" as const;

export type MedicationReviewEntry = {
  /** Exactly as written in documents.medicationList. */
  med: string;
  answer: "supported" | typeof NO_DOCUMENTED_DX;
  /** Required when answer is "supported": one of documentedDiagnoses. */
  supports?: string;
  /** Other answers that also earn the mark, where the chart honestly allows
   * more than one reading: other documentedDiagnoses, or "no-documented-dx". */
  alsoAccept?: string[];
  /** 30 words or fewer. Names the document it relies on. */
  reason: string;
  /** Title of a page in this case's packet. */
  sourceDoc: string;
  /** Required when answer is "supported": exact text from sourceDoc. */
  evidence?: string;
  /** Required when answer is "no-documented-dx". On a "supported" entry it
   * is optional and proves a "don't add X" teaching point (X is nowhere in
   * the packet). */
  absentTerms?: string[];
  /** True only where a physician query could change the codes (e.g. a
   * possible osteoporosis that would move a fracture to M80). The feedback
   * then says to send one. Every other entry must not mention a query. */
  queryWorthy?: boolean;
};

// ── EMR v3: OASIS review, Plan of Care review, SDOH ─────────────────────
// Three steps after coding and medications. The coder never changes an
// OASIS answer: a wrong clinician answer is flagged to the assessing
// clinician with evidence; a wrong code the coder fixes.
//
// The two review documents (an OASIS-E2 excerpt and a CMS-485-style Plan of
// Care) are agency drafts. They show diagnosis codes, so the packet viewer
// adds them only after the first Submit to QA (lib/emr-practice/packet.ts).
//
// Every rule below is machine-checked by scripts/validate-emr-cases.mjs.
export type ReviewAction = "no action" | "flag to clinician" | "fix code";

/** An exact quote that must appear on the named packet page. The "Show me"
 * link opens that page and highlights the line. */
export type ReviewEvidence = { page: string; quote: string };

export type ReviewItem = {
  /** OASIS item id ("M1028", "GG0130E") or, for the POC, the locator
   * ("11", "18A"). */
  itemId: string;
  label: string;
  /** What the fictional clinician (or the draft) shows. */
  shownAnswer: string;
  status: "consistent" | "inconsistent";
  /** "no action" exactly when status is "consistent". */
  correctAction: ReviewAction;
  /** 2-3 plain sentences that name the packet page and line. */
  whyPlain: string;
  /** OASIS-E2 item, ICD-10-CM guideline or 42 CFR 484.60. */
  source: string;
  /** At least one quote; the first is the main "Show me" target. */
  evidence: ReviewEvidence[];
  /** What a senior coder does next. For a flag: a sample, non-leading
   * note to the clinician. */
  nextStep: string;
  /** Structured key, for the validator's item rules: M1021/M1023 codes,
   * M1028/M1033/K0520/O0110 response letters or numbers, M1311 rows with a
   * count above 0. Optional elsewhere. */
  keyResponses?: string[];
};

export type OasisItem = ReviewItem;
export type PocLocator = ReviewItem;

export type SdohAnswer = {
  code: string;
  /** "B1300" | "D0700" | "M1100" | "A1255" */
  fromItem: string;
  /** Exactly as printed on the OASIS excerpt page. */
  response: string;
  why: string;
  /** Must cite guideline I.B.14, I.C.21.c.17, the code's FY 2027 ICD-10-CM
   * Index entry and the OASIS-E2 manual page (lib/emr-practice/sdohRules.ts). */
  source: string;
  /** The documented problem/risk line that supports the code — a clinician
   * comment or chart line, never the OASIS answer row itself. The answer is
   * a screen; the code follows the documentation (I.C.21.c.17). */
  evidence: ReviewEvidence;
};

export type SdohNotCoded = {
  fromItem: string;
  response: string;
  /** The code a learner might wrongly add from this item. */
  wouldBeCode: string;
  /** When the answer screens positive but the record does not document the
   * problem, the reason gives that rule: I.C.21.c.17, or for D0700
   * loneliness, R45.89 + provider documentation + flag to the clinician. */
  reason: string;
};

export type ReviewDocType = "oasis-excerpt" | "poc-485";

export type ReviewDoc = {
  pageTitle: string;
  docType: ReviewDocType;
  date: string;
  /** One printed line per entry. A line starting "## " is a section
   * heading; a line with " | " is a table row. */
  lines: string[];
};

export type CaseReview = {
  docs: ReviewDoc[];
  oasisReview: OasisItem[];
  pocReview: PocLocator[];
  sdohAnswer: SdohAnswer[];
  sdohNotCoded: SdohNotCoded[];
  /** Exactly 3, shown on the Summary card. */
  learningPoints: string[];
  /** Stays "pending" until a working senior coder signs off (tracker D1). */
  reviewedBy: "pending";
};

export type EmrCase = {
  id: string;
  title: string;
  difficulty: "starter" | "core" | "tricky";
  patient: {
    name: string;
    age: number;
    sex: "M" | "F";
    mrn: string;
    payer: string;
    socDate: string;
    /** EMR v2.1 fix round: resumption-of-care date, for episodeType "ROC".
     * Must equal the ROC visit note's date; the work queue's due date
     * counts from it. */
    rocDate?: string;
    attendingPhysician: string;
  };
  episodeType: "SOC" | "ROC" | "Recert";
  documents: {
    referral: string;
    faceToFace: string;
    dischargeSummary: string;
    historyAndPhysical?: string;
    medicationList: string[];
    planOfCareOrders: string;
    socVisitNote: string;
  };
  answer: {
    primary: AnswerCode;
    secondary: SecondaryAnswerCode[];
    acceptAlso?: Record<string, string[]>;
    queryNeeded?: { reason: string; knownCodes?: string; compliantExample?: string };
  };
  commonMistakes: CommonMistake[];
  reviewedBy: null;
  /** Every diagnosis this chart's original documents already state — the
   * only diagnoses an extra packet page may mention, and the choices offered
   * in the medication review. A documented diagnosis is not always a coded
   * one (see case-10's GERD). */
  documentedDiagnoses: string[];
  /** Extra packet pages (see PacketPage). */
  packet: PacketPage[];
  /** One entry per medicine in documents.medicationList, same order. */
  medicationReview: MedicationReviewEntry[];
  /** EMR v3. Optional while the cases are written one at a time;
   * validate:emr-cases reports how many cases have it. */
  review?: CaseReview;
};

// Abbreviations used across case documents — every one gets a tooltip in
// the UI rather than being left for the learner to guess.
export const ABBREVIATION_GLOSSARY: Record<string, string> = {
  "h/o": "history of",
  "s/p": "status post (after)",
  "c/o": "complains of",
  "SOB": "shortness of breath",
  "BLE": "bilateral lower extremities",
  "BUE": "bilateral upper extremities",
  "WNL": "within normal limits",
  "DOE": "dyspnea on exertion",
  "SOC": "Start of Care",
  "ROC": "Resumption of Care",
  "PMH": "past medical history",
  "VSS": "vital signs stable",
  "ADLs": "activities of daily living",
  "amb": "ambulates / ambulatory",
  "WC": "wheelchair",
  "FWW": "front-wheeled walker",
  "O2": "oxygen",
  "L/min": "liters per minute",
  "BID": "twice a day",
  "TID": "three times a day",
  "QD": "once a day",
  "PRN": "as needed",
  "NKDA": "no known drug allergies",
  "CTA": "clear to auscultation",
  "RRR": "regular rate and rhythm",
  "WBAT": "weight-bear as tolerated",
  "F/U": "follow-up",
  "d/c'd": "discontinued",
  // EMR v2.1 — used on the extra packet pages.
  "c/w": "consistent with",
  "EF": "ejection fraction",
  "SN": "skilled nursing",
  "PT": "physical therapy",
  "OT": "occupational therapy",
  "ST": "speech therapy",
  "RA": "room air",
  "DOB": "date of birth",
  "RN": "registered nurse",
};
