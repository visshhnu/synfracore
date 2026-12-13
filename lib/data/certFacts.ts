// SEC1 Part 1: security certification facts, taken only from each
// provider's own official site. Every entry records the page it came from
// (`sourceUrl`, plus `extraSources` when a fact lives on a second official
// page) and the day it was read (`verifiedOn`). A fact the official site
// does not state is written as CHECK_OFFICIAL, never filled from memory or
// a third-party site. Prices are as shown on the official page on
// `verifiedOn`; providers change prices and run offers often.
//
// scripts/check-cert-facts.mjs (run inside `npm run check:facts`) enforces
// shape, official-domain sources, and freshness: warns 90 days after
// `verifiedOn`, fails at 180 days, the same rule as check:exam-dates.

export const CHECK_OFFICIAL = "Not published on the official page — check the official site.";

export type CertSource = { url: string; covers: string };

export type CertFact = {
  id: string;
  name: string;
  provider: string;
  /** Exam/series code where the provider uses one; CHECK_OFFICIAL otherwise. */
  examCode: string;
  /** Current version, plus the retiring one if both are live. */
  version: string;
  /** Course/product version where the provider markets one separately from the exam (e.g. CEH v13). */
  courseVersion?: string;
  /** Names the cert goes by in lesson text; check:cert-facts uses them to find $ amounts near the cert. */
  aliases: string[];
  format: string;
  duration: string;
  passingScore: string;
  priceUSD: string;
  priceINR: string;
  validity: string;
  /** Exam domains with weights, exactly as the official page lists them. */
  domains?: { name: string; weight: number }[];
  /** Required when the official weights do not total exactly 100 (e.g. rounding); says why. */
  domainsNote?: string;
  notes?: string[];
  sourceUrl: string;
  extraSources?: CertSource[];
  /** YYYY-MM-DD */
  verifiedOn: string;
};

const COMPTIA_CE: CertSource = {
  url: "https://www.comptia.org/en-us/resources/ce/learn/continuing-education-renewal-fees/",
  covers: "three-year renewal cycle and CE fee",
};

export const certFacts: CertFact[] = [
  {
    id: "comptia-security-plus",
    aliases: ["Security+", "SY0-701", "SY0-801"],
    name: "CompTIA Security+",
    provider: "CompTIA",
    examCode: "SY0-801 (V8). SY0-701 (V7) is still available until it retires.",
    version: "V8, launched November 17, 2026. V7 (SY0-701) retires June 11, 2027 for the English exam and August 13, 2027 for translated exams.",
    format: "Maximum of 90 questions, a mix of multiple-choice and performance-based questions.",
    duration: "90 minutes",
    passingScore: "750 on a scale of 100 to 900",
    priceUSD: CHECK_OFFICIAL,
    priceINR: CHECK_OFFICIAL,
    validity: "Three-year renewal cycle; the CE fee is $150 for the three-year period.",
    domains: [
      { name: "General Security Concepts", weight: 16 },
      { name: "Threats, Vulnerabilities, and Attacks", weight: 24 },
      { name: "Security Architecture", weight: 19 },
      { name: "Security Operations", weight: 27 },
      { name: "Security Program Management and Oversight", weight: 14 },
    ],
    notes: [
      "CompTIA recommends V8 as the current version.",
      "V8 retirement: estimated 3 years after launch.",
      "V8 is offered in English only at launch.",
    ],
    sourceUrl: "https://www.comptia.org/en-us/certifications/security/v8/",
    extraSources: [
      { url: "https://www.comptia.org/en-us/certifications/security/v7/", covers: "V7 (SY0-701) launch and retirement dates" },
      COMPTIA_CE,
    ],
    verifiedOn: "2026-12-12",
  },
  {
    id: "comptia-pentest-plus",
    aliases: ["PenTest+", "PT0-003"],
    name: "CompTIA PenTest+",
    provider: "CompTIA",
    examCode: "PT0-003",
    version: "V3, launched December 17, 2024. The previous exam retired June 17, 2025.",
    format: "Maximum of 90 questions, including multiple-choice and performance-based questions.",
    duration: "165 minutes",
    passingScore: "750 on a scale of 100 to 900",
    priceUSD: CHECK_OFFICIAL,
    priceINR: CHECK_OFFICIAL,
    validity: "Three-year renewal cycle; the CE fee is $150 for the three-year period.",
    domains: [
      { name: "Engagement management", weight: 13 },
      { name: "Reconnaissance and enumeration", weight: 21 },
      { name: "Vulnerability discovery and analysis", weight: 17 },
      { name: "Attacks and exploits", weight: 35 },
      { name: "Post-exploitation and lateral movement", weight: 14 },
    ],
    notes: [
      "Recommended experience: 3–4 years in a penetration testing role, and Security+ or equivalent knowledge.",
      "Retirement: usually three years after launch.",
    ],
    sourceUrl: "https://www.comptia.org/en-us/certifications/pentest/",
    extraSources: [COMPTIA_CE],
    verifiedOn: "2026-12-12",
  },
  {
    id: "comptia-cysa-plus",
    aliases: ["CySA+", "CS0-003", "CS0-004"],
    name: "CompTIA CySA+",
    provider: "CompTIA",
    examCode: "CS0-004 (V4). CS0-003 (V3) also still has a CompTIA page.",
    version: "V4, launched June 23, 2026. V3 (CS0-003) retirement: 'usually three years after launch (estimated 2026)', with no exact date on its page.",
    format: "Maximum of 85 questions.",
    duration: "165 minutes",
    passingScore: "750 on a scale of 100 to 900",
    priceUSD: CHECK_OFFICIAL,
    priceINR: CHECK_OFFICIAL,
    validity: "Three-year renewal cycle; the CE fee is $150 for the three-year period.",
    domains: [
      { name: "Security Operations", weight: 34 },
      { name: "Vulnerability Management", weight: 26 },
      { name: "Incident Response and Management", weight: 24 },
      { name: "Reporting and Communication", weight: 16 },
    ],
    notes: ["Recommended experience: about 4 years in a SOC analyst or vulnerability analyst role."],
    sourceUrl: "https://www.comptia.org/en-us/certifications/cybersecurity-analyst/v4/",
    extraSources: [
      { url: "https://www.comptia.org/en-us/certifications/cybersecurity-analyst/v3/", covers: "V3 (CS0-003) launch date and estimated retirement" },
      COMPTIA_CE,
    ],
    verifiedOn: "2026-12-12",
  },
  {
    id: "ec-council-ceh",
    aliases: ["CEH", "312-50"],
    name: "Certified Ethical Hacker (CEH)",
    provider: "EC-Council",
    examCode: "312-50",
    courseVersion: "v13 (CEH AI)",
    version: "Exam Blueprint v5. A new exam on Blueprint v6 is released on 1st February 2027; the v5 exam can be taken until 1st November 2027 and retires on 2nd November 2027.",
    format: "125 multiple-choice questions.",
    duration: "4 hours",
    passingScore: "Cut scores range from 60% to 85%, depending on which exam form is taken.",
    priceUSD: CHECK_OFFICIAL,
    priceINR: CHECK_OFFICIAL,
    validity: "Certificate validity is renewed for the period the annual CE fee (USD $80) is paid; 120 ECE credits are required in each three-year period.",
    domains: [
      { name: "Information Security and Ethical Hacking Overview", weight: 6 },
      { name: "Reconnaissance Techniques", weight: 17 },
      { name: "System Hacking Phases and Attack Techniques", weight: 15 },
      { name: "Network and Perimeter Hacking", weight: 24 },
      { name: "Web Application Hacking", weight: 14 },
      { name: "Wireless Network Hacking", weight: 5 },
      { name: "Mobile Platform, IoT, and OT Hacking", weight: 10 },
      { name: "Cloud Computing", weight: 5 },
      { name: "Cryptography", weight: 5 },
    ],
    domainsNote: "As printed in the CEH Exam Blueprint v5 PDF; the weights total 101% because of rounding.",
    notes: [
      "Vouchers must be used within 1 year of release.",
      "CEH (Practical): 20 practical challenges in 6 hours on the iLabs Cyber Range; passing score 60% to 85%.",
      "EC-Council's own pages disagree on where the exam is offered: one page says ECC Exam Centre and Pearson VUE, while its FAQ says ECC Exam Centre only.",
      "The www.eccouncil.org pages refused automated access (HTTP 403), so these facts come from EC-Council's certification site, cert.eccouncil.org.",
    ],
    sourceUrl: "https://cert.eccouncil.org/certified-ethical-hacker.html",
    extraSources: [
      { url: "https://cert.eccouncil.org/ceh-announcement-update.html", covers: "Blueprint v5 → v6 dates" },
      { url: "https://cert.eccouncil.org/wp-content/uploads/2024/04/CEH-Exam-Blueprint-v5.pdf", covers: "CEH Exam Blueprint v5 domains and weightage" },
      { url: "https://cert.eccouncil.org/continuing-education-fees.html", covers: "annual CE fee and ECE credits" },
      { url: "https://cert.eccouncil.org/certified-ethical-hacker-practical.html", covers: "CEH (Practical) format" },
    ],
    verifiedOn: "2026-12-12",
  },
  {
    id: "offsec-oscp-plus",
    aliases: ["OSCP", "OSCP+", "PEN-200"],
    name: "OffSec Certified Professional (OSCP / OSCP+)",
    provider: "OffSec",
    examCode: "PEN-200 (course) → OSCP+ exam",
    version: "OSCP+. A pass awards both OSCP and OSCP+.",
    format: "Proctored hands-on exam on a private VPN network: 3 stand-alone machines (60 points) and 1 Active Directory set of 3 machines (40 points), maximum 100 raw points. After the exam you get another 24 hours to upload the report.",
    duration: "23 hours 45 minutes",
    passingScore: "Exams starting before December 1, 2026 08:00 GMT: 70 raw points. On or after that time: scaled score of 400 on a 100–500 scale; the raw points needed depend on the exam set.",
    priceUSD: "Course + Cert Bundle $1,749 (90 days of course and lab access); OSCP+ standalone exam $1,699; Learn One $2,749 per year (list price) — all as shown on the official page on the verification date.",
    priceINR: CHECK_OFFICIAL,
    validity: "OSCP+ expires three years from issuance and can be maintained; OSCP has no expiration date.",
    notes: ["Results are sent within fifteen business days of submitting the report."],
    sourceUrl: "https://help.offsec.com/hc/en-us/articles/360040165632-OSCP-Exam-Guide",
    extraSources: [
      { url: "https://help.offsec.com/hc/en-us/articles/54589877508884-OSCP-Equated-Scaled-Scoring-FAQ", covers: "passing score and scaled scoring from December 1, 2026" },
      { url: "https://www.offsec.com/courses/pen-200/", covers: "prices and OSCP+ three-year expiry" },
    ],
    verifiedOn: "2026-12-12",
  },
  {
    id: "ine-ejpt",
    aliases: ["eJPT"],
    name: "eJPT (eLearnSecurity Junior Penetration Tester)",
    provider: "INE Security",
    examCode: CHECK_OFFICIAL,
    version: CHECK_OFFICIAL,
    format: "Practical exam that simulates real-world scenarios. It is auto-graded, and results usually arrive within a few hours.",
    duration: CHECK_OFFICIAL,
    passingScore: CHECK_OFFICIAL,
    priceUSD: CHECK_OFFICIAL,
    priceINR: CHECK_OFFICIAL,
    validity: "Valid for three years from the date it is awarded, with renewal options.",
    domains: [
      { name: "Assessment Methodologies", weight: 25 },
      { name: "Host and Networking Auditing", weight: 25 },
      { name: "Host and Network Penetration Testing", weight: 35 },
      { name: "Web Application Penetration Testing", weight: 15 },
    ],
    notes: ["Regular vouchers expire 180 days after purchase. They include one free retake, which must be taken within 14 days."],
    sourceUrl: "https://ine.com/security/certifications/ejpt-certification",
    verifiedOn: "2026-12-12",
  },
  {
    id: "tcm-pnpt",
    aliases: ["PNPT"],
    name: "PNPT (Practical Network Penetration Tester)",
    provider: "TCM Security",
    examCode: CHECK_OFFICIAL,
    version: CHECK_OFFICIAL,
    format: "Practical network penetration test, including Active Directory. No flags and no multiple-choice questions. Ends with a professional report and a 15-minute live debrief in front of the assessors.",
    duration: "5 full days for the assessment plus 2 days to write the report.",
    passingScore: CHECK_OFFICIAL,
    priceUSD: "$499 (voucher with one free retake and 12 months of training access), as shown on the official page on the verification date.",
    priceINR: CHECK_OFFICIAL,
    validity: "The certification does not expire (as of 04/17/2023). Vouchers are valid for 12 months from purchase.",
    notes: ["TCM Security recommends starting with the PJPT if you have no professional hacking experience."],
    sourceUrl: "https://certifications.tcm-sec.com/pnpt/",
    verifiedOn: "2026-12-12",
  },
  {
    id: "htb-cpts",
    aliases: ["CPTS"],
    name: "HTB Certified Penetration Testing Specialist (HTB CPTS)",
    provider: "Hack The Box",
    examCode: CHECK_OFFICIAL,
    version: CHECK_OFFICIAL,
    format: "Hands-on exam lab including a real-world Active Directory network, with no multiple-choice questions. You submit flags and a commercial-grade report. The Penetration Tester job-role path must be finished first.",
    duration: "10 days of exam-lab access; the report is due within those 10 days.",
    passingScore: "A minimum number of points plus a report that meets the quality requirements; the exact point threshold is not published on the page.",
    priceUSD: CHECK_OFFICIAL,
    priceINR: CHECK_OFFICIAL,
    validity: "HTB Academy certifications have no expiration date. Exam vouchers expire 1 year after purchase and include two attempts.",
    notes: ["Results arrive within 20 business days."],
    sourceUrl: "https://academy.hackthebox.com/preview/certifications/htb-certified-penetration-testing-specialist",
    verifiedOn: "2026-12-12",
  },
];
