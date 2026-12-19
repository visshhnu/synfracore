// Shared sources and verification helpers for the Excel & VBA workbook
// (Phase 4, 2026-12-19).
//
// Excel and VBA can't run on this site. Two honest labels instead:
// - Excel task expected values come from the source workbook's answers.json
//   (computed from the practice data) and are recomputed from the
//   downloadable VBA_Practice_Workbook.xlsx on every build by
//   scripts/test-prep-excel.mjs: "data-checked". The formula itself is
//   not run in Excel.
// - VBA is reviewed line by line, not executed in Excel: "code-reviewed".
import type { Source, Verification } from "../types";

export const CHECKED = "2026-12-19";
/** Volatile items: last checked on CHECKED. */
export const V = { lastChecked: CHECKED };

export const msMacrosBlocked: Source = { label: "Microsoft Learn: Macros from the internet are blocked by default in Office", url: "https://learn.microsoft.com/en-us/microsoft-365-apps/security/internet-macros-blocked" };
export const msOfficeScriptsVba: Source = { label: "Microsoft Learn: Differences between Office Scripts and VBA macros", url: "https://learn.microsoft.com/en-us/office/dev/scripts/resources/vba-differences" };
export const msXlookup: Source = { label: "Microsoft Support: XLOOKUP function", url: "https://support.microsoft.com/en-us/office/xlookup-function-b7fd680e-6d10-43e6-84f9-88eae8bf5929" };
export const msUnique: Source = { label: "Microsoft Support: UNIQUE function", url: "https://support.microsoft.com/en-us/office/unique-function-c5ab87fd-30a3-4ce9-9d1a-40204fb85e1e" };
export const msIntegerType: Source = { label: "Microsoft Learn (VBA): Integer data type", url: "https://learn.microsoft.com/en-us/office/vba/language/reference/user-interface-help/integer-data-type" };
export const msDictionary: Source = { label: "Microsoft Learn (VBA): Dictionary object", url: "https://learn.microsoft.com/en-us/office/vba/language/reference/user-interface-help/dictionary-object" };

/** Plain teaching content with no changing facts. */
export const authorReviewed = (method = "Teaching content from the source workbook; no changing facts."): Verification => ({ status: "author-reviewed", method, checkedOn: CHECKED });
/** Read against the cited source on CHECKED. */
export const sourceChecked = (method: string): Verification => ({ status: "source-checked", method, checkedOn: CHECKED });
/** A fact not yet checked against a current source. */
export const needsCheck = (what: string): Verification => ({ status: "needs-verification", method: what, checkedOn: CHECKED });

/** Excel tasks: the expected value is re-checked from the data on every build. */
export const EXCEL_CHECK: Verification = {
  status: "data-checked",
  method: "The expected value comes from the source workbook's answers.json and is recomputed from the downloadable VBA_Practice_Workbook.xlsx on every build (test:prep-excel). The formula itself is not run in Excel: if yours gives a different result, report it.",
  checkedOn: CHECKED,
};

/** VBA: reviewed line by line, not executed in Excel. `extra` names what
 * else was checked (e.g. the expected numbers). */
export const vbaReviewed = (extra = ""): Verification => ({
  status: "code-reviewed",
  method: `VBA runs only in desktop Excel on Windows or Mac; this code was reviewed line by line but not executed in Excel. If a lab gives you a different result, report it.${extra ? " " + extra : ""}`,
  checkedOn: CHECKED,
});
/** Labs whose expected numbers test:prep-excel recomputes from the practice data. */
export const VBA_DATA = "The expected numbers are recomputed from the practice workbook on every build (test:prep-excel).";
