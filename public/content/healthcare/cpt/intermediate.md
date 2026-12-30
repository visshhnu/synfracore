# CPT Intermediate Topics

## E&M Coding In Depth (2021+ Rules)

```
OFFICE/OUTPATIENT E&M (99202-99215):
  Level based on MDM complexity OR total time on date of service

  MEDICAL DECISION MAKING (MDM):
    Straightforward (99202/99212):
      Problems: 1 self-limited or minor
      Data: minimal or none
      Risk: minimal

    Low complexity (99203/99213):
      Problems: 2+ self-limited, OR 1 stable chronic, OR 1 acute uncomplicated
      Data: limited, 1 of 2 categories: any 2 of (unique test ordered,
        unique test result reviewed, unique external note reviewed),
        or an assessment needing an independent historian
      Risk: low (the AMA table gives no examples at this level)

    Moderate complexity (99204/99214):
      Problems: 1+ chronic illness with exacerbation/progression, OR 2+ stable chronic,
        OR undiagnosed new problem with uncertain prognosis, OR acute illness with
        systemic symptoms, OR acute complicated injury
      Data: moderate, 1 of 3 categories: (1) any 3 of tests ordered, results
        reviewed, external notes reviewed, independent historian; (2) independent
        interpretation of a test (not separately reported); (3) discussion of
        management with an external physician/QHP/appropriate source
      Risk: moderate (e.g., managing prescription drugs, or deciding on
        minor surgery when the patient has risk factors)

    High complexity (99205/99215):
      Problems: 1+ chronic illness with severe exacerbation, OR acute/chronic illness posing threat
      Data: extensive, 2 of the 3 moderate categories
      Risk: high (e.g., drug therapy requiring intensive monitoring for toxicity;
        decision regarding hospitalization)

  TIME-BASED CODING (total time on date of service; minimums, must be met or exceeded):
    New: 99202 15 | 99203 30 | 99204 45 | 99205 60 minutes
    Established: 99212 10 | 99213 20 | 99214 30 | 99215 40 minutes
    Count: face-to-face + prep, documentation, coordination of care
    Do NOT count time for separately billable services

NEW vs ESTABLISHED:
  New: not seen by this physician OR same group/same specialty in 3 years
  Established: seen within 3 years
  When in doubt: check the record for a service in the past 3 years; never default to new
```

## Emergency Department and Critical Care

```
ED E&M (99281-99285):
  Level by MDM only (since January 1, 2023)
  No new vs established distinction in ED
  Time is not used to select ED levels (AMA: ED care is given at variable intensity)
  99285: high complexity (psychiatric crisis, multi-system trauma)

CRITICAL CARE (99291-99292):
  Requires physician direct delivery of care (not just supervision)
  First 30-74 minutes: 99291
  Each additional 30 minutes: 99292 (add-on)
  Cannot bill E&M on same day as critical care for same condition
  Time must be documented (start/stop or total minutes)

PROLONGED SERVICES (99417 / G2212):
  For office E&M selected by time, when time goes past the highest level
  CPT 99417: each additional 15 minutes beyond the 99205/99215 minimum
    99205 + 99417 from 75 minutes; 99215 + 99417 from 55 minutes
  Medicare: report HCPCS G2212 instead of 99417 (CMS, since 2021)
    99205 + G2212 from 89 minutes; 99215 + G2212 from 69 minutes
    one more unit for each further full 15 minutes
  Must already be at highest level to add prolonged service
```

## Surgical Procedures — Common Scenarios

```
ENDOSCOPY RULES:
  Upper GI (43xxx): esophagus, stomach, duodenum
  Lower GI (45xxx): colon, rectum
  When multiple procedures during same endoscopy:
    List highest valued procedure first
    Other procedures get -51 modifier (if not add-on/exempt)
  Diagnostic colonoscopy becomes surgical: use surgical code + -33 (preventive)

MATERNITY CODING:
  Global OB package (59400/59510): antepartum, delivery, postpartum
  Antepartum only (59425/59426): if another physician delivers
  Vaginal delivery: 59400 | C-section: 59510
  VBAC: 59610 (vaginal after C-section) | Failed VBAC: 59618
  Additional procedures during delivery coded separately

OPHTHALMOLOGY:
  Eye exam codes: 92002/92004 (new) | 92012/92014 (established)
  Different from standard E&M — cannot bill both on same day
  Cataract: 66984 extracapsular vs 66982 complex
  Intravitreal injection: 67028 (anti-VEGF for macular degeneration)
```

## Study Resources
- **AAPC CPC Exam Prep** — current edition, organized by exam domain
- **AHA Coding Clinic for HCPCS** — quarterly E&M and CPT guidance
- **RVU calculator** (CMS website) — understand why codes pay what they do
- **AAPC local chapters** — monthly meetings, networking, coding scenarios
