// PREP17: verification records shared by the HCC & E/M sections.
import type { Verification } from "../types";
import { READ_ON } from "./sources";

/** A plain definition with no changing facts. */
export const REVIEWED: Verification = { status: "author-reviewed", method: "Plain definition, reviewed by the author; no changing facts.", checkedOn: READ_ON };

/** Read against the FY 2027 ICD-10-CM Official Guidelines (CDC PDF). */
export const guideline = (where: string): Verification => ({
  status: "source-checked",
  method: `Read against the FY 2027 ICD-10-CM Official Guidelines, ${where} (CDC/NCHS PDF, SHA-256 1f0065b6…, read ${READ_ON}); codes checked against the FY 2027 code list by check:prep.`,
  checkedOn: READ_ON,
});

/** Read against a named primary source (method says which part). */
export const sourceChecked = (method: string): Verification => ({ status: "source-checked", method, checkedOn: READ_ON });

/** States a V28 HCC number: unchecked until the CMS 2027 mapping subset is committed. */
export const HCC_PENDING: Verification = {
  status: "needs-verification",
  method: "The HCC numbers here come from hcc.ts; test:prep-hcc-em checks them against the CMS 2027 ICD-10-to-HCC mapping file (V28 column) once the owner supplies it. cms.gov blocks automated downloads, so they are not yet checked.",
  checkedOn: READ_ON,
};

/** A CMS/OIG fact that could not be read here. */
export const cmsPending = (what: string): Verification => ({
  status: "needs-verification",
  method: `${what} The CMS/OIG page could not be read on ${READ_ON} (blocked to automated fetch); recheck against the current CMS source before relying on it.`,
  checkedOn: READ_ON,
});

/** Interview answers and plans: our own practice, no changing facts. */
export const TEAM: Verification = { status: "author-reviewed", method: "Interview answer in our team's own words; facts it relies on are checked in the sections it links to.", checkedOn: READ_ON };
