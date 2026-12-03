# Home Health Coding Certifications — BCHH-C, HCS-D, COS-C, HCS-O

_Last verified: 3 Dec 2026 against official sources (existing interview-bank sources, cross-checked)._

## It's not one credential — it's four

This page used to treat "BCHHC" as a single, ambiguously-administered credential. It isn't one. There are four real, separate home-health-related credentials, from different issuers, testing different things:

| Credential | Full name | Issuer | Tests |
|---|---|---|---|
| **BCHH-C** | Board Certified Home Health – Coding | WellSky | Coding competency, regulatory knowledge, documentation, OASIS |
| **HCS-D** | Home Care Coding Specialist – Diagnosis | Board of Medical Specialty Coding & Compliance (BMSC) | Home health coding competency (same skill area as BCHH-C, different issuer) |
| **COS-C** | Certificate for OASIS Specialist – Clinical | OASIS Certificate & Competency Board (OCCB) | OASIS assessment competency — a clinician skill, not coding |
| **HCS-O** | (OASIS-focused credential) | Board of Medical Specialty Coding & Compliance (BMSC) | OASIS-specific knowledge, alongside HCS-D |

Treat none of the four as swappable for another. BCHH-C and HCS-D sit in the same lane — proving coding skill — just issued by two separate bodies. COS-C and HCS-O sit in a different lane entirely: they're about doing the OASIS assessment itself, a clinician's task, not a coder's.

This page focuses on **BCHH-C** specifically, since it's the credential this technology's URL and content are built around — but check the table above before assuming it's the only option, or that any of the four can substitute for another.

---

## BCHH-C Exam Overview

| Detail | Info |
|--------|------|
| Certifying Body | WellSky |
| Exam Format | Multiple choice, case-based scenarios (verify current format at WellSky's own site before a scheduled exam) |
| Prerequisites | Experience in home health coding recommended |
| Renewal | Every 2 years with continuing education (verify current requirement at WellSky's own site) |
| Focus Areas | ICD-10-CM, OASIS, PDGM, coding guidelines |

---

## Core Knowledge Areas

### 1. ICD-10-CM for Home Health
- Code structure and conventions (NEC, NOS, Excludes1, Excludes2)
- Principal/primary diagnosis selection
- Sequencing rules for home health setting
- Combination codes (HTN+HF+CKD, DM+CKD)
- Wound coding: pressure (L89), non-pressure (L97), post-surgical (T81)
- 7th character selection: A (active treatment), D (subsequent), S (sequela)

### 2. OASIS Assessments
| Type | Trigger | Timing |
|------|---------|--------|
| SOC | First skilled visit | Within 5 days |
| ROC | Returns from hospital | Within 48 hours (2 calendar days) |
| REC | Recertification | Near end of 60-day episode |
| SCIC | Acute change in condition | Within episode |
| DC | Discharge | At last visit |

**Who fills OASIS:** SN (RN/LPN), PT, SLP can complete OASIS at any timepoint independently. OT cannot independently establish eligibility (can't be the sole qualifying service at SOC), but can complete SOC OASIS once another discipline already has, and can independently complete Discharge/Recertification OASIS (effective Jan 1, 2022 CMS rule change).

### 3. PDGM — Patient-Driven Groupings Model
Five classification factors per 30-day payment period:
1. **Timing** — Early (1st period) vs Late (subsequent)
2. **Admission source** — Community vs Institutional (post-hospital)
3. **Clinical grouping** — 12 groups based on primary ICD-10-CM code
4. **Functional level** — Low/Medium/High from OASIS functional items
5. **Comorbidity adjustment** — None/Low/High from secondary diagnoses

**12 PDGM Clinical Groups (corrected to match official CMS naming — verify against current CMS PDGM documentation):**
Musculoskeletal Rehabilitation · Neuro/Stroke Rehabilitation · Wounds · MMTA–Surgical Aftercare · MMTA–Cardiac and Circulatory · MMTA–Endocrine · MMTA–GI/GU · MMTA–Infectious Disease, Neoplasms, Blood-Forming Diseases · MMTA–Respiratory · MMTA–Other · Behavioral Health · Complex Nursing Interventions

### 4. Homebound Documentation
- Leaving home requires considerable effort due to illness/injury
- Brief absences allowed: medical appointments, religious services, adult day care
- Must document specific limitation, distance/effort to leave, assistance needed
- Examples: SOB on exertion, non-weight-bearing, severe cognitive impairment

---

## High-Yield Coding Scenarios

### HTN + CHF + CKD Stage 3
```
I13.0   HTN with HF and CKD stages 1–4
I50.22  Chronic systolic heart failure
N18.3   CKD stage 3
Z79.4   Long-term insulin use (if applicable)
```
Never code I10 separately when I13.0 applies.

### CVA Sequela in Home Health
```
I69.354  Hemiplegia left non-dominant (default if dominance not documented)
I69.320  Aphasia following cerebral infarction
```
Never code the acute stroke (I63-) — sequela codes imply post-infarction.

### Wound Dehiscence with Wound VAC
```
T81.31XA  Disruption of external operation wound — 7th char A (active treatment)
Z48.89    Aftercare following surgery
```
Wound VAC present = active treatment = A. No wound VAC = D.

### Diabetes Full Scenario
Patient: T2DM + CKD stage 3 + anemia of CKD + insulin
```
E11.22  T2DM with diabetic CKD
N18.3   CKD stage 3
D63.1   Anemia in CKD
Z79.4   Long-term insulin use
```

---

## Exam Preparation Strategy

### 6-Week Study Plan
| Week | Focus |
|------|-------|
| 1–2 | ICD-10-CM conventions, NEC/NOS, Excludes1/2, combination codes |
| 3 | OASIS types, timing, who fills, clinical documentation |
| 4 | PDGM — 5 factors, 12 clinical groups, LUPA thresholds |
| 5 | High-frequency coding scenarios: wounds, CVA, diabetes, HTN combos |
| 6 | Mock exams + timed practice cases |

### Key Resources
- AAPC Home Health coding curriculum
- CMS ICD-10-CM Official Guidelines (free on CMS.gov)
- CMS PDGM Final Rule and fact sheets
- OASIS Data Specifications (current version)

:::simple
**Should you get this certification?** Get the one that matches your actual job — coder vs. clinician decides which of the four fits.

**One-line idea:** Which credential to get depends on whether you code charts or assess patients.

**Everyday comparison:** Like a driver's license versus a vehicle inspector's certificate — both are about cars, but one certifies the driver and the other certifies the inspection.

| You are a... | Get... | Because |
|---|---|---|
| Home health medical coder | BCHH-C (WellSky) or HCS-D (BMSC) | Both certify ICD-10-CM coding competency — pick based on what your employer/job posting names |
| Clinician doing OASIS assessments | COS-C (OCCB) or HCS-O (BMSC) | These certify OASIS assessment skill, not coding |
| Not sure which your employer wants | Check the job posting's exact wording | "BCHH-C or equivalent" usually means any coding-focused one of the four is acceptable |

**Try it in 2 minutes:** A job posting asks for "HCS-D or BCHH-C preferred." Does holding COS-C satisfy that requirement?

**Answer:** No — COS-C certifies OASIS assessment skill, not coding. The posting is asking for a coding credential; COS-C tests a different skill entirely.

**Common mistake + fix:** Assuming all four names are just regional variants of "the same" home health certification. Fix: check the issuer and what's actually tested — coding vs. OASIS assessment — before treating any two as equivalent.

**Memory line:** Coding → BCHH-C or HCS-D. OASIS assessment → COS-C or HCS-O.
:::

---

## Practice Questions

**Q: A patient had a stroke 4 months ago. She now has right hemiplegia (non-dominant). What code?**
I69.351 — Hemiplegia and hemiparesis following cerebral infarction, right non-dominant side.

**Q: Wound VAC is removed. Dressing changes only. Which 7th character?**
D — Subsequent encounter. No active wound VAC = routine healing.

**Q: OT evaluates a patient for home health. Can OT complete the OASIS?**
Conditionally. SN, PT, and SLP can complete OASIS at any timepoint independently. OT cannot independently establish eligibility — OT alone can't be the sole qualifying service at Start of Care — but OT can complete the SOC OASIS once another discipline (SN, PT, or SLP) already has, and can independently complete Discharge and Recertification OASIS on its own.

**Q: Patient has HTN + ESRD + CHF. Which combination code?**
I13.11 — Hypertensive heart and chronic kidney disease, heart failure, ESRD.

**Q: Primary diagnosis places patient in Wound Care clinical group. What is needed?**
A wound-related primary ICD-10-CM code — such as L89.x (pressure ulcer), L97.x (non-pressure ulcer), or T81.31xD (surgical wound dehiscence).
