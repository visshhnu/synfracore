# BCHHC Fundamentals

**Analogy** — The four coverage criteria below work like the legs of a table — remove any one and the whole thing collapses, regardless of how solid the other three are. A patient can be genuinely homebound and have a genuine skilled need, but without a signed physician's plan of care, the claim still doesn't stand.

## Medicare Home Health — Four Coverage Criteria
ALL four must be met simultaneously:
1. **Homebound**: Leaving home requires considerable effort due to illness/injury
2. **Skilled service**: Requires SN, PT, OT, or SLP
3. **Physician's care**: Certified plan of care (Form 485) every 60 days
4. **Reasonable and necessary**: Appropriate for condition and goals

## Who Fills OASIS?
| Clinician | Can Complete OASIS |
|-----------|------------------|
| SN (RN/LPN) | ✅ Yes |
| PT | ✅ Yes |
| SLP/ST | ✅ Yes |
| OT | ⚠️ Conditional — can complete SOC OASIS only after another discipline (SN, PT, or SLP) has already established Medicare eligibility; can independently complete Discharge and Recertification OASIS |

(SN = Skilled Nursing, PT = Physical Therapy, OT = Occupational Therapy, SLP/ST = Speech-Language Pathology.)

## OASIS Assessment Types
| Type | Trigger | Required Timing |
|------|---------|----------------|
| SOC (Start of Care) | First skilled visit | Within 5 calendar days |
| ROC (Resumption of Care) | Returns from inpatient | Within 48 hours (2 calendar days) |
| REC (Recertification) | Episode renewal | Near end of 60-day episode |
| SCIC (Significant Change in Condition) | Acute change, no hospitalisation | Within episode |
| DC (Discharge) | Last visit | At discharge |

## ICD-10-CM Key Conventions
- **NEC** (Not Elsewhere Classified): specific documentation, no specific code
- **NOS** (Not Otherwise Specified): vague documentation, use unspecified code
- **Excludes1**: cannot code together — mutually exclusive
- **Excludes2**: separate conditions — CAN code both if both present
- **Code first**: underlying condition before manifestation
- **Use additional code**: add detail (organism, laterality, drug use)

:::simple
**One-line idea:** These are just the "fine print" rules coders follow so two different coders pick the same code for the same chart.

**Everyday comparison:** Like the boxes on a railway reservation form — specific boxes for specific situations, and the form tells you which other box to fill in too.

**The parts:**

| Rule | What it means |
|---|---|
| NEC | Doctor's note was specific, but no exact code exists — pick the closest "not elsewhere classified" code |
| NOS | Doctor's note was vague — use the general "not otherwise specified" code |
| Excludes1 | Never code both together — they can't happen at the same time. Exception: can code both if the two conditions are unrelated (Guideline I.A.12.a) |
| Excludes2 | Can code both — they're separate conditions that can coexist |

**Try it in 2 minutes:** A chart says "diabetes with foot ulcer." The ICD-10-CM entry for the foot ulcer code carries a "code first" note pointing at diabetes. Which code goes first on the claim?

**Answer:** Diabetes goes first. A "code first" note means the underlying condition (diabetes) is sequenced before the manifestation (the foot ulcer).

**Common mistake + fix:** Treating Excludes1 and Excludes2 as the same "don't code together" rule. Fix: Excludes1 means never together (unless the conditions are genuinely unrelated); Excludes2 means together is fine.

**Memory line:** Excludes1 = normally pick one; Excludes2 = both are fine.
:::

## Primary Diagnosis Selection (Home Health)
- Must DIRECTLY relate to the skilled service need
- Must SUPPORT homebound status
- Must be the condition the skilled service is ACTIVELY TREATING
- Wrong primary diagnosis → wrong PDGM (Patient-Driven Groupings Model — Medicare's home health payment model) clinical group → wrong reimbursement

## OASIS Data Collection Protocol

### Start of Care (SOC)
The SOC OASIS (Outcome and Assessment Information Set — the standardized home health patient assessment tool) captures baseline functional status when a patient first begins home health. The clinician assesses:
- Functional abilities (ambulation, transferring, bathing, dressing, eating, toileting)
- Cognitive and behavioral patterns
- Pain, vision, hearing, skin integrity
- Medications and medication management ability
- Equipment and supplies needed

### OASIS M Codes — High-Yield Items
| OASIS Item | What it Captures | PDGM Impact |
|-----------|-----------------|-------------|
| M1800-M1860 | ADL/IADL function | Functional level (Low/Medium/High) |
| M1021/M1023 | Primary/secondary diagnosis | Clinical group assignment |
| M1033 | Risk for hospitalization | Comorbidity adjustment |
| M0090 | Response date | Episode timing |

## Homebound Status — Documentation Standards

### What Qualifies
A patient is homebound when leaving home requires a **considerable and taxing effort** due to illness, injury, or functional limitation. CMS (Centers for Medicare & Medicaid Services) requires specific documentation:
- The **specific limitation** (non-weight-bearing, severe dyspnea, cognitive impairment)
- The **effort required** (requires wheelchair, two-person assist, significant fatigue)
- Not just "patient is weak" or "patient is elderly"

### Allowable Absences
Homebound patients may leave for:
- Medical appointments (physician, therapy, dialysis, chemotherapy)
- Religious services
- Adult day care programs
- Infrequent, short duration outings (barber, family event)
These do not break homebound status if documented appropriately.

:::simple
**One-line idea:** "Homebound" doesn't mean never leaving the house — it means leaving is a real physical struggle, not a lifestyle choice.

**Everyday comparison:** Like the difference between someone who can't climb stairs without help and someone who just prefers the ground floor.

**The parts:**

| Documentation must show | Example |
|---|---|
| The specific limitation | Non-weight-bearing, severe dyspnea |
| The effort required | Wheelchair, two-person assist |
| What's NOT enough on its own | "Patient is weak" or "patient is elderly" |

**Try it in 2 minutes:** A patient goes to a grandchild's birthday party once. Does that one outing, by itself, break homebound status?

**Answer:** No. An infrequent, short-duration outing like a family event doesn't break homebound status, as long as it's documented appropriately.

**Common mistake + fix:** Assuming any outing at all disqualifies a patient. Fix: infrequent, short outings like a family event don't break homebound status if documented properly.

**Memory line:** Rare, short outings are fine — homebound is about effort, not isolation.
:::

## ICD-10-CM — Quick Reference for Home Health

### Code Structure Review
- Positions 1-3: Category (e.g., I50 = Heart failure)
- Position 4: Etiology or body part
- Position 5: Severity or laterality
- Position 6: Additional specificity
- Position 7: 7th character extensions (encounter type, laterality)

### Placeholder X
When a code requires a 7th character but has fewer than 6 meaningful characters before it, the letter X fills every empty position up to the 6th:
```
T36.0X1A — Poisoning by penicillins, accidental (unintentional), initial encounter
S00.03XA — Contusion of scalp, initial encounter
```
In T36.0X1A, position 5 has nothing meaningful to record, so it's filled with X. In S00.03XA, positions 4 and 5 already carry real detail — position 6 is the one with nothing meaningful to record, so that's the one filled with X instead.

:::simple
**One-line idea:** An ICD-10-CM code works like a PIN code — each position has its own fixed meaning, and the 7th position needs every position before it filled in, even with a placeholder.

**Everyday comparison:** Like a 7-digit PIN code where the last digit is a checksum — if the digits before it are shorter than expected, the gap still has to be filled with a zero, not left blank, before the checksum digit.

**The parts:**

| Position | Meaning |
|---|---|
| 1-3 | Category (e.g., I50 = Heart failure) |
| 4-6 | Detail — etiology, site, severity, laterality, whichever apply |
| 7 | Extension (encounter type: A/D/S and similar — not laterality) |

**Try it in 2 minutes:** S00.03XA has real characters at positions 1-3, 4, and 5, but nothing meaningful at position 6. Which position gets filled with "X," and why?

**Answer:** Position 6. Positions 4 and 5 already carry real detail (0 and 3), but the code still needs a 7th-character extension (A) — so the one remaining empty position before it, position 6, is held with "X" rather than skipped.

**Common mistake + fix:** Dropping the "X" placeholder and jumping straight from the last meaningful digit to the 7th character. Fix: every empty position up to the 6th must be filled with "X" — never skipped, regardless of how many positions that actually is.

**Memory line:** No skipping positions — "X" holds every empty seat up to the 6th.
:::

## Try It (2 Minutes)

Using the Who Fills OASIS table above:

1. A physical therapist wants to independently complete a patient's SOC OASIS. Is that allowed?
2. An occupational therapist wants to do the same, on a patient where PT has already established eligibility. Is that allowed?
3. If only OT services are ordered for a patient from day one (no SN, PT, or SLP ever involved), who would need to be brought in to get the SOC OASIS completed?

Question 1: yes for PT, since PT is explicitly listed as able to complete OASIS. Question 2: yes for OT in this specific scenario too, since PT already established eligibility first. OT completing the SOC OASIS itself is allowed once that condition is met. Question 3 is different. If OT is the *only* service ordered from the start, no discipline has established eligibility yet, so an SN, PT, or SLP would still need to be brought in. OT alone can never be the sole qualifying service at Start of Care, even though it can complete the OASIS paperwork once someone else has already qualified the patient.
