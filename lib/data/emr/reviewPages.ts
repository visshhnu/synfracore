// EMR v3 — the fixed lines of the two agency drafts (OASIS-E2 excerpt and
// CMS-485-style Plan of Care), so each case's review file holds only the
// lines that matter for its review. Fictional data only.
import { DEMO_AGENCY } from "./packetPages";

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export type OasisHead = {
  kind: "START OF CARE" | "RESUMPTION OF CARE";
  patient: string;
  mrn: string;
  date: string;
  clinician: string;
  /** Start of care of the episode (shown on a resumption-of-care excerpt). */
  soc?: string;
};

export function oasisHead(o: OasisHead, part: 1 | 2): string[] {
  if (part === 2) {
    return [
      `OASIS-E2 ${o.kind} ASSESSMENT — EXCERPT, CONTINUED (fictional, training demo).`,
      `Patient: ${o.patient}. MRN ${o.mrn}.`,
    ];
  }
  const dates = o.kind === "START OF CARE" ? `Start of care: ${o.date}.` : `Start of care: ${o.soc}. Resumption of care: ${o.date}.`;
  return [
    `OASIS-E2 ${o.kind} ASSESSMENT — EXCERPT (fictional, training demo). Agency draft for coding review.`,
    `Patient: ${o.patient}. MRN ${o.mrn}. ${dates}`,
    `M0090 Date assessment completed: ${o.date}. Assessing clinician: ${o.clinician}.`,
  ];
}

export type PocHead = {
  mbi: string;
  /** Start of care of the episode. The certification period runs 60 days from it. */
  soc: string;
  mrn: string;
  /** "Last, First, street, city", as on the face sheet. */
  patient: string;
  dob: string;
  sex: "M" | "F";
};

export function pocHead(p: PocHead): string[] {
  return [
    "HOME HEALTH CERTIFICATION AND PLAN OF CARE — CMS-485 STYLE DRAFT (fictional, training demo). Not a CMS form.",
    `1. Patient HI claim no.: ${p.mbi} | 2. Start of care: ${p.soc} | 3. Certification period: ${p.soc} to ${addDays(p.soc, 59)}`,
    `4. Medical record no.: ${p.mrn} | 5. Provider: ${DEMO_AGENCY}`,
    `6. Patient: ${p.patient} | 7. DOB: ${p.dob} | 8. Sex: ${p.sex}`,
  ];
}

export function pocFoot(o: { nurse: string; date: string; physician: string; roc?: boolean }): string[] {
  return [
    `23. Nurse's signature and date of verbal ${o.roc ? "ROC" : "SOC"} orders: ${o.nurse}, ${o.date}.`,
    `24. Physician: ${o.physician}. 25. Date HHA received signed plan: pending.`,
  ];
}
