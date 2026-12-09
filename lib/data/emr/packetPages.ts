// EMR v2.1 — small builders for the paperwork pages every referral packet
// has in the same shape (fax cover, face sheet, duplicate, blank, unreadable).
// The pages that differ per patient (vitals flowsheet, progress note, visit
// schedule) are written by hand in each case file.
//
// Everything here is fictional: the agency, the phone numbers (555-01xx is a
// reserved fictional range), the addresses and the member IDs.
import type { ExistingDocKey, PacketPage } from "./types";

export const DEMO_AGENCY = "Fictional Harbor Home Health";
export const DEMO_AGENCY_FAX = "(555) 010-0199";

/** How many pages arrive by fax in every case: fax cover, face sheet,
 * referral, face-to-face, discharge summary, vitals flowsheet, progress
 * note, the duplicate page and the blank/unreadable page. The validator
 * recounts this from the built packet, so a wrong number fails the check. */
export const FAXED_PAGE_COUNT = 9;

export function faxCover(o: {
  date: string;
  time: string;
  fromFacility: string;
  fromDept: string;
  fromFax: string;
  callback: string;
  patient: string;
  re: string;
  note: string;
}): PacketPage {
  return {
    pageTitle: "Fax Cover Sheet",
    docType: "fax-cover",
    date: o.date,
    insertAfter: "start",
    lines: [
      "FAX TRANSMISSION — COVER SHEET (fictional, training demo)",
      `To: ${DEMO_AGENCY} — Intake. Fax ${DEMO_AGENCY_FAX}.`,
      `From: ${o.fromFacility} — ${o.fromDept}. Fax ${o.fromFax}.`,
      `Date sent: ${o.date}. Time: ${o.time}.`,
      `Pages: ${FAXED_PAGE_COUNT} including this cover sheet.`,
      `Re: ${o.re} — ${o.patient}.`,
      `Sender's note: ${o.note} Please confirm receipt by phone, ${o.callback}.`,
      "Confidentiality notice: this fax is meant only for the person named above. If you got it by mistake, call the sender and destroy all pages.",
    ],
  };
}

export function faceSheet(o: {
  nameLastFirst: string;
  sex: "F" | "M";
  dob: string;
  age: number;
  mrn: string;
  address: string;
  phone: string;
  memberId: string;
  contact: string;
  contactPhone: string;
  physician: string;
  extra: string;
}): PacketPage {
  return {
    pageTitle: "Patient Face Sheet",
    docType: "face-sheet",
    insertAfter: "start",
    lines: [
      "PATIENT FACE SHEET (fictional, training demo)",
      `Name: ${o.nameLastFirst}. Sex: ${o.sex}. DOB: ${o.dob}. Age: ${o.age}.`,
      `MRN: ${o.mrn}.`,
      `Address: ${o.address}. Phone: ${o.phone}.`,
      `Primary insurance: Medicare (demo). Member ID: ${o.memberId}. Secondary insurance: none listed.`,
      `Emergency contact: ${o.contact}. Phone: ${o.contactPhone}.`,
      `Attending physician: ${o.physician}.`,
      "Preferred language: English. Interpreter needed: no.",
      o.extra,
    ],
  };
}

export function duplicatePage(of: ExistingDocKey, pageTitle: string, insertAfter: ExistingDocKey): PacketPage {
  return { pageTitle, docType: "duplicate", insertAfter, duplicateOf: of, lines: [] };
}

export function blankPage(insertAfter: ExistingDocKey): PacketPage {
  return {
    pageTitle: "Blank Page",
    docType: "blank",
    insertAfter,
    lines: ["[This page intentionally left blank]"],
  };
}

export function unreadablePage(insertAfter: ExistingDocKey, visible: string): PacketPage {
  return {
    pageTitle: "Unreadable Page",
    docType: "unreadable",
    insertAfter,
    lines: [
      "[Page not readable — fax transmission error. Most lines are smeared.]",
      `Only this can be made out: ${visible}`,
      "Nothing on this page can be used for coding. If it matters, ask the sender to fax it again.",
    ],
  };
}
