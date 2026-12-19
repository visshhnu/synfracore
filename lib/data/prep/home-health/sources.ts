// Shared sources and verification helpers for the Phase 2 Home Health
// sections. Every "source-checked" item below was read against the cited
// document on CHECKED (the FY 2027 guidelines PDF from CDC/NCHS, and the
// 2024 CFR edition on govinfo). CMS pages and PDFs (OASIS-E2 manual and
// item set, CMS-485 form, PDGM pages) were not readable by automated fetch
// on that date, so facts that rest only on them are "needs-verification".
import type { Source, Verification } from "../types";

export const CHECKED = "2026-12-19";

export const GUIDELINES_FY27: Source = { label: "ICD-10-CM Official Guidelines for Coding and Reporting FY 2027 (CDC/NCHS)", url: "https://ftp.cdc.gov/pub/Health_Statistics/NCHS/Publications/ICD10CM/2027/ICD-10-CM-October-1-2026-FY27-Guidelines.pdf" };
export const ICD_FILES_FY27: Source = { label: "ICD-10-CM FY 2027 code files (CDC/NCHS)", url: "https://ftp.cdc.gov/pub/Health_Statistics/NCHS/Publications/ICD10CM/2027/" };
export const CFR_484_55: Source = { label: "42 CFR 484.55 Comprehensive assessment (govinfo, 2024 CFR edition)", url: "https://www.govinfo.gov/content/pkg/CFR-2024-title42-vol5/xhtml/CFR-2024-title42-vol5-sec484-55.html" };
export const CFR_484_60: Source = { label: "42 CFR 484.60 Care planning (govinfo, 2024 CFR edition)", url: "https://www.govinfo.gov/content/pkg/CFR-2024-title42-vol5/xhtml/CFR-2024-title42-vol5-sec484-60.html" };
export const CFR_484_205: Source = { label: "42 CFR 484.205 Basis of payment (govinfo, 2024 CFR edition)", url: "https://www.govinfo.gov/content/pkg/CFR-2024-title42-vol5/xhtml/CFR-2024-title42-vol5-sec484-205.html" };
export const CFR_484_230: Source = { label: "42 CFR 484.230 Low-utilization payment adjustments (govinfo, 2024 CFR edition)", url: "https://www.govinfo.gov/content/pkg/CFR-2024-title42-vol5/xhtml/CFR-2024-title42-vol5-sec484-230.html" };
export const CFR_424_22: Source = { label: "42 CFR 424.22 Home health certification (govinfo, 2024 CFR edition)", url: "https://www.govinfo.gov/content/pkg/CFR-2024-title42-vol3/xhtml/CFR-2024-title42-vol3-sec424-22.html" };
export const CMS_OASIS: Source = { label: "CMS OASIS data sets (OASIS-E2)", url: "https://www.cms.gov/medicare/quality/home-health/oasis-data-sets" };
// Owner-checked 2026-12-19 (Phase 2 review): OASIS-E2 effective 1 April 2026,
// and A1255 replacing A1250, against these two CMS documents.
export const CMS_OASIS_E2_CHANGES: Source = { label: "CMS OASIS-E2 change table", url: "https://www.cms.gov/files/document/final-oasis-e2-change-table.pdf" };
export const CMS_HAVEN: Source = { label: "CMS jHAVEN / OASIS submission specifications page", url: "https://www.cms.gov/oasis/havensof.asp" };
/** The two OASIS-E2 facts checked against the CMS change table on CHECKED. */
export const E2_CHECKED = "OASIS-E2 effective 1 April 2026 and A1255 replacing A1250: checked against the CMS OASIS-E2 change table and the CMS OASIS submission page on 2026-12-19 (owner review).";
export const CMS_HH_PPS: Source = { label: "CMS Home Health PPS (PDGM)", url: "https://www.cms.gov/medicare/payment/prospective-payment-systems/home-health" };
export const CMS_485: Source = { label: "CMS-485 Home Health Certification and Plan of Care (CMS forms list)", url: "https://www.cms.gov/medicare/regulations-guidance/cms-forms/cms-forms" };

/** Read against the cited source on CHECKED. */
export const sourceChecked = (method: string): Verification => ({ status: "source-checked", method, checkedOn: CHECKED });

/** Codes checked against the FY 2027 code files (check:prep, every build). */
export const codeListChecked = (method: string): Verification => ({ status: "code-list-checked", method, checkedOn: CHECKED });

/** Plain teaching content with no changing facts. */
export const authorReviewed = (method = "Teaching content written by the author; no changing facts."): Verification => ({ status: "author-reviewed", method, checkedOn: CHECKED });

/** A fact that rests on a CMS document we could not read. */
export const needsCms = (what: string): Verification => ({
  status: "needs-verification",
  method: `${what} The CMS source could not be read on ${CHECKED} (blocked to automated fetch); recheck against the current CMS document.`,
  checkedOn: CHECKED,
});
