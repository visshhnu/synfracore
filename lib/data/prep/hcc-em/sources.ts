// PREP17 (2026-12-29): sources for the Risk Adjustment (HCC) & E/M workbook,
// each with the date it was read. Primary sources only; a page that could
// not be read (cms.gov and oig.hhs.gov refuse automated fetches) is cited
// with its item marked needs-verification, never as proof.
import type { Source } from "../types";

export const READ_ON = "2026-12-29";

// ICD-10-CM FY 2027 (1 Oct 2026 – 30 Sep 2027), CDC/NCHS (same files CMS posts).
export const GUIDELINES = { label: "ICD-10-CM Official Guidelines for Coding and Reporting FY 2027 (CDC/NCHS PDF, read 2026-12-29)", url: "https://ftp.cdc.gov/pub/Health_Statistics/NCHS/Publications/ICD10CM/2027/ICD-10-CM-October-1-2026-FY27-Guidelines.pdf" };
export const CODE_FILES = { label: "ICD-10-CM FY 2027 code descriptions and order file (CDC/NCHS, read 2026-12-29)", url: "https://ftp.cdc.gov/pub/Health_Statistics/NCHS/Publications/ICD10CM/2027/icd10cm-code-descriptions-2027.zip" };

// CMS-HCC (Medicare Advantage). cms.gov blocks automated fetch: these are the
// owner-supplied Internet Archive copies (provenance in data/hcc-em/provenance.json).
export const RATE_ANNOUNCEMENT = { label: "CMS, CY 2027 Rate Announcement, 2026-04-06 (CMS file via Internet Archive copy)", url: "https://www.cms.gov/files/document/2027-announcement.pdf" };
export const RA_MEMO = { label: "CMS HPMS memo, CY 2027 Risk Adjustment Implementation Information, 2026-07-09 (owner copy; file URL not confirmed, link is CMS's risk adjustment page)", url: "https://www.cms.gov/medicare/payment/medicare-advantage-rates-statistics/risk-adjustment" };
export const CMS_MAPPING_2027 = { label: "CMS, 2027 Midyear/Final ICD-10-CM Mappings (CMS file via Internet Archive copy)", url: "https://www.cms.gov/files/zip/2027-midyear-final-icd-10-cm-mappings.zip" };
export const CMS_MAPPING_2027_INITIAL = { label: "CMS, 2027 Initial ICD-10-CM Mappings (CMS file via Internet Archive copy)", url: "https://www.cms.gov/files/zip/2027-initial-icd-10-cm-mappings.zip" };
export const RA_2024 = { label: "CMS, CY 2024 Rate Announcement, 2023-03-31: 2024 model tables (CMS file via Internet Archive copy)", url: "https://www.cms.gov/files/document/2024-announcement.pdf" };
export const CMS_RA = { label: "CMS, Medicare Advantage risk adjustment (cms.gov; blocked to automated fetch)", url: "https://www.cms.gov/medicare/payment/medicare-advantage-rates-statistics/risk-adjustment" };
export const CFR_422_310 = { label: "42 CFR 422.310 Risk adjustment data (govinfo, 2024 CFR edition, read 2026-12-29)", url: "https://www.govinfo.gov/content/pkg/CFR-2024-title42-vol3/xml/CFR-2024-title42-vol3-sec422-310.xml" };
export const CFR_422_311 = { label: "42 CFR 422.311 RADV audit dispute and appeal (govinfo, 2024 CFR edition, read 2026-12-29)", url: "https://www.govinfo.gov/content/pkg/CFR-2024-title42-vol3/xml/CFR-2024-title42-vol3-sec422-311.xml" };
export const CMS_HHS_RA = { label: "CMS CCIIO, ACA risk adjustment (HHS-HCC) (cms.gov; blocked to automated fetch)", url: "https://www.cms.gov/marketplace/resources/regulations-guidance" };

// E/M.
export const PFS_2027 = { label: "CY 2027 Physician Fee Schedule final rule, 91 FR 70992, FR doc 2026-22743, published 2026-11-09, effective 2027-01-01 (read 2026-12-29)", url: "https://www.federalregister.gov/documents/2026/11/09/2026-22743" };
export const PFS_2023 = { label: "CY 2023 Physician Fee Schedule final rule, FR doc 2022-23873, published 2022-11-18 (read 2026-12-29)", url: "https://www.federalregister.gov/documents/2022/11/18/2022-23873" };
export const PFS_2021 = { label: "CY 2021 Physician Fee Schedule final rule, FR doc 2020-26815, published 2020-12-28 (read 2026-12-29)", url: "https://www.federalregister.gov/documents/2020/12/28/2020-26815" };
export const CMS_EM_FACT_SHEET = { label: "CMS, office/outpatient E/M visits fact sheet (cms.gov PDF; blocked to automated fetch, not read here — figures supplied by the owner from it)", url: "https://www.cms.gov/files/document/physician-fee-schedule-pfs-payment-officeoutpatient-evaluation-and-management-em-visits-fact-sheet.pdf" };
export const PALMETTO_PROLONGED = { label: "Palmetto GBA, Documenting Prolonged Care (Medicare contractor page; returned 403 to automated fetch, not read here — figures supplied by the owner from it)", url: "https://www.palmettogba.com/palmetto/jjb.nsf/DIDC/B3VGVM22HN~Medical%20Review" };
export const PFS_2020_PROPOSED = { label: "CY 2020 Physician Fee Schedule proposed rule, FR doc 2019-16041, published 2019-08-14 (read 2026-12-29)", url: "https://www.federalregister.gov/documents/2019/08/14/2019-16041" };
export const AMA_EM_2023 = { label: "AMA, CPT E/M code and guideline changes effective 2023-01-01 (public PDF, read 2026-12-29; summarised in our own words)", url: "https://www.ama-assn.org/system/files/2023-e-m-descriptors-guidelines.pdf" };
export const AMA_EM = { label: "AMA, CPT evaluation and management (E/M) page (read 2026-12-29)", url: "https://www.ama-assn.org/practice-management/cpt/cpt-evaluation-and-management" };
export const HCPCS = { label: "CMS HCPCS quarterly update (cms.gov; blocked to automated fetch — quarter not confirmed)", url: "https://www.cms.gov/medicare/coding-billing/healthcare-common-procedure-system/quarterly-update" };

// Compliance.
export const QUERY_BRIEF = { label: "ACDIS/AHIMA, Guidelines for Achieving a Compliant Query Practice — 2022 Update (published 2022-12-14, addendum 2023-10; page read 2026-12-29, brief text not read)", url: "https://acdis.org/resources/guidelines-achieving-compliant-query-practice%E2%80%942022-update" };
export const FCA = { label: "31 U.S.C. 3729, False Claims Act (govinfo, 2023 edition, read 2026-12-29)", url: "https://www.govinfo.gov/content/pkg/USCODE-2023-title31/html/USCODE-2023-title31-subtitleIII-chap37-subchapIII-sec3729.htm" };
export const DOJ_KAISER = { label: "US DOJ press release, 2026-01-14: Kaiser Permanente affiliates pay $556M to resolve False Claims Act allegations (read 2026-12-29)", url: "https://www.justice.gov/opa/pr/kaiser-permanente-affiliates-pay-556m-resolve-false-claims-act-allegations" };
export const OIG_MA = { label: "HHS OIG, Medicare Advantage audits and reports (oig.hhs.gov; blocked to automated fetch)", url: "https://oig.hhs.gov/reports/all/" };

// Credentials (each read 2026-12-29).
export const AAPC_CRC = { label: "AAPC, CRC (Certified Risk Adjustment Coder) page (read 2026-12-29)", url: "https://www.aapc.com/certifications/crc" };
export const AAPC_CPC = { label: "AAPC, CPC (Certified Professional Coder) page (read 2026-12-29)", url: "https://www.aapc.com/certifications/cpc" };
export const AHIMA_CCS = { label: "AHIMA, CCS (Certified Coding Specialist) page (read 2026-12-29)", url: "https://www.ahima.org/certification-careers/certifications-overview/ccs/" };

export const HH_WORKBOOK_LINK = "/prep/home-health";

export const ALL_SOURCES: Source[] = [GUIDELINES, CODE_FILES, RATE_ANNOUNCEMENT, RA_MEMO, CMS_MAPPING_2027, CMS_MAPPING_2027_INITIAL, RA_2024, CMS_RA, CFR_422_310, CFR_422_311, CMS_HHS_RA, PFS_2027, PFS_2023, PFS_2021, PFS_2020_PROPOSED, CMS_EM_FACT_SHEET, PALMETTO_PROLONGED, AMA_EM_2023, AMA_EM, HCPCS, QUERY_BRIEF, FCA, DOJ_KAISER, OIG_MA, AAPC_CRC, AAPC_CPC, AHIMA_CCS];
