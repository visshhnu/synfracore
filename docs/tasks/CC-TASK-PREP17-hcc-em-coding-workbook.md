# CC TASK — PREP17: Risk Adjustment (HCC) & E/M Coding Interview Prep workbook

Branch `feat/prep17-hcc-em` from main (the LESSON14 merge hash, or newer). Follow `docs/PREP-WORKBOOK-METHOD.md` and the PREP9–PREP16 pattern, including the run-record rule: no "Run by the SynfraCore team" label without a stored run record, and definitions are never run-verified. Save this file as `docs/tasks/CC-TASK-PREP17-hcc-em-coding-workbook.md` in the first commit. The owner deploys; STOP for tech-lead review before merge.

**Why:** in the owner-approved market review (`claude/synfracore-market-review-workbooks-2027.md`), current medical coding listings ask for ICD-10-CM, CPT, HCPCS and HCC on AI-enabled platforms (Indeed India, Dec 2026), and the India medical coding market is forecast at about 10% CAGR for 2026–2034 (IMARC, Aug 2026). SynfraCore covers only home health today.

**Healthcare content: FULL review, two steps.**
1. The tech lead does a full review of every item on the branch.
2. A working coder (credential BCHH-C; the owner has the name and consent) signs off before launch.

Until step 2 is done, the workbook **must not be listed or linked**. That means no card on `/prep` or `/interview`, no path card, and no roadmap or academy links. Its pages are `noindex` and left out of the sitemap. Build it behind a single flag in the registry (for example `status: "review"`) so launch is a one-line change. Keep the expert-review record format already used: role + credential + date + scope, **no names**.

**Scope vs the Home Health workbook:** Home Health covers OASIS, PDGM and home health ICD-10-CM. This workbook covers **professional (physician/outpatient) coding**: risk adjustment (CMS-HCC for Medicare Advantage, plus how HHS-HCC for ACA plans differs) and E/M levelling. Link to Home Health for shared ICD-10-CM conventions; don't repeat them.

## Rules
- **Code sets and dates:**
  - ICD-10-CM: use **FY2027** (in effect 1 Oct 2026 – 30 Sep 2027). Download the official FY2027 code files from cms.gov and check every code against them. FY2028 starts 1 Oct 2027; mention that only as "check the new year's files".
  - CPT: use **CPT 2027**. CPT descriptors are AMA copyright: give code numbers and a **short description in our own words**, and never copy descriptor text or guideline paragraphs from the CPT book. Say "see the CPT code book" for the official wording.
  - HCPCS Level II: from the CMS HCPCS files, with the quarter noted.
- **Facts that change:** check each one against the **primary** source and record the date you read it. Secondary sites (blogs, course pages, society summaries) disagree on some of these, so don't use them as proof:
  - the CMS-HCC model and blend for payment year 2027: read the CY2027 Rate Announcement (`cms.gov/files/document/2027-announcement.pdf`) and the CY2027 risk adjustment implementation memo yourself, and quote exactly which model versions and percentages apply to MA (non-PACE), PACE and ESRD;
  - the 2027 ICD-10-to-HCC mappings (CMS "Risk Adjustment" page, model software / mappings files);
  - unlinked chart review record rules, and RADV audit methodology and status (CMS pages only);
  - E/M 2027 changes from the CY2027 Physician Fee Schedule final rule (cms.gov / federalregister.gov). Secondary sources disagree on the G2211 change (one says modifier B1, another B2), so take the code or modifier name only from the final rule text. The same goes for any modifier 25 payment change, and for prolonged-services codes (CPT 99417 vs HCPCS G2212);
  - E/M guidelines: the AMA's public E/M pages for the structure (MDM or time, office 2021, other settings 2023). Explain them in our own words;
  - certifications: AAPC CRC and CPC exam pages (questions, time, open-book rules, membership) and AHIMA CCS. Give each one as read on the official page, with the date.

  Anything unchecked is labelled "needs verification". No salary or job-market numbers without a named, dated source.
- **Data:** synthetic charts only. Every patient, provider and facility is invented; no real names, dates of birth, MRNs or addresses. Keep the PII denylist check passing.
- **Off-limits:**
  - never read, export, snapshot or change the BCHHC exam-bank / question-bank tables;
  - never use the project file `bchhodt_230208_131957.pdf`;
  - no exam dumps (no ExamTopics, no "real CRC/CPC questions" sets). All 40 mock questions are written by us.
- **Compliance framing:**
  - Risk adjustment items teach **accurate, supported** coding: MEAT/TAMPER support, no coding from problem lists alone, no up-coding, and compliant provider queries (non-leading; follow the AHIMA/ACDIS query practice brief and cite its date).
  - A "how do I raise RAF scores" style question is answered with what's compliant (complete, supported documentation) and with what's fraud (adding unsupported diagnoses, False Claims Act risk), using official sources (OIG / DOJ pages).
  - No clinical advice to patients.

## Sections (about 185 items + 40-Q mock, about 24 h, Intermediate)
| # | Section | Items |
|---|---|---|
| 1 | One-hour plan + doubts (HCC coder vs E/M coder vs home health coder; CRC vs CPC vs CCS; can a fresher get an HCC job; is AI replacing coders) | 1 + 8 |
| 2 | ICD-10-CM for risk adjustment: conventions, "uncertain diagnosis" rules in outpatient settings, combination codes, sequencing, Excludes1/Excludes2, specificity that changes the HCC | 16 |
| 3 | Risk adjustment basics: what a RAF score is, demographic vs disease factors, hierarchies, interactions, normalization, why one code per year matters, CMS-HCC vs HHS-HCC vs RxHCC | 16 |
| 4 | V28 and payment year 2027: what changed from V24, conditions that no longer map, what the 2027 blend is (from the Rate Announcement only) | 12 |
| 5 | Documentation support: MEAT and TAMPER, acceptable provider types and encounter types, signatures and credentials, problem lists, "history of" vs current, chart review workflow | 16 |
| 6 | Audits and compliance: RADV, internal audits, unlinked chart review records, provider queries, False Claims Act basics, what a coding compliance plan contains | 12 |
| 7 | E/M foundations: new vs established, place of service, MDM (problems, data, risk), time-based levels, what counts toward time | 16 |
| 8 | E/M in practice: office visits, hospital inpatient/observation (2023), ED, consults, split/shared visits, prolonged services, modifier 25, and the 2027 G2211 change (from the final rule) | 16 |
| 9 | Chart scenarios: 15 synthetic charts, each with a correct ICD-10-CM list, the HCCs it maps to (V28), the E/M level with its reasoning, and one "trap" (a code that looks right but isn't supported) | 15 |
| 10 | Tools and AI: encoders, CAC/NLP suggestions, reviewing AI-suggested codes, accuracy and productivity metrics | 8 |
| 11 | Interview Q&A, answered the practical way ("in our team we…") | 35 |
| 12 | Coding tests in interviews: how Indian RCM companies run them, how to manage time, open-book habits | 4 |
| 13 | HR / manager round (productivity targets, quality scores, night shifts, client calls) | 8 |
| 14 | Mock `/practice/prep-hcc-em-mock`: 40 MCQ, balanced answer positions, premium label (free during launch) | 40 |
| 15 | 4-week study plan | 4 |

## Verification (offline, no Docker)
- **Code validity:** add a small subset file of the official CMS FY2027 ICD-10-CM order file to the repo, holding only the codes the workbook uses, plus its source URL, the file date and the SHA-256 of the full file. On every build, check that every ICD-10-CM code in the workbook exists in the subset, is billable (valid for submission) where the item says so, and has a matching short description. Store the run record.
- **HCC mapping:** do the same with the CMS 2027 ICD-10-to-HCC mapping file (V28 column). Every "maps to HCC n" claim is checked on every build, and so is every "no longer maps in V28" claim. Store the run record.
- **E/M levels:** write a small pure function for the MDM rule ("2 of 3 elements"), plus time thresholds. Get the thresholds from the AMA's public pages or the PFS final rule and label their source. Run node tests over all 15 chart scenarios on every build. The function is a teaching aid, not a coding tool; say so on the page.
- **CPT and HCPCS codes:** check the code numbers against the CMS PFS 2027 addenda / HCPCS file (public). Short descriptions are our own words, so they aren't checked word for word.
- Everything else is "source-checked" (with a date) or "author-reviewed".
- The guard runs on the `.nvmrc` Node version and on Node 24 (PREP-WORKBOOK-METHOD §4 rule 6).

## Also
- **Register the workbook** (domain Healthcare; roles Risk Adjustment Coder / HCC Coder / E/M Coder; level Intermediate) with `status: "review"`, as described above.
- **Path and roadmap:** prepare a path "Risk Adjustment & E/M Coder" at `/paths/hcc-em-coder` and its links from `/roadmaps/healthcare-coder`, the healthcare academy and the Home Health workbook. All of these stay hidden while `status` is `"review"`.
  - check:paths allows one path per roadmap, and `healthcare-coder` already has the Home Health path. Propose an option and report it, for example a new roadmap `risk-adjustment-coder` or a second path rule for healthcare. **Don't change the check:paths rule without approval.**
- **Reviewer pack:** generate `docs/review/PREP17-coder-review.md` for the coder. It lists every item with ID, claim and source, and has one blank column for "OK / change / remove" and a notes column. Make it printable and PDF-friendly. The coder reviews the content, not the code.
- **Deprecation scan first:** scan the healthcare lessons and the Home Health workbook for:
  - FY2026 codes or descriptions changed in FY2027;
  - V24-only HCC claims;
  - pre-2023 E/M rules for hospital/observation (history and exam counted for level);
  - deleted codes (for example 99201, the observation 99217–99220 series);
  - G2211 wording that conflicts with the 2027 final rule.

  **Report the list first.** Fix it in `fix/lesson15-healthcare` after the workbook, with `check:lesson-facts` rules. Those fixes also get a FULL review.
- **Guard:** add `test:prep-hcc-em` to predeploy (counts, code-validity and HCC-mapping records, E/M tests, the hidden-while-in-review rule: no hub, sitemap or nav entry while `status` is `"review"`).
- **Pages:** print in parts; every page under the homepage weight; budgets for the new pages only. No hub budget changes are needed while the workbook is hidden.
- **Docs:** update OPS-GUIDE (§9 entry, plus the one-line launch step) and `docs/PREP-WORKBOOK-METHOD.md` (the review-status flag).
- **Before running predeploy, stage new files.**

## Report, then STOP
1. Counts per section, plus verification counts (run every build / source-checked / author-reviewed / needs verification).
2. The CMS file names, dates and SHA-256 values used for the code and HCC checks.
3. Every source with the date you read it, including the exact PY2027 model and blend wording from the Rate Announcement and the exact 2027 G2211 wording from the final rule.
4. Confirmation that the workbook is hidden: no hub card, no sitemap entry, `noindex`, no nav links.
5. The path/roadmap option you propose.
6. The deprecation-scan list.
7. Page sizes; screenshots (390/1280, dark/light).
8. The path of the reviewer pack.

Run predeploy, push, and STOP before merge. No deploy.
