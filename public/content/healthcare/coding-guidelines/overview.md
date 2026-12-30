# Medical Coding Guidelines — Official Rules

Understanding and applying official coding guidelines is the foundation of accurate medical coding. These guidelines come from several authoritative sources that coders must follow.

**Analogy** — Knowing individual ICD-10-CM/CPT codes without knowing the guidelines is like knowing every traffic sign's meaning without knowing right-of-way rules. You can correctly identify "stop sign" or "yield sign" in isolation, but without the rules governing sequence and priority — who goes first at a 4-way stop, when a yield actually requires stopping — you'll still cause a collision. The guidelines are exactly this: the rules for how codes interact, sequence, and take priority over each other, not just what each one individually means.

```
Knowing a code's meaning        Knowing the guideline
"I21.3 = STEMI"             +   "Principal diagnosis = the condition
                                  established after study as chiefly
                                  responsible for the admission —
                                  so THIS is the code that goes first"
```

## Authoritative Sources

```conceptgrid
{
  "boxes": [
    { "title": "ICD-10-CM Official Guidelines", "description": "Published jointly by CDC/CMS/AHA/AHIMA. Updated annually, October 1", "color": "blue" },
    { "title": "CPT Guidelines", "description": "Published by AMA. In the front of the CPT code book, per-section. Updated January 1", "color": "purple" },
    { "title": "UHDDS", "description": "Applies to inpatient hospital reporting. Defines principal + additional diagnoses", "color": "amber" },
    { "title": "OGCR", "description": "The \"Bible\" for ICD-10-CM coding -- all coders must follow it", "color": "green" }
  ]
}
```

## Recent Guideline Changes — FY 2027 and FY 2026

The Official Guidelines are revised on the federal fiscal-year cycle (effective October 1; some years also bring an April 1 update). The current version is FY 2027 (October 1, 2026 – September 30, 2027); the last FY 2026 version was the April 2026 update. If you're studying from an older PDF or course material, these are the substantive changes to check for — a rule learned from an FY2023-or-earlier source may no longer be current.

**New in FY 2027** (CDC/NCHS FY 2027 tabular addenda and Official Guidelines):

- **Genetic disorders associated with neoplasms (QA1)** — a new category, for example QA1.71 (Lynch syndrome), QA1.790 and QA1.791 (familial cancer syndrome with pathogenic BRCA1 or BRCA2 mutation) and QA1.792 (Li Fraumeni syndrome). Chapter 17 is now "Congenital malformations, deformations, chromosomal abnormalities, and genetic disorders (Q00-QA1)".
- **BMI 19.9 or less split** — Z68.1 became Z68.18 (BMI 18.4 or less, adult) and Z68.19 (BMI 18.5-19.9, adult). The BMI rule below is unchanged.
- **Dilated cardiomyopathy expanded** — I42.0 became I42.00 (unspecified), I42.01 (familial-genetic) and I42.09 (other).
- **New personal history code** — Z86.17, personal history of Clostridioides difficile infection.

**Introduced in FY 2026 and still current in FY 2027:**

- **HIV coding/sequencing (Section I.C.1.a.2)** — the guideline for selecting and sequencing HIV-related codes was significantly revised. Notably: assign Z21 (asymptomatic HIV infection status) when a patient on antiretroviral treatment has no additional documentation of HIV disease, HIV-related illness, or AIDS; for pregnancy, O98.7 (HIV complicating pregnancy) is assigned only with documented *symptomatic* HIV disease or an HIV-related illness — an asymptomatic HIV-positive pregnant patient is coded Z21, not O98.7.
- **BMI coding** — Z68 (BMI) codes should now only be assigned when there is an associated, reportable diagnosis (such as obesity or anorexia) documented by the provider — BMI alone, without a linked reportable condition, is not sufficient. When documentation reflects a fluctuating BMI during the same encounter for the associated condition, code the most severe value.
- **Social Determinants of Health (SDoH) Z-codes** — expanded emphasis and code options for reporting SDoH factors such as homelessness (Z59.0-) and lack of access to health services (Z75.3), reflecting broader use of these Z-code categories.
- **New diabetes code** — E11.A (Type 2 diabetes mellitus without complications, in remission) was added in FY 2026; it did not exist in earlier fiscal years.
- **Expanded abdominal/pelvic pain codes (R10 category)** — significantly expanded for FY2026, including new flank pain codes (R10.A0–R10.A3), an expanded R10.2 (pelvic and perineal pain) requiring a laterality character, and a new multi-site pain code for pain in two or more distinct abdominal/pelvic locations.

**This list reflects verified, sourced changes as of this course's last update — it is not a substitute for the current official guidelines document.** Always confirm against the current-year ICD-10-CM Official Guidelines for Coding and Reporting (published jointly by CMS/CDC/NCHS, freely available on cms.gov and cdc.gov) before relying on a specific rule in practice.

## ICD-10-CM OGCR — Section I: Conventions

### Alphabetic Index vs Tabular List

```
ALWAYS verify in Tabular List after finding code in Index.
The Alphabetic Index is a guide, not the final authority.

Reasons to always check Tabular:
1. Verify correct code (Index can be misleading)
2. Read instructional notes (Includes, Excludes, Use additional)
3. Check for required additional characters
4. Identify required 7th character
5. Read Excludes1 and Excludes2 notes
```

### Placeholder Character (X)

```
Some codes require a placeholder "X" to allow for future expansion
or to fill positions before a 7th character.

Examples:
T14.90XA  Injury, unspecified — initial encounter
          ↑
          X is placeholder for position 6

T33.011A  Superficial frostbite of right ear, initial
T33.011D  same code, subsequent encounter
T33.011S  same code, sequela

Rules:
- X has no meaning by itself
- MUST be used exactly where the guideline specifies
- Cannot be omitted to shorten a code
```

### Abbreviations

```
NEC = Not Elsewhere Classifiable
  → Used when documentation is specific but no specific code exists
  → Coder must use "other specified" category
  → Example: "Type of arthritis not classified elsewhere"

NOS = Not Otherwise Specified
  → Equivalent to "unspecified" in code description
  → Use when documentation doesn't provide enough specificity
  → Example: Pneumonia NOS = J18.9

Important: Code to the highest specificity POSSIBLE based on documentation
If documentation just says "pneumonia" without organism — J18.9 is correct
If documentation says "staphylococcal pneumonia" — must code to J15.20
```

## Section II: Selection of Principal Diagnosis (Inpatient)

### The Principal Diagnosis Rule

```
Definition: "The condition established after study to be chiefly 
responsible for occasioning the admission of the patient to the 
hospital for care."

Key points:
✓ "After study" — final confirmed diagnosis after tests
✓ "Chiefly responsible" — the main reason for admission
✓ Not necessarily the patient's most severe condition
✓ Not the patient's primary or chronic condition
   (unless that is what brought them in)

Example 1:
Patient admitted with chest pain, rule out MI.
Final diagnosis: ST-elevation MI
Principal diagnosis: I21.3 (the MI — confirmed diagnosis after study)

Example 2:
Patient with COPD and diabetes admitted for acute COPD exacerbation.
Principal diagnosis: J44.1 (COPD with exacerbation — reason for admission)
Additional: E11.9 (Type 2 DM — complicating condition affecting care)
```

### Uncertain Diagnoses — Inpatient Only Rule

```conceptgrid
{
  "boxes": [
    { "title": "Inpatient", "description": "MAY code \"possible/probable/suspected/rule out\" AS IF CONFIRMED", "color": "blue" },
    { "title": "Outpatient", "description": "NEVER code uncertain diagnoses -- code the sign/symptom instead", "color": "red" }
  ]
}
```

```
Inpatient: MAY code "possible," "probable," "suspected," "likely,"
           "questionable," "rule out," or "working diagnosis"
           AS IF CONFIRMED.

Outpatient: NEVER code uncertain diagnoses.
            Code the sign/symptom instead.

Inpatient example:
Documentation: "Possible pulmonary embolism"
Code: I26.99 (Other pulmonary embolism without acute cor pulmonale)
NOT: R07.9 (chest pain) — don't code the symptom in inpatient

Outpatient example:
Documentation: "Possible pulmonary embolism"
Code: R07.9 (chest pain) or appropriate symptom
NOT: I26.99 — never code uncertain diagnoses outpatient
```

### Sequencing Rules for Common Conditions

#### Sepsis Sequencing

```
Case 1: Sepsis is the reason for admission
Sequence: Sepsis code first → Source of infection second

A41.9    Sepsis, unspecified organism
J18.9    Pneumonia, unspecified (source)
N17.9    Acute kidney injury (complication)
R65.20   Severe sepsis without septic shock (if applicable)

Case 2: Patient admitted for localized infection that DEVELOPS into sepsis
Sequence: Sepsis first (now the reason for continued stay)

A41.01   Sepsis due to MRSA
L03.111  Cellulitis of right arm (original infection)

Case 3: Postprocedural sepsis
T81.44XA Sepsis following a procedure — initial encounter
A41.9    Sepsis, unspecified (code the organism additionally)
```

#### Obstetric Coding Rules

```
For obstetric patients: ALWAYS sequence the obstetric condition first
even if the non-obstetric condition required more care.

Chapter 15 (O00-O9A) codes always take sequencing priority.

Example: Pregnant patient admitted for appendectomy:
O28.0    Encounter for supervision of normal first pregnancy
K35.80   Acute appendicitis (additional code)

7th character for obstetric codes:
0 = unspecified trimester
1 = first trimester  
2 = second trimester
3 = third trimester
9 = not applicable/unspecified
```

## Section III: Reporting Additional Diagnoses

```
Report additional diagnoses when they:
1. Affect patient care during the stay
   (monitoring, evaluation, treatment, increase in nursing care)
2. Are present and affect management
3. Require additional nursing care or monitoring
4. Extend length of stay

DO NOT report:
- Conditions previously treated and no longer active
- Incidental findings not affecting management
- Conditions ruled out (for inpatient, only if not confirmed)
```

## Section IV: Outpatient Guidelines

### First-Listed Diagnosis (Outpatient Equivalent of Principal)

```
For outpatient visits, sequence the diagnosis, condition, 
problem, or other reason for the encounter.

Specific rules:
1. Code confirmed diagnoses, NOT "possible/probable/suspected"
2. Code chronic conditions treated at every visit
3. For preventive visits: use Z code as principal
4. For diagnostic tests: code reason for the test

Examples:
Office visit for type 2 diabetes management:
E11.9    Type 2 diabetes mellitus without complications (first-listed)
Z79.4    Long-term use of insulin (additional)

Radiology — chest X-ray for shortness of breath, no diagnosis given:
R06.00   Dyspnea, unspecified (first-listed, the reason for the test)
```

### Signs and Symptoms Rule

```
Code signs and symptoms when:
- No diagnosis has been established
- Signs/symptoms are not routinely associated with the condition

Do NOT code signs/symptoms when:
- Definitive diagnosis explains them
- They are integral to the confirmed diagnosis

Correct:
Diagnosed with COPD → Code J44.1 (COPD)
Do NOT add R06.00 (dyspnea) — it's a routine sign of COPD

Correct:  
Chest pain, no diagnosis established → Code R07.9 (chest pain)
```

## High-Risk Coding Areas (Audit Targets)

```
1. Sepsis — incorrect sequencing, using "urosepsis"
2. Pressure ulcers — stage documentation required
3. Malnutrition — must be documented by physician
4. Respiratory failure — when to add code
5. BMI/Obesity — Z68 requires an associated, reportable diagnosis (e.g. obesity, anorexia) documented by the provider; BMI value alone is not sufficient (FY 2027 Official Guidelines; rule unchanged since FY 2026)
6. POA indicators — incorrect assignment
7. CC/MCC capture — documentation doesn't support the code
8. Unspecified codes — when specific codes available
9. Incorrect principal diagnosis — changes DRG, reimbursement
10. Missing codes — HCC capture for Medicare Advantage
```

## HCC Coding — Medicare Advantage

```
HCC = Hierarchical Condition Category
Used by CMS to risk-adjust Medicare Advantage payments.
RAF score = Risk Adjustment Factor (the member's risk score)

Payment year 2027 (CY 2027 Rate Announcement, CMS, 2026-04-06):
  MA outside PACE: risk scores come from the 2024 CMS-HCC model (V28)
  alone, with no blend
  PACE: 50% 2024 CMS-HCC model + 50% 2017 CMS-HCC model
  ESRD: 2023 ESRD models (PACE: 50% 2023 + 50% 2019 ESRD models)

Hierarchies: within a family only the most severe HCC counts.
  Diabetes: HCC 37 (chronic complications) drops HCC 38, and in V28
  HCCs 36, 37 and 38 carry the same payment weight.
  More codes do not mean more payment: a code with no HCC, or an HCC
  dropped by a hierarchy, adds nothing to the score.

Specificity that changes the V28 category (CMS 2027 mapping file):
  CKD stage 3a N18.31 → HCC 329; stage 3b N18.32 → HCC 328
  Heart failure unspecified I50.9 → HCC 226; acute on chronic
  diastolic I50.33 → HCC 224, which drops HCC 226
  Depression unspecified F32.A → no HCC
  Diabetic foot ulcer E11.621 → HCC 37 and HCC 383

Key principle: code only what the provider documents and the record
supports. Never add or upgrade a code to raise the score: unsupported
HCCs are what risk adjustment data validation (RADV) audits recover.
```

## Interview Questions

**What are the UHDDS guidelines and why do they matter?**
UHDDS (Uniform Hospital Discharge Data Set) defines standard data elements for inpatient hospital reporting, including the definition of principal and additional diagnoses. The definition of principal diagnosis ("established after study to be chiefly responsible for occasioning the admission") comes from UHDDS. These guidelines directly impact DRG assignment and hospital reimbursement. Incorrect principal diagnosis sequencing is one of the most common compliance issues in hospital coding.

**What is the difference between inpatient and outpatient coding rules for uncertain diagnoses?**
Inpatient (acute care): Code uncertain diagnoses (probable, possible, suspected, rule out, working diagnosis) as if confirmed. This is because the physician is making a clinical judgment that will be tested and confirmed before discharge. Outpatient: NEVER code uncertain diagnoses — only code confirmed conditions or the symptom/sign that brought the patient in. Outpatient encounters have limited time and testing — a "probable UTI" might be a wrong assumption. Code what you know: the symptom (R30.0 dysuria) not the uncertainty (not UTI).

## Try It (2 Minutes)

A patient is admitted with documentation reading "possible pulmonary embolism, rule out." Using the Uncertain Diagnoses rule above:

1. Is this an inpatient or outpatient scenario, based on the word "admitted"?
2. Per the rule, do you code this as if confirmed, or do you code only the symptom?
3. Now imagine the exact same documentation in an outpatient clinic visit instead — does your answer change?

You should land on: inpatient — code I26.99 as if confirmed; but the same documentation in an outpatient setting would require coding only the symptom (e.g., R07.9 chest pain), never the uncertain diagnosis. Same words, different setting, genuinely different correct code — that's the whole point of this rule.
