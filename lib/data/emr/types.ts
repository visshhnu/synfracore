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
};
