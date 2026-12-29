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

/** States V28 HCC numbers, labels or hierarchies: checked by test:prep-hcc-em on every build. */
export const HCC_CHECKED: Verification = {
  status: "source-checked",
  method: `HCC numbers checked against the CMS 2027 Midyear/Final mapping (V28 column), labels and hierarchies against the 2024 model tables, by test:prep-hcc-em on every build; read ${READ_ON}.`,
  checkedOn: READ_ON,
};

/** Quoted from the CY 2027 Rate Announcement (and its implementation memo). */
export const raChecked = (where: string): Verification => ({
  status: "source-checked",
  method: `Quoted from the CY 2027 Rate Announcement (CMS, 2026-04-06)${where ? `, ${where}` : ""}; read ${READ_ON}.`,
  checkedOn: READ_ON,
});

/** A CMS/OIG fact that could not be read here. */
export const cmsPending = (what: string): Verification => ({
  status: "needs-verification",
  method: `${what} The CMS/OIG page could not be read on ${READ_ON} (blocked to automated fetch); recheck against the current CMS source before relying on it.`,
  checkedOn: READ_ON,
});

/** Interview answers and plans: our own practice, no changing facts. */
export const TEAM: Verification = { status: "author-reviewed", method: "Interview answer in our team's own words; facts it relies on are checked in the sections it links to.", checkedOn: READ_ON };
