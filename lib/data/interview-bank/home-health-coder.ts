import type { InterviewQuestion } from "./types";

// Original questions for the Home Health Medical Coder role (IP-6 §B).
// Regulatory facts used here were verified 1 Dec 2026 against CMS/CDC
// sources (OASIS-E2 effective 1 Apr 2026; all-payer OASIS effective
// 1 Jul 2025; ICD-10-CM FY2027 effective 1 Oct 2026 - 30 Sep 2027; CY2027
// HH PPS final rule effective 1 Jan 2027; RCD states and the California
// expansion for billing periods from 18 Jan 2027) — see the task record
// for sources. No dollar amounts, percentages, or specific case-mix
// weights/thresholds are stated anywhere, since those change every rule
// cycle — guidance instead says "check the current year's rule." Every
// ICD-10-CM code written here is checked by scripts/validate-interview-
// bank.mjs against data/icd10cm/fy2027-billable-codes.txt and
// fy2027-categories.txt, parsed directly from CMS's FY2027 order file —
// never hand-typed into that file and trusted blind. Scenario/chart
// questions use fictional, de-identified patients only.

export const questions: InterviewQuestion[] = [
  // ───────────────────────── icd10-conventions (8: 3 fresher, 3 mid, 2 senior) ─────────────────────────
  {
    id: "home-health-coder-conv-001",
    role: "home-health-coder",
    topic: "icd10-conventions",
    level: "fresher",
    question:
      "What does an Excludes1 note mean versus an Excludes2 note, and why does mixing them up cause a real coding error?",
    answer:
      "An Excludes1 note means the two conditions can never be coded together — they're mutually exclusive, either because one is inherent to the other or because they represent the same clinical concept stated two different ways. An Excludes2 note means the excluded condition is not part of the condition being coded, but a patient can have both at the same time, so both codes may be assigned together when the record supports it. Treating an Excludes1 as if it were an Excludes2 causes an impermissible code combination to go out on a claim, which can trigger a denial or, worse, pass review and misrepresent the patient's real clinical picture. Treating an Excludes2 as if it were an Excludes1 causes the coder to drop a real, documented secondary condition that should have been captured, understating the patient's comorbidity burden.",
    lookFor: [
      "defines Excludes1 as mutually exclusive, never coded together",
      "defines Excludes2 as 'not part of' but codable together when both are documented",
      "names a concrete consequence of confusing the two in either direction",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-conv-002",
    role: "home-health-coder",
    topic: "icd10-conventions",
    level: "fresher",
    question:
      "A code description uses the word 'with' — what does the Alphabetic Index's convention for 'with' tell you about how to read that term?",
    answer:
      "In the ICD-10-CM Alphabetic Index, the word 'with' or 'in' appearing immediately after a main term should be interpreted as 'associated with' or 'due to,' and the guidelines direct the coder to assume a causal or associated relationship between the two conditions unless the documentation explicitly states otherwise or another guideline directs differently. This matters most for diabetes and its complications [E08-E13], and for hypertension with heart or kidney disease [I11-I13]: if a patient's chart lists diabetes and a complication like chronic kidney disease, the coder links them with a combination code by default, even if the physician's note never spells out the word 'due to.' Overriding that presumption requires the physician to document the conditions as unrelated; a coder can't just decide the link looks implausible and skip the combination code on their own judgment.",
    lookFor: [
      "explains 'with' in the Index means an assumed causal/associated link",
      "states the presumption holds unless documentation or another guideline says otherwise",
      "gives diabetes or hypertension-with-X as the example this convention is best known for",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-conv-003",
    role: "home-health-coder",
    topic: "icd10-conventions",
    level: "fresher",
    question:
      "What is a 7th character, and what happens if you report a code that requires one without it?",
    answer:
      "A 7th character is an extra position some ICD-10-CM codes require to capture information the rest of the code can't, most commonly the episode of care for an injury (A for initial encounter, D for subsequent encounter, S for sequela) or laterality-adjacent detail for certain categories. When a code's placeholder requires a 7th character but the category code itself is shorter than seven characters, placeholder X characters fill the unused positions so the 7th character lands in the correct spot — for example, a code needing a placeholder before a 7th character literally gets an X in that slot. Submitting the code without its required 7th character makes it invalid at the level of specificity the code set demands, which isn't a minor omission — the claim can reject outright, since an incomplete code isn't a billable code at all.",
    lookFor: [
      "explains what a 7th character represents (episode of care, e.g. A/D/S for injuries)",
      "explains placeholder X fills unused positions so the 7th character lands correctly",
      "states the consequence: the code isn't valid/billable without it",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-conv-004",
    role: "home-health-coder",
    topic: "icd10-conventions",
    level: "mid",
    question:
      "What's the difference between 'code first' and 'use additional code' instructional notes, and how does each change the order you sequence codes in?",
    answer:
      "A 'code first' note appears under a manifestation code and tells the coder that the underlying cause has to be sequenced before it — the manifestation code is never allowed to stand as the first-listed diagnosis when its underlying cause is known and documented. A 'use additional code' note appears under an etiology code and tells the coder to add a code for the associated manifestation or complication if it's present and documented, but it doesn't dictate the manifestation's position the way 'code first' does for the etiology. Getting this backwards — sequencing a manifestation code first when a 'code first' note exists — is a sequencing error that can misrepresent what's driving the episode of care, which matters directly for home health since the primary diagnosis drives PDGM's clinical grouping.",
    lookFor: [
      "defines 'code first' as forcing the underlying cause ahead of the manifestation",
      "defines 'use additional code' as an instruction on the etiology code to add a related code",
      "connects the sequencing error to a real consequence (claim accuracy, PDGM clinical grouping)",
    ],
    followUp:
      "Can you think of a manifestation/etiology pair where this comes up often in home health?",
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-conv-005",
    role: "home-health-coder",
    topic: "icd10-conventions",
    level: "mid",
    question:
      "A chart only supports coding a condition to the category level, with no further specificity documented anywhere. Is that category code billable, and how do you handle it?",
    answer:
      "Whether a category-level code is billable depends entirely on that category's own structure — some categories are billable at three characters with no further subdivisions required, while most require drilling down to a more specific subcategory or full code before the code is considered valid at full specificity. A coder can't assume a three-character category is automatically billable just because nothing more specific was documented; the code set itself, not the documentation gap, determines whether that category is a billable endpoint. If the category does require more specificity and the chart doesn't support it, the right move is a documentation query back to the ordering physician or clinician asking for the missing detail, rather than guessing at a plausible subcategory or defaulting to an 'unspecified' code out of convenience when a query could resolve it.",
    lookFor: [
      "states billability depends on the category's own structure, not documentation alone",
      "rejects the idea that insufficient documentation makes a category automatically billable",
      "recommends a documentation query over guessing or defaulting to unspecified",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-conv-006",
    role: "home-health-coder",
    topic: "icd10-conventions",
    level: "mid",
    question:
      "What does an 'includes' note under a category tell you, versus an 'inclusion term' listed under a specific code?",
    answer:
      "A category-level 'includes' note defines or clarifies the overall content of that whole category — it describes what the category as a block is meant to cover, applying to every code beneath it. An inclusion term listed under one specific code is narrower: it's a list of the various diagnostic terms, synonyms, or clinical presentations the coder can expect to see documented that should all be assigned to that exact code, functioning as a cross-reference between real-world clinical language and that one code's definition. Confusing the two leads to a coder either narrowing their reading of an entire category based on language that only applied to one specific code within it, or assuming a term listed for one code generalizes to the whole category when it doesn't.",
    lookFor: [
      "distinguishes category-level 'includes' (scopes the whole category) from code-level inclusion terms (scope one code)",
      "explains inclusion terms work as a synonym/clinical-language cross-reference",
      "names the error: applying one level's scope to the other",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-conv-007",
    role: "home-health-coder",
    topic: "icd10-conventions",
    level: "senior",
    question:
      "You're training a new coder who keeps treating every 'code also' note the same way they treat 'code first.' How do you correct that, and why does it matter for sequencing audits explicitly?",
    answer:
      "'Code also' notes tell the coder that two conditions may need to be coded together and that a particular sequence may be appropriate, but unlike 'code first,' they don't mandate one fixed order the way a manifestation code's relationship to its etiology does — the real sequence is often driven by the specific clinical circumstances of the encounter rather than a fixed rule baked into the note itself. Teaching a new coder to flatten every instructional note into the same mandatory sequencing rule produces errors that are hard to catch downstream, because the resulting code order looks plausible on its face even when it's wrong. On a sequencing audit, this shows up as a pattern — the same category misordered the same way every time — which is a gift, since a correctable pattern error is easier to retrain than a scattered, inconsistent one, and I'd use that pattern itself as the teaching example rather than a generic rule explanation.",
    lookFor: [
      "correctly distinguishes 'code also' (sequence may vary by circumstance) from 'code first' (fixed, mandatory order)",
      "explains why flattening the distinction produces a plausible-looking but wrong, hard-to-catch error",
      "connects this to using the audit's own pattern as the correction, not just restating the rule",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "advanced" },
  },
  {
    id: "home-health-coder-conv-008",
    role: "home-health-coder",
    topic: "icd10-conventions",
    level: "senior",
    question:
      "How would you explain the difference between a convention (like Excludes1) and an Official Guideline (like the uncertain-diagnosis rule) to someone who thinks they're interchangeable terms for 'coding rules'?",
    answer:
      "A convention is a structural instruction embedded directly in the Tabular List or Alphabetic Index itself — it lives next to the codes it governs and applies narrowly to that code, category, or chapter. An Official Guideline is a separate, broader policy statement published in the ICD-10-CM Official Guidelines for Coding and Reporting that applies across a whole setting or scenario, independent of any single code's own entry — the uncertain-diagnosis rule for outpatient and home health settings is a guideline, not a note sitting next to any particular code, and it overrides what might otherwise look codeable at face value in the Index. Treating the two as interchangeable causes coders to look for guideline-level rules in the wrong place — hunting through code notes for something that's a setting-wide policy — and to miss that a guideline can override what a convention alone would otherwise suggest.",
    lookFor: [
      "distinguishes conventions (code/category-level, embedded in the code set) from guidelines (setting/scenario-wide policy)",
      "cites the uncertain-diagnosis rule correctly as a guideline, not a code-level convention",
      "explains the practical error: looking for guideline-level rules inside code notes",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "advanced" },
  },

  // ───────────────────────── primary-dx-sequencing (10: 3 fresher, 4 mid, 3 senior) ─────────────────────────
  {
    id: "home-health-coder-seq-001",
    role: "home-health-coder",
    topic: "primary-dx-sequencing",
    level: "fresher",
    question:
      "What does 'primary diagnosis' mean in a home health episode, and how is it different from 'the most severe diagnosis on the chart'?",
    answer:
      "The primary diagnosis in a home health episode is the single condition identified as chiefly responsible for the services the agency is providing during that period of care — not necessarily the most clinically severe condition on the patient's full problem list. A patient can have a far more dangerous diagnosis sitting in their history that isn't being actively treated by home health at all, while a less dramatic but actively managed condition, like a surgical wound needing skilled nursing visits, is what's driving the plan of care and therefore the primary diagnosis. Under PDGM, this distinction has real financial and compliance weight, because the primary diagnosis determines the clinical grouping the whole 30-day period is assigned to — picking the most severe diagnosis instead of the one that drives the care plan misrepresents what the episode is for.",
    lookFor: [
      "defines primary diagnosis as what's driving the current plan of care, not overall severity",
      "gives a concrete example separating 'most severe' from 'being treated'",
      "connects this to PDGM's clinical grouping depending on primary diagnosis",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-seq-002",
    role: "home-health-coder",
    topic: "primary-dx-sequencing",
    level: "fresher",
    question:
      "Why can't certain codes ever be used as a home health primary diagnosis under PDGM, even if that condition is what the agency is treating?",
    answer:
      "PDGM maps the primary diagnosis to one of its clinical groups, and some codes simply don't map to any clinical group at all — they're too vague, too administrative, or too broadly a manifestation code without an underlying cause attached to carry the clinical specificity PDGM's grouping logic needs. A code like an unspecified symptom with no further workup, or a manifestation code that requires its etiology to be sequenced first, can't stand alone as the driver of a clinical grouping even when the clinical reality is that it's the focus of care. When a coder runs into this, the real fix isn't to force an unacceptable code into the primary position — it's to look at what's documented and find the specific, codeable diagnosis underneath the symptom or manifestation that the PDGM groupers can accept.",
    lookFor: [
      "explains PDGM clinical groups require a primary diagnosis that maps to one; some codes don't map at all",
      "gives the right category of example — too vague, administrative, or a manifestation needing its etiology first",
      "states the fix is finding the specific underlying diagnosis, not forcing an unacceptable code",
    ],
    followUp: "What would you do if the chart doesn't document anything more specific?",
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-seq-003",
    role: "home-health-coder",
    topic: "primary-dx-sequencing",
    level: "fresher",
    question:
      "Chart excerpt: Referral says 'S/P right total knee replacement 2 weeks ago, now receiving skilled nursing for wound care and PT for gait training.' No other active problems are documented as being treated. What's the primary diagnosis, and why?",
    type: "scenario",
    code: "M1021: Z47.1 Aftercare following joint replacement surgery\nM1023: Z96.651 Presence of right artificial knee joint",
    answer:
      "The primary diagnosis here is aftercare following joint replacement surgery (Z47.1, per Guideline I.C.21.c.7 on aftercare — used when initial treatment of a condition has been performed and the patient needs continued care during the healing or recovery phase), not a surgical-wound injury code and not the original joint condition that led to the replacement. The reasoning: the patient isn't being treated for an acute injury with a 7th-character episode-of-care code, and the original arthritis or joint disease that led to the replacement is now resolved by the surgery itself, so it's no longer the active focus of care. Z47.1 itself carries a 'use additional code' note to identify the specific joint, so Z96.651 (presence of a right artificial knee joint) is added alongside it — not optional detail, but a companion code the category instructs the coder to add. What's driving both the skilled nursing wound care and the PT gait training is recovery from the surgical procedure itself, which is exactly what Z47.1 is built to capture, with the wound care and gait training as secondary or supporting codes reflecting the real skilled services being delivered.",
    lookFor: [
      "correctly identifies Z47.1 (aftercare following joint replacement), not an injury or the original joint diagnosis, as primary",
      "adds Z96.651 per Z47.1's 'use additional code' note identifying the specific joint, not just Z47.1 alone",
      "connects the choice to what's driving the skilled services documented in the referral",
    ],
    redFlags: [
      "codes the original osteoarthritis diagnosis as primary, ignoring that the joint was already replaced",
      "reaches for a surgical-wound injury code with a 7th character instead of the aftercare Z code",
      "codes Z47.1 alone and misses the joint-identifying companion code its own 'use additional code' note requires",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-seq-004",
    role: "home-health-coder",
    topic: "primary-dx-sequencing",
    level: "mid",
    question:
      "A patient has both uncontrolled type 2 diabetes with a diabetic foot ulcer and a separate, unrelated recent fall with a hip fracture now healing. Home health is managing wound care for the ulcer and PT for post-fracture mobility. How do you decide primary versus secondary here, and what codes come into play?",
    type: "scenario",
    answer:
      "With two active conditions both driving real skilled services, the primary diagnosis goes to whichever one is the stronger clinical driver of the overall plan of care for this episode — often decided by looking at which condition the referring physician's orders and the bulk of visit frequency are organized around, not by picking whichever code 'sounds' more severe. The diabetic foot ulcer would typically be sequenced using the diabetes-with-foot-ulcer combination code reflecting type 2 diabetes with a skin ulcer, since diabetes and its foot ulcer complication are linked by the 'with' convention, plus a separate code identifying the specific ulcer site and severity. The hip fracture aftercare, coded with the appropriate aftercare Z code and 7th character for the healing phase, and the diabetes-ulcer combination both get coded, with whichever is driving the heavier share of this period's real care sequenced first and the other as a secondary diagnosis — this is a judgment call that belongs to whoever reviews the full plan of care, not something a coder decides from the diagnosis list alone.",
    lookFor: [
      "frames the decision around which condition the plan of care and visit frequency are organized around",
      "correctly invokes the diabetes-with-ulcer combination code logic via the 'with' convention",
      "acknowledges this specific call often needs clinical/plan-of-care input, not just the diagnosis list",
    ],
    redFlags: [
      "picks a primary diagnosis purely because it 'sounds' more severe without checking what the plan of care is organized around",
      "codes diabetes and the foot ulcer as two unrelated codes instead of using the combination code",
    ],
    followUp: "Who would you loop in if the plan of care itself doesn't make the answer obvious?",
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-seq-005",
    role: "home-health-coder",
    topic: "primary-dx-sequencing",
    level: "mid",
    question:
      "What's the practical difference between coding for a Start of Care assessment versus a Recertification assessment, when it comes to picking the primary diagnosis?",
    answer:
      "At Start of Care, the primary diagnosis reflects the condition driving the plan of care as it's being established for the first time in this home health episode, based on the referral and the initial assessment — it's a fresh clinical picture. At Recertification, which happens as the patient moves into a new 30-day payment period under an ongoing episode, the coder has to re-evaluate the primary diagnosis against what's still active and driving care right now, not just carry the original Start of Care diagnosis forward automatically. A patient's clinical picture changes over an episode — an acute wound that's since healed, a condition that's resolved, a new problem that's emerged — and recertification coding has to reflect that current reality, since billing the same primary diagnosis every period regardless of what's happening clinically is a pattern reviewers explicitly watch for.",
    lookFor: [
      "explains Start of Care reflects the initial clinical picture from the referral/assessment",
      "explains Recertification requires re-evaluating what's currently active, not auto-carrying forward",
      "names the audit risk of carrying the same primary diagnosis forward regardless of clinical change",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-seq-006",
    role: "home-health-coder",
    topic: "primary-dx-sequencing",
    level: "mid",
    question:
      "The referral lists a vague symptom as the reason for home health, but the OASIS assessment and the plan of care clearly describe skilled management of a specific, well-documented chronic condition. Which one do you code from, and why?",
    answer:
      "The referral is where the episode starts, but it isn't the final word on the primary diagnosis — the coder's job is to synthesize the whole record, and when the OASIS assessment and plan of care paint a clearer, more specific clinical picture than the referral's shorthand reason, that fuller picture is what should drive the code, not the vague referral language on its own. A referral that just says something like 'weakness' or 'generalized decline' is often just an administrative trigger for the referral itself, while the real working diagnosis management happens once the clinician has eyes on the patient — coding straight from the referral's vague language when better documentation exists elsewhere in the same record is choosing the weaker source over the stronger one for no real reason.",
    lookFor: [
      "states the referral isn't the final word — the coder synthesizes the full record",
      "explains vague referral language is often just an administrative trigger, not the clinical picture",
      "concludes the OASIS assessment/plan of care's more specific documentation should drive the code",
    ],
    followUp:
      "What would you do if the referral and the OASIS assessment actively conflict, not just differ in specificity?",
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-seq-007",
    role: "home-health-coder",
    topic: "primary-dx-sequencing",
    level: "mid",
    question:
      "Chart excerpt: 68-year-old referred after a CVA with residual left hemiparesis, now receiving PT and OT for the weakness and speech therapy for expressive aphasia. No other active diagnoses documented. What's the sequencing here?",
    type: "scenario",
    answer:
      "The CVA itself is no longer the active condition — what's being treated is its residual effects, and the sequela codes for those residual effects (hemiplegia/hemiparesis, aphasia, each identified as 'following cerebral infarction') already carry that history relationship themselves. A separate personal-history-of-CVA code isn't added alongside them here: the personal-history code for cerebral infarction means a prior infarction without residual deficits, and this patient clearly has residual deficits, so that code would be the wrong one to reach for — it would misstate that nothing residual remains. The primary diagnosis should be the residual deficit driving the heaviest service volume, the hemiplegia/hemiparesis given PT and OT's involvement, with aphasia coded as an additional diagnosis for the speech therapy. The chart documents the side (left) but not hand dominance — per Guideline I.C.9.d.1, when the affected side is documented but dominance isn't, the classification itself supplies a default rather than requiring a query: left defaults to non-dominant, right defaults to dominant, and ambidextrous defaults to dominant. Left and not specified as dominant/non-dominant means I69.354 is the correct default here, not a withheld code and not 'unspecified side' — 'unspecified side' would be a step backward from what's already known (the side), and a query isn't needed because the Guidelines already answer this gap.",
    code: "M1021: I69.354 Hemiplegia and hemiparesis following cerebral infarction affecting left non-dominant side\nM1023: I69.320 Aphasia following cerebral infarction",
    lookFor: [
      "doesn't add a separate history-of-CVA code, since the patient has residual deficits that code excludes",
      "sequences the residual deficit (I69.354) driving the heaviest service volume as primary, aphasia as an additional diagnosis",
      "cites Guideline I.C.9.d.1's dominance default (left -> non-dominant) rather than withholding the code or querying for something the Guidelines already resolve",
    ],
    redFlags: [
      "adds a personal-history-of-cerebral-infarction code alongside the residual-deficit codes without noticing it excludes residual deficits",
      "codes 'unspecified side' when the chart already documents which side, or queries the physician for dominance when the Guidelines already supply a default",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-seq-008",
    role: "home-health-coder",
    topic: "primary-dx-sequencing",
    level: "senior",
    question:
      "A QA reviewer flags a pattern: one coder's episodes almost always land in the same PDGM clinical group regardless of what the referral says. How do you investigate whether that's a real problem or just a coincidence of this coder's caseload?",
    answer:
      "The first move is to pull a real sample of that coder's recent charts and check whether the underlying clinical picture across those referrals is similar — some coders are assigned caseloads skewed toward one referral source or specialty, which can produce a legitimate clustering that has nothing to do with coding quality. If the sample shows real clinical variety in the referrals but the coded primary diagnosis keeps landing in the same clinical group anyway, that's the signal of a real pattern problem — possibly a coder defaulting to a familiar, comfortable code rather than reading each chart on its own terms, which is a retraining issue, or in the worst case a sign someone's been nudged, intentionally or not, toward codes that land in a particular reimbursement category. Either way, the investigation has to separate 'this caseload is homogenous' from 'this coder is defaulting' before drawing any conclusion, and the sample size needs to be large enough that a few similar cases in a row doesn't get mistaken for a systemic issue.",
    lookFor: [
      "starts by checking whether the caseload's real clinical variety explains the clustering",
      "distinguishes a legitimate caseload effect from a real coder-defaulting pattern",
      "names the serious possibility (reimbursement-driven coding) without jumping straight to accusing the coder",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },
  {
    id: "home-health-coder-seq-009",
    role: "home-health-coder",
    topic: "primary-dx-sequencing",
    level: "senior",
    question:
      "How would you train a team to handle primary-diagnosis selection on multi-problem geriatric patients without either over-simplifying to 'pick the worst diagnosis' or freezing up on every chart that has more than one active problem?",
    answer:
      "I'd anchor the training on a repeatable question rather than a rule to memorize: 'what is this specific period of skilled care organized around, based on the orders and visit frequency, not the full problem list?' — that question works whether the patient has one active condition or six, because it keeps the coder looking at what's driving today's plan of care rather than ranking diagnoses by abstract severity. For close calls, I'd build in a standard escalation path — a second coder or the clinical team gets looped in rather than the first coder guessing — so freezing up isn't the alternative to a bad guess; a known, fast path to a second opinion is. I'd also review a rotating sample of real multi-problem cases together as a team regularly, since this is a judgment skill that improves by seeing how peers reasoned through specific charts, not by reading a policy document once and being expected to generalize it correctly from day one.",
    lookFor: [
      "gives a repeatable anchor question (what's today's plan of care organized around) rather than a severity-ranking rule",
      "builds in a real escalation path for close calls instead of leaving coders to freeze or guess",
      "treats this as an ongoing judgment skill built through case review, not a one-time policy read",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },
  {
    id: "home-health-coder-seq-010",
    role: "home-health-coder",
    topic: "primary-dx-sequencing",
    level: "senior",
    question:
      "An auditor challenges your sequencing on a closed episode, arguing a different diagnosis should have been primary. Walk through how you'd respond.",
    type: "scenario",
    answer:
      "I'd start by pulling the full record as it existed at the time the coding decision was made — the referral, the OASIS assessment, the plan of care, and the real visit notes — rather than arguing from memory or from today's hindsight, since sequencing has to be judged against what was documented and knowable then, not against information that only became clear later in the episode. If the documentation supports the auditor's alternative reading as at least as reasonable as mine, I'd say so plainly rather than defending a call just because it was mine — a sequencing decision that was a reasonable judgment call on ambiguous documentation isn't the same failure as a clear misread, and conflating the two in either direction, mine or the auditor's, doesn't serve anyone. If I still believe my original sequencing was correct after that full review, I'd walk through the specific documentation supporting it line by line rather than asserting my conclusion again, since an unsupported restatement convinces no one and a specific citation either holds up or reveals exactly where the real disagreement is.",
    lookFor: [
      "returns to the real documentation as it existed at the time, not memory or hindsight",
      "is willing to concede a reasonable alternative reading rather than defending every call",
      "responds with specific documentation citations, not a repeated assertion of the original conclusion",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },

  // ───────────────────────── uncertain-diagnosis (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "home-health-coder-unc-001",
    role: "home-health-coder",
    topic: "uncertain-diagnosis",
    level: "fresher",
    question:
      "The referral says 'probable UTI, awaiting culture results.' Can you code the UTI as a confirmed diagnosis?",
    answer:
      "No. The ICD-10-CM Guidelines' allowance to code a 'probable' or 'suspected' condition as if confirmed (Section II.H) explicitly names and restricts itself to inpatient admissions at short-term, acute, long-term care, and psychiatric hospitals — home health isn't on that list, so that inpatient allowance doesn't extend here. Home health instead follows the stricter convention: a diagnosis described as probable, suspected, likely, questionable, or still being ruled out isn't coded as though it were confirmed. Instead, the coder reports the documented signs and symptoms that prompted the workup, such as the specific urinary symptoms described in the chart, until a confirmed diagnosis is documented. (The Guidelines' own outpatient uncertain-diagnosis text, Section IV.H, is written for hospital-based outpatient services and provider office visits and doesn't name home health either — which specific guidance governs home health's own practice here is worth checking against a current CMS home health coding resource rather than assumed from this alone.)",
    lookFor: [
      "correctly cites Section II.H's inpatient-only restriction, by name, as why the allowance doesn't apply to home health",
      "states home health follows the stricter convention — doesn't code an uncertain diagnosis as confirmed",
      "names the correct fallback (code the documented signs/symptoms) and is honest that the exact home-health-specific source is worth double-checking",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "fundamentals" },
  },
  {
    id: "home-health-coder-unc-002",
    role: "home-health-coder",
    topic: "uncertain-diagnosis",
    level: "mid",
    question:
      "A recertification note says 'continues to be managed as likely early-stage CKD, nephrology referral pending.' The patient has been on service for two prior 60-day episodes already. Does the uncertain-diagnosis rule still block coding CKD here?",
    type: "scenario",
    answer:
      "Yes — the uncertain-diagnosis rule applies based on how the diagnosis is documented at this point in time, not on how long the patient has been on service. 'Likely' is exactly the kind of qualifying language the rule targets, and the fact that it's been repeated across several episodes doesn't convert it into a confirmed diagnosis; if anything, a diagnosis that's stayed 'likely' for multiple episodes without a nephrology visit happening is worth flagging back to the clinical team, since confirmatory workup that keeps getting deferred is a gap in the plan of care, not just a coding technicality. The coder should keep reporting the documented signs or lab findings supporting the workup — reduced kidney function values if documented, for instance — rather than CKD itself, and raise the pending referral as something the care team should close out.",
    lookFor: [
      "correctly applies the rule regardless of how many episodes the qualifying language has persisted across",
      "doesn't treat repetition across episodes as converting 'likely' into confirmed",
      "flags the deferred nephrology referral as a care-coordination issue worth raising, not just a coding note",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "intermediate" },
  },
  {
    id: "home-health-coder-unc-003",
    role: "home-health-coder",
    topic: "uncertain-diagnosis",
    level: "mid",
    question:
      "How do you tell the difference between a physician documenting genuine clinical uncertainty and a physician just writing loosely while being confident in the diagnosis?",
    answer:
      "The honest answer is a coder usually can't tell from the chart language alone, and that's exactly why it's not the coder's job to interpret tone or guess at the physician's real confidence level — the rule is applied to the words written, not to an inferred mental state behind them. If a note's qualifying language seems like loose habit rather than genuine uncertainty, especially when surrounding documentation (active treatment orders, a confirmed lab value elsewhere in the chart) suggests the physician already considers it settled, that's a documentation-quality issue to raise through a query, not a judgment call to resolve unilaterally by coding it as confirmed anyway. The query itself — asking the physician to either confirm the diagnosis in clear language or clarify that it remains uncertain — is what resolves the ambiguity, rather than the coder guessing which one is true.",
    lookFor: [
      "acknowledges a coder can't reliably distinguish loose habit from real uncertainty from the text alone",
      "states the rule is applied to the words written, not an inferred confidence level",
      "resolves the situation through a documentation query, not a unilateral coder judgment call",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "intermediate" },
  },
  {
    id: "home-health-coder-unc-004",
    role: "home-health-coder",
    topic: "uncertain-diagnosis",
    level: "senior",
    question:
      "A newer coder argues that coding only signs and symptoms under the uncertain-diagnosis rule 'loses' important clinical information the referral clearly intended to communicate. How do you respond?",
    answer:
      "I'd agree the concern is real but reframe where the loss is happening — the rule doesn't erase the clinical picture, it just says the uncertain condition itself can't carry the weight of a confirmed diagnosis on the claim; the documented signs, symptoms, and workup still tell a real and complete clinical story, including the fact that a workup is in progress, which is exactly what's true at this point in time. The real information loss risk isn't in following the rule, it's in a confirmed diagnosis never getting added later if the culture or lab result comes back and nobody updates the record for the next recertification — so the real fix for 'losing information' is making sure the care team has a reliable way to flag a confirmed result back to coding promptly, not overriding the rule now to code something that might turn out to be wrong.",
    lookFor: [
      "validates the underlying concern without accepting the proposed fix (coding the uncertain diagnosis anyway)",
      "explains the signs/symptoms coding still tells a complete, accurate story for this point in time",
      "redirects the real risk to a process gap (confirmed results not flowing back to coding), not the rule itself",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "advanced" },
  },

  // ───────────────────────── symptoms-vs-diagnoses (4: 2 fresher, 1 mid, 1 senior) ─────────────────────────
  {
    id: "home-health-coder-sym-001",
    role: "home-health-coder",
    topic: "symptoms-vs-diagnoses",
    level: "fresher",
    question:
      "When is it correct to code a symptom like 'generalized weakness' instead of a specific diagnosis?",
    answer:
      "A symptom code is appropriate when the symptom itself is what's documented and being evaluated or treated, and no more specific underlying diagnosis has been established in the record — not just because the coder hasn't looked hard enough, but because the physician hasn't pinned down a cause yet, or because the symptom persists on its own after the related diagnosis has already resolved. It's incorrect to default to a symptom code just because digging for the underlying diagnosis takes more effort, or to keep using it episode after episode once a workup elsewhere in the chart has identified a cause. The guiding question is always what the documentation supports at this point in time, not which code is easiest to reach for.",
    lookFor: [
      "states a symptom code is correct only when no more specific diagnosis is documented",
      "rejects defaulting to a symptom code out of convenience rather than a real documentation gap",
      "notes a symptom code shouldn't persist once an underlying cause is identified elsewhere in the chart",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-sym-002",
    role: "home-health-coder",
    topic: "symptoms-vs-diagnoses",
    level: "fresher",
    question:
      "A chart documents 'shortness of breath, cause not yet determined' alongside a long-standing history of COPD. Do you code the symptom, the COPD, or both?",
    type: "scenario",
    code: "M1023: R06.02 Shortness of breath\nM1021 (if a query doesn't yield something more specific): J44.9 Chronic obstructive pulmonary disease, unspecified\nR06.02 is a Chapter 18 symptom code and is unlikely to group under PDGM's clinical groups, so it shouldn't simply be submitted as M1021 — see answer.",
    answer:
      "If the documentation explicitly says the cause of this specific shortness of breath hasn't yet been determined, the symptom itself (R06.02) is the clinically honest diagnosis — coding it on its own terms rather than automatically attributing it to the known COPD history respects the physician's documented uncertainty. But R06.02 is a Chapter 18 symptom code, and symptom/sign codes are frequently not acceptable as a PDGM primary diagnosis at all — they don't map to one of PDGM's clinical groups, which means submitting R06.02 as M1021 risks the claim simply being returned rather than processed. The practical fix isn't to quietly override the physician's uncertainty by coding COPD as if it were confirmed to be today's cause — it's to query the physician for a more specific, groupable diagnosis if one is clinically determinable, and if that's not yet possible, to recognize that COPD (J44.9), while not asserted as today's confirmed cause, is still a real, active, groupable condition this episode's care can reasonably be organized around, with R06.02 captured as a secondary diagnosis rather than silently dropped. Either path — a successful query, or falling back to the other real documented condition — beats submitting a diagnosis PDGM is likely to reject outright.",
    lookFor: [
      "recognizes R06.02, a Chapter 18 symptom code, is often not an acceptable PDGM primary diagnosis",
      "doesn't just submit R06.02 as the primary diagnosis without addressing that risk",
      "handles it via a physician query for a more specific diagnosis, or falls back to another real, groupable, documented condition (not by overriding the physician's uncertainty)",
    ],
    redFlags: [
      "submits R06.02 as M1021 without considering whether it's an acceptable PDGM primary diagnosis",
      "silently codes COPD as the confirmed cause just to get a groupable primary, contradicting what the physician documented",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-sym-003",
    role: "home-health-coder",
    topic: "symptoms-vs-diagnoses",
    level: "mid",
    question:
      "Why do coders sometimes get penalized for using an unspecified diagnosis code when a more specific code was available in the documentation?",
    answer:
      "An unspecified code is a legitimate part of the code set, but using it when the chart already supports a more specific code is a real accuracy error, not a neutral default choice — it understates the clinical picture, can affect PDGM's clinical and functional grouping, and on review signals that the coder either didn't read the full documentation or defaulted to the easiest code rather than the most accurate one. Reviewers explicitly look for this pattern because it's one of the more common, correctable coding errors, and because a coder who habitually reaches for unspecified codes when specificity was available tends to do it across their whole caseload, not just once. The fix is making specificity-checking a deliberate habit on every chart, not treating unspecified as a safe, no-judgment default.",
    lookFor: [
      "explains why defaulting to unspecified when specificity existed is a real accuracy error, not neutral",
      "connects this to PDGM grouping impact, not just an abstract documentation standard",
      "frames the fix as a deliberate specificity-checking habit, not a one-off correction",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-sym-004",
    role: "home-health-coder",
    topic: "symptoms-vs-diagnoses",
    level: "senior",
    question:
      "How would you build a QA check that catches 'specificity was available but not used' without just re-reading every single chart by hand?",
    answer:
      "I'd start with a targeted sample rather than full manual re-review of every chart, since that doesn't scale — pulling a sample weighted toward unspecified codes used at a rate noticeably higher than the team average, or toward specific high-risk categories where specificity gaps are common and costly, like wound codes missing laterality or staging. For each sampled chart, the real check is simple even if it takes a human: does documentation elsewhere in that same chart support a more specific code than what was billed. I'd track the hit rate on that targeted sample over time as the real signal, and treat a rising or persistently high hit rate as the trigger for a wider, more expensive review — rather than trying to build a single pass that claims to catch every instance across the whole caseload at once, which usually just means it catches very little well.",
    lookFor: [
      "proposes a targeted, weighted sample instead of claiming to manually re-check every chart",
      "names a concrete high-risk category (e.g. wound laterality/staging) rather than staying abstract",
      "uses the sample's hit rate as a trigger for escalation, not a one-time audit result",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "advanced" },
  },

  // ───────────────────────── aftercare-vs-injury (6: 2 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "home-health-coder-aft-001",
    role: "home-health-coder",
    topic: "aftercare-vs-injury",
    level: "fresher",
    question: "Why aren't aftercare Z codes used for coding an injury that's still healing?",
    answer:
      "Aftercare Z codes [Z47-Z49] are built for recovery from an underlying disease or a planned medical procedure (Guideline I.C.21.c.7), not for the ongoing healing process of an injury — injuries have their own dedicated mechanism for exactly this situation, the 7th character for episode of care, where D marks a subsequent encounter during the healing or recovery phase of that same injury. Using an aftercare Z code for a still-healing fracture or wound from trauma would be using the wrong tool for a problem the code set already has a built-in answer for, and it would also lose the specific injury code's own clinical detail, like the exact bone, site, or laterality, that the 7th-character approach preserves all the way through treatment.",
    lookFor: [
      "explains aftercare Z codes are for disease/procedure recovery, not injury healing",
      "names the correct mechanism for a healing injury — the 7th character subsequent-encounter (D)",
      "notes using an aftercare code instead would lose the original injury code's clinical specificity",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-aft-002",
    role: "home-health-coder",
    topic: "aftercare-vs-injury",
    level: "fresher",
    question:
      "What's the practical difference between the 7th characters A, D, and S for an injury code, and which one shows up most often in home health?",
    answer:
      "A marks the initial encounter, which covers active treatment while the patient is receiving that first round of care for the injury — typically the hospital or ER stay, not home health. D marks a subsequent encounter, for routine healing and recovery care after the initial active treatment phase has ended, which is exactly the phase home health usually enters a patient during. S marks a sequela, used when coding a late-developing complication or condition that results from the injury well after it's healed, like a contracture that develops after a fracture has fully united. In home health, D is overwhelmingly the most common of the three, since the agency is almost always picking up care after the acute, initial-encounter phase has already happened elsewhere.",
    lookFor: [
      "correctly defines all three 7th characters",
      "explains D covers the routine-healing phase home health usually enters during",
      "identifies D as the most common in home health, with a reason, not just an assertion",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-aft-003",
    role: "home-health-coder",
    topic: "aftercare-vs-injury",
    level: "mid",
    question:
      "Chart excerpt: Patient admitted to home health for dressing changes 10 days after a planned surgical excision of a benign skin lesion, incision healing normally, no complications. What's the correct primary code?",
    type: "scenario",
    code: "M1021: Z48.01 Encounter for change or removal of surgical wound dressing",
    answer:
      "This is aftercare following surgery, not an injury, so it belongs in the Z48 aftercare range rather than any injury code with a 7th character — surgical aftercare for an uncomplicated, planned procedure with routine dressing changes fits Z48.01, reflecting exactly what's being done (not Z48.00, which is for a nonsurgical wound). The original benign lesion itself is resolved by the excision and generally wouldn't be coded as an active diagnosis anymore unless pathology findings or a related history code are explicitly relevant to document. The key distinction driving the whole choice is that this was a planned surgical procedure with no complication documented, not trauma, which is what rules the injury-code pathway out entirely.",
    lookFor: [
      "correctly identifies Z48.01 (surgical, not Z48.00 nonsurgical), not an injury code",
      "picks the surgical dressing-change aftercare code explicitly, matching what's being done",
      "states the reasoning clearly: planned procedure, no complication, rules out the injury pathway",
    ],
    redFlags: [
      "reaches for an injury code with a 7th character for what is clearly a planned surgical procedure",
      "keeps coding the resolved benign lesion as an active diagnosis after excision",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-aft-004",
    role: "home-health-coder",
    topic: "aftercare-vs-injury",
    level: "mid",
    question:
      "A surgical wound shows signs of dehiscence (the incision has partially reopened) during a home health visit. How does this change the coding from a routine postoperative aftercare picture?",
    type: "scenario",
    code: "M1021: T81.31XA Disruption of external operation (surgical) wound, not elsewhere classified, initial encounter",
    answer:
      "Dehiscence is a genuine surgical complication, not routine healing, so the coding shifts away from a plain aftercare Z code toward T81.31XA. Per Guideline I.C.19.a, the 7th character is about treatment phase, not whether the problem is 'new' — A means the patient is undergoing active treatment for the condition the code describes, D means the patient has completed active treatment and is in the healing/recovery phase for it. This dehiscence is receiving active treatment starting now, so A applies, even though the framing of 'new problem' isn't quite the guideline's own reasoning — the same logic is why a code can stay at 'A' across more than one encounter if active treatment is still ongoing, and move to 'D' once it's not, regardless of which specific provider is seeing the patient. The underlying reason for the original surgery can still be referenced as relevant history, but it's the dehiscence itself, as an active complication now requiring skilled wound management, that should drive the primary diagnosis for this period of care. Exactly how 'active treatment' gets applied in home health, as opposed to a hospital or clinic setting, is the kind of operational detail current AHA Coding Clinic advice addresses and that can shift — worth checking against what the agency's current coding guidance says, not just this general rule.",
    lookFor: [
      "recognizes dehiscence as a genuine complication, not routine healing, requiring T81.31XA",
      "correctly frames the 7th character A as active treatment (Guideline I.C.19.a), not 'new problem'",
      "notes current Coding Clinic guidance, not just the general rule, governs exactly how this applies in home health",
    ],
    followUp:
      "Would your answer change if the dehiscence was already documented and being treated at the prior recertification?",
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-aft-005",
    role: "home-health-coder",
    topic: "aftercare-vs-injury",
    level: "senior",
    question:
      "How would you explain, to a referring physician's office that keeps sending ambiguous aftercare-vs-injury orders, exactly what documentation would resolve the ambiguity going forward?",
    answer:
      "I'd keep the ask specific and small rather than sending a general education request that's easy to ignore — the single piece of information that resolves almost every ambiguous case is whether this is a planned procedure being recovered from, or an injury or its complication still being actively treated, stated in one plain sentence on the order. I'd also ask that any surgical complication, like a reopened incision or a new infection, be called out explicitly as a complication rather than left to be inferred from a visit note, since that one phrase is what correctly triggers the 7th-character reset instead of a routine aftercare code. Framing it as 'this one sentence saves a query every time' tends to land better with a busy office than a broader explanation of the coding distinction itself, which they don't need to fully understand to solve the real problem.",
    lookFor: [
      "asks for one specific, small piece of information rather than a broad educational ask",
      "targets the exact fact that resolves the ambiguity — planned recovery vs. active injury/complication",
      "frames the request pragmatically for a busy referring office, not as a coding lecture",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },
  {
    id: "home-health-coder-aft-006",
    role: "home-health-coder",
    topic: "aftercare-vs-injury",
    level: "senior",
    question:
      "A QA audit finds a cluster of episodes where injury 7th characters stayed at 'A' (initial encounter) across multiple home health recertifications for the same fracture, well past when it should have moved to 'D.' What's the likely root cause, and how do you fix it at the process level, not just the individual charts?",
    answer:
      "The most common root cause isn't a coder not knowing what A and D mean — it's usually a stale template or a carried-forward diagnosis list from Start of Care that nobody is actively re-evaluating at each recertification, so the 7th character from the original referral just keeps getting copied forward. The individual-chart fix is straightforward: correct each one back to D for the recertification periods where that's accurate. The process fix is what prevents recurrence — building a recertification-time check that explicitly flags any injury code still showing 'A' past the period where active initial treatment would realistically still be happening, so the system catches the stale carry-forward instead of relying on every coder remembering to re-examine it manually every single period.",
    lookFor: [
      "identifies the likely root cause as a stale carried-forward diagnosis list, not a knowledge gap",
      "fixes the individual charts (correcting to D where accurate) as the immediate step",
      "proposes a systemic/process-level check, not just reminding coders to be more careful",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },

  // ───────────────────────── htn-heart-ckd (6: 2 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "home-health-coder-htn-001",
    role: "home-health-coder",
    topic: "htn-heart-ckd",
    level: "fresher",
    question:
      "A patient has documented hypertension and documented chronic kidney disease. Can you assume they're related and use a combination code, or do you need the physician to say so explicitly?",
    answer:
      "ICD-10-CM presumes a causal relationship between hypertension and chronic kidney disease by default (Guideline I.C.9.a.2) — the guidelines direct the coder to assume hypertensive chronic kidney disease and use the appropriate combination code from category I12 whenever both conditions are documented in the same patient, without needing the physician to spell out the word 'due to.' This is the opposite of how most other condition pairs work, where a relationship has to be explicitly stated to be coded together, and it exists because hypertension's effect on the kidneys is considered an expected, well-established physiological relationship rather than something that needs case-by-case confirmation. The I12 code also needs the CKD stage [N18] identified separately alongside it, since I12 itself doesn't carry staging detail.",
    lookFor: [
      "correctly states the presumed-causal relationship is the default, no explicit 'due to' needed",
      "explains this is the reverse of how most condition pairs are handled",
      "notes CKD staging still needs its own separate code alongside the combination code",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-htn-002",
    role: "home-health-coder",
    topic: "htn-heart-ckd",
    level: "fresher",
    question:
      "What's different about coding hypertension together with heart disease, compared to hypertension together with CKD?",
    answer:
      "For hypertension and CKD, the causal relationship is presumed automatically [I12]. For hypertension and heart disease [I11], the guidelines also presume a relationship when certain heart conditions are specified as being due to hypertension, or when both are documented together without a stated unrelated cause (Guideline I.C.9.a.1) — the combination code applies whether or not the physician explicitly links them, similar in spirit to the CKD rule but covering a different, specific set of heart conditions rather than heart disease in general terms. Where it gets more complex is when a patient has hypertension, heart disease, and CKD all three together, since there's a separate combination code family [I13] built explicitly for that three-way combination (Guideline I.C.9.a.3) rather than trying to stack the two-way codes on top of each other.",
    lookFor: [
      "correctly describes the presumed relationship for the specified heart-disease categories",
      "notes it applies to specific heart conditions, not a vague 'heart disease' catch-all",
      "mentions the separate three-way combination code family for hypertension, heart disease, and CKD together",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-htn-003",
    role: "home-health-coder",
    topic: "htn-heart-ckd",
    level: "mid",
    question:
      "Chart excerpt: 'Hypertension, heart failure, and stage 3a CKD, all long-standing and currently stable on medication management.' Home health is providing medication management and vitals monitoring. What's the coding approach?",
    type: "scenario",
    code: "M1021: I13.0 Hypertensive heart and chronic kidney disease with heart failure and stage 1 through stage 4 chronic kidney disease, or unspecified chronic kidney disease\nM1023a: I50.9 Heart failure, unspecified\nM1023b: N18.31 Chronic kidney disease, stage 3a",
    answer:
      "This is the three-way combination (Guideline I.C.9.a.3), so the correct approach is I13.0 rather than separately coding hypertension, heart disease, and CKD as three unrelated conditions, since all three are documented together and the presumption applies. The heart failure type and acuity still need their own additional code — here I50.9, since the chart doesn't document systolic/diastolic or acute/chronic — because the combination code itself doesn't carry that level of detail, and the CKD stage needs its own separate staging code too, N18.31 for stage 3a. 'Stable on medication management' doesn't change any of this; a chronic condition being well-controlled is still an active diagnosis being actively managed by the skilled service being delivered, not a resolved condition that drops off the list.",
    lookFor: [
      "correctly uses I13.0, the three-way hypertensive heart and CKD combination code, not three separate codes",
      "adds I50.9 (or more specific if documented) as the heart failure type/acuity code",
      "adds N18.31 for stage 3a and doesn't treat 'stable' as meaning 'not actively managed'",
    ],
    redFlags: [
      "codes hypertension, heart disease, and CKD as three unrelated, unlinked codes",
      "drops one of the three conditions because the note calls it 'stable'",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-htn-004",
    role: "home-health-coder",
    topic: "htn-heart-ckd",
    level: "mid",
    question:
      "A physician documents hypertension and CKD but explicitly states the CKD is due to a different cause, like a hereditary kidney disease, not hypertension. Does the presumed-causal combination code still apply?",
    answer:
      "No — the presumption that hypertension and CKD are related is a default, not an absolute rule, and it's overridden the moment the physician explicitly documents a different, specific cause for the CKD. In that case, the coder should code hypertension and the CKD as separate, unrelated conditions, with the CKD linked to whatever the physician documented as its cause, rather than defaulting to the hypertension-CKD combination code against what the record explicitly says. This is a good example of why a coder can't apply presumed-relationship rules mechanically without reading the real documentation closely — the presumption exists to fill a gap when no other cause is stated, not to override a cause the physician did state.",
    lookFor: [
      "correctly states the presumption is overridden by an explicitly documented different cause",
      "codes the conditions as separate and links CKD to its real stated cause",
      "frames this as the presumption filling a documentation gap, not overriding stated facts",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-htn-005",
    role: "home-health-coder",
    topic: "htn-heart-ckd",
    level: "senior",
    question:
      "Why does CMS build this kind of presumed-relationship logic into the guidelines at all, instead of just always requiring explicit physician documentation of causality?",
    answer:
      "Presumed-relationship rules exist for condition pairs where the underlying physiology is well-established and essentially universal in clinical practice — hypertension's long-term effect on the kidneys isn't a case-by-case clinical judgment call the way many other condition relationships are, it's close to a given, so requiring every physician to write 'due to' on every chart for a relationship that's medically assumed anyway would mostly just generate inconsistent documentation and arbitrary coding differences between otherwise identical patients based purely on one physician's charting habits versus another's. The tradeoff is that presumed rules only work safely for relationships this well-established; applying the same presumption logic casually to a less universally accepted relationship would risk systematically miscoding patients where the assumption doesn't hold, which is exactly why these presumptions are narrowly scoped to specific, named condition pairs rather than a general principle a coder could extend to other combinations.",
    lookFor: [
      "explains the rule exists because the underlying physiological relationship is near-universal, not case-by-case",
      "names the alternative cost: inconsistent coding driven by charting-habit differences rather than clinical reality",
      "recognizes the presumption is deliberately narrow-scoped, not a general principle to extend elsewhere",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "advanced" },
  },
  {
    id: "home-health-coder-htn-006",
    role: "home-health-coder",
    topic: "htn-heart-ckd",
    level: "senior",
    question:
      "A junior coder consistently fails to add the separate CKD staging code alongside the hypertension-CKD combination code. How do you fix this as a training issue, not just a one-off correction?",
    answer:
      "I'd first check whether this is really a knowledge gap or a workflow gap — a coder who understands the combination code conceptually can still consistently drop the staging code if their real coding workflow doesn't have a built-in prompt to check for it, which is a different fix than re-teaching the underlying rule. If it's a genuine knowledge gap, I'd correct it with a direct explanation of why the combination code doesn't carry staging detail on its own. But if it's a workflow gap, the fix is structural — adding a checklist step or a system prompt explicitly for 'combination code used, staging code added?' right at the point of entry, since a rule a coder already understands but keeps forgetting under caseload pressure needs a process guardrail, not another round of the same explanation that didn't stick the first time.",
    lookFor: [
      "distinguishes a genuine knowledge gap from a workflow/habit gap before choosing a fix",
      "gives the right fix for each case — re-teaching for a knowledge gap, a structural checklist for a workflow gap",
      "recognizes repeating the same explanation to a workflow problem won't fix it",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "advanced" },
  },

  // ───────────────────────── diabetes-combination (6: 2 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "home-health-coder-dm-001",
    role: "home-health-coder",
    topic: "diabetes-combination",
    level: "fresher",
    question:
      "A chart documents 'type 2 diabetes with diabetic neuropathy.' Why is this coded as one combination code rather than two separate codes?",
    answer:
      "Diabetes and its documented complications [E08-E13] are linked by the same 'with' convention that applies to hypertension and CKD (Guideline I.C.4.a) — when the Alphabetic Index shows diabetes 'with' a complication like neuropathy, the coder assumes the two are causally related and uses E11.40 (type 2 diabetes with diabetic neuropathy, unspecified), rather than coding diabetes and neuropathy as two separate, unrelated diagnoses that happen to coexist. Coding them separately would understate the clinical picture, since it would fail to communicate that the neuropathy is a complication of the diabetes rather than, say, an unrelated neurological condition the patient happens to also have. The combination code is also usually what PDGM's clinical grouping and comorbidity logic is built to recognize, not the two separate codes.",
    lookFor: [
      "correctly invokes the 'with' convention for diabetes and its documented complications",
      "explains coding separately would understate/misrepresent the complication relationship",
      "notes this is also what PDGM grouping logic expects to see",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-dm-002",
    role: "home-health-coder",
    topic: "diabetes-combination",
    level: "fresher",
    question:
      "How do you know whether to code 'type 1' or 'type 2' diabetes when the chart just says 'diabetes' without specifying?",
    answer:
      "If the chart truly doesn't specify a type anywhere, the default under the guidelines is to code it as type 2, since type 2 is overwhelmingly the more common form and the guidelines build that default in rather than leaving it as a pure guess. But before reaching for that default, the coder should look across the whole chart — medication list, duration of disease, prior documentation — since type is very often specified somewhere even if not in the specific note being coded from, and insulin use alone doesn't mean type 1, since many type 2 patients are also insulin-dependent. The default exists for genuine documentation gaps, not as a shortcut to skip checking the rest of the record first.",
    lookFor: [
      "correctly states the default is type 2 when truly unspecified",
      "stresses checking the whole chart for type before relying on the default",
      "correctly notes insulin use alone doesn't indicate type 1",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-dm-003",
    role: "home-health-coder",
    topic: "diabetes-combination",
    level: "mid",
    question:
      "Chart excerpt: 68-year-old with type 2 diabetes, home health ordered for a non-healing diabetic foot ulcer on the right heel, documented as a full-thickness skin ulcer with exposed subcutaneous fat, no bone involvement. What's the coding approach?",
    type: "scenario",
    code: "M1021: E11.621 Type 2 diabetes mellitus with foot ulcer\nM1023: L97.412 Non-pressure chronic ulcer of right heel and midfoot with fat layer exposed",
    answer:
      "This needs E11.621 (type 2 diabetes with foot ulcer), plus L97.412 identifying the specific ulcer site, laterality, and depth — right heel and midfoot, with 'fat layer exposed' matching the full-thickness skin loss down to subcutaneous fat described, without bone involvement. Laterality matters here and has to be captured precisely — right versus left heel is not interchangeable information, and a code that doesn't specify laterality when the chart clearly documents it is a specificity gap. E11.621 is sequenced first since it establishes why this is a diabetic ulcer requiring the attention a routine wound wouldn't, with L97.412 as the companion code completing the picture.",
    lookFor: [
      "uses E11.621 (diabetes with foot ulcer) plus L97.412 (right heel/midfoot, fat layer exposed)",
      "correctly captures laterality (right heel) rather than leaving it unspecified",
      "sequences E11.621 first, with L97.412 completing the picture",
    ],
    redFlags: [
      "codes a generic foot ulcer code with no laterality when the chart clearly documents a side",
      "omits the diabetes combination code and codes the ulcer as if unrelated to diabetes",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-dm-004",
    role: "home-health-coder",
    topic: "diabetes-combination",
    level: "mid",
    question:
      "A patient has diabetes and also has peripheral neuropathy, but the chart doesn't say the neuropathy is diabetic in origin — it notes a separate, longstanding history of alcohol-related neuropathy. How does this change your coding?",
    answer:
      "This is the same override principle as hypertension and CKD — the 'with' presumption for diabetes and its complications is a default that gets overridden the moment the chart documents a different, specific cause for the complication. Here, since the neuropathy is explicitly attributed to a separate, longstanding condition rather than diabetes, the coder should not use the diabetes-with-neuropathy combination code; diabetes and the neuropathy get coded as two separate, unrelated diagnoses, with the neuropathy linked to its real documented cause instead. This is exactly the kind of case where mechanically applying the 'with' convention without reading the full chart would produce a wrong code that misattributes a real, documented complication to the wrong underlying condition.",
    lookFor: [
      "correctly recognizes the explicit alternative cause overrides the diabetes 'with' presumption",
      "codes the two conditions separately rather than using the combination code",
      "frames this as a reading-the-whole-chart issue, consistent with the same principle seen with HTN/CKD",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-dm-005",
    role: "home-health-coder",
    topic: "diabetes-combination",
    level: "senior",
    question:
      "A QA audit finds diabetes combination codes are frequently right, but the required companion code (ulcer site, neuropathy type, etc.) is frequently missing or non-specific. What does this pattern tell you about where to focus retraining?",
    answer:
      "This pattern is good news in a narrow sense — it means the team's grasp of the 'with' convention itself, the harder conceptual piece, is solid, and the gap is explicitly in the second, more mechanical step of completing the combination with its required companion code. That's a much more targeted retraining problem than a conceptual gap would be: rather than re-teaching diabetes coding from scratch, the fix is a workflow-level reminder or checklist explicitly at the 'combination code entered' step, prompting for the companion code right there, since the team clearly knows the companion code is needed in principle but isn't reliably completing it under normal caseload conditions. I'd also check whether this clusters around certain complication types explicitly, since a gap concentrated in, say, ulcer staging but not neuropathy type would narrow the fix even further.",
    lookFor: [
      "recognizes this as a narrower, more mechanical gap than a conceptual misunderstanding",
      "proposes a workflow-level prompt/checklist at the point of combination-code entry, not re-teaching from scratch",
      "considers whether the gap clusters around a specific complication type to narrow the fix further",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "advanced" },
  },
  {
    id: "home-health-coder-dm-006",
    role: "home-health-coder",
    topic: "diabetes-combination",
    level: "senior",
    question:
      "How would you explain to a new hire why diabetes coding carries more audit risk than most other chronic conditions in home health?",
    answer:
      "Diabetes sits at the intersection of several things that each independently raise audit risk, and it's the combination that makes it notable rather than any single one: the 'with' convention creates a real opportunity to either over-apply or under-apply a presumed relationship; diabetes has an unusually large number of distinct, specific complication combination codes rather than one or two, so there's more surface area for a missed or wrong companion code; and diabetes is extremely common in the home health population, which means errors here show up across a large share of the whole caseload rather than being isolated to a few charts. None of that means diabetes coding is conceptually harder than, say, wound staging — it means a small, repeatable error pattern in diabetes coding has an outsized effect on audit results purely because of how often diabetes appears, which is exactly why it's worth extra attention relative to its real difficulty.",
    lookFor: [
      "identifies the real driver as the combination of factors (convention risk, many complication codes, high prevalence), not conceptual difficulty",
      "explains why high prevalence explicitly amplifies the impact of a small, repeatable error",
      "distinguishes 'high audit risk' from 'conceptually hard' rather than conflating the two",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "advanced" },
  },

  // ───────────────────────── hf-copd-ckd (6: 2 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "home-health-coder-hf-001",
    role: "home-health-coder",
    topic: "hf-copd-ckd",
    level: "fresher",
    question:
      "What additional detail does a heart failure code need beyond just 'heart failure,' and why does leaving it out matter?",
    answer:
      "A heart failure diagnosis needs its type — commonly systolic, diastolic, or combined systolic-and-diastolic — and its acuity, whether it's chronic, acute, or acute-on-chronic, since these dimensions are captured as distinct, specific codes rather than folded into one generic heart-failure code. Leaving this detail out and coding only an unspecified heart failure code when the chart documents the type and acuity is the same kind of specificity gap seen elsewhere in the code set — it understates what's known about the patient's condition and can affect how severe or active the condition appears on the record, which matters for both clinical accuracy and for how the condition factors into case-mix and comorbidity logic.",
    lookFor: [
      "names both dimensions needed: type (systolic/diastolic/combined) and acuity (acute/chronic/acute-on-chronic)",
      "explains these are distinct, specific codes rather than one generic code",
      "connects the specificity gap to real consequences, not just 'it's more correct'",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-hf-002",
    role: "home-health-coder",
    topic: "hf-copd-ckd",
    level: "fresher",
    question:
      "A chart documents 'COPD with acute exacerbation.' Is 'acute exacerbation' just a severity note, or does it change the real code?",
    answer:
      "It changes the real code — COPD with acute exacerbation is its own specific, distinct code, not the stable-COPD code with a severity modifier attached as a side note. This matters clinically and for coding accuracy alike: an acute exacerbation represents a different clinical state requiring more intensive management than stable, baseline COPD, and the code set reflects that by giving it a different code entirely rather than treating 'acute exacerbation' as free-text commentary layered on top of the baseline diagnosis. Coding stable COPD when the chart documents an acute exacerbation would both misrepresent the patient's real current state and miss the more specific code the documentation supports.",
    lookFor: [
      "correctly states acute exacerbation maps to its own distinct code, not a severity note on the baseline code",
      "explains the clinical reasoning: it's a different, more acute state",
      "names the consequence of using the stable-COPD code instead",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-hf-003",
    role: "home-health-coder",
    topic: "hf-copd-ckd",
    level: "mid",
    question:
      "Chart excerpt: 'CKD, last known eGFR corresponds to stage 4, nephrology following, not yet on dialysis.' How do you code the CKD stage, and what would change if dialysis were already underway?",
    type: "scenario",
    code: "M1021: N18.4 Chronic kidney disease, stage 4 (severe)\nIf ESRD is documented by the provider instead, M1021 would be: N18.6 End stage renal disease\nM1023 (only once ESRD is actually documented): Z99.2 Dependence on renal dialysis",
    answer:
      "Stage 4 CKD gets its own specific stage code, N18.4, and since the chart ties the stage to a real eGFR-based clinical finding rather than a vague descriptor, that specific stage code is exactly what's supported here — not a general unspecified CKD code. Being on dialysis alone doesn't support N18.6: per Guideline I.C.14.a.1, N18.6 is assigned only when the provider has documented end-stage renal disease, not just because dialysis is happening — a patient can be on dialysis for an acute condition without having ESRD, so 'on dialysis' and 'ESRD documented' are two different facts, and if the chart only says dialysis is underway without the provider stating ESRD, that's a documentation query, not an automatic N18.6. Once ESRD is documented, N18.6 is assigned (replacing the numbered stage, since the guideline says if both a CKD stage and ESRD are documented, only N18.6 is coded) and Z99.2 is added to identify dialysis dependence — a real companion code N18.6's own instructional note calls for, not optional detail.",
    lookFor: [
      "correctly codes stage 4 using N18.4, tied to the documented clinical finding",
      "correctly states dialysis alone doesn't support N18.6 — ESRD must be provider-documented (cites I.C.14.a.1), otherwise it's a query",
      "adds Z99.2 once ESRD is documented, per N18.6's own companion-code requirement",
    ],
    redFlags: [
      "codes N18.6 just because dialysis is mentioned, without the provider having documented ESRD",
      "codes N18.6 without adding Z99.2",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-hf-004",
    role: "home-health-coder",
    topic: "hf-copd-ckd",
    level: "mid",
    question:
      "A patient has both heart failure and COPD, and the chart doesn't clearly say which one is driving today's shortness of breath. How do you approach sequencing without over-interpreting ambiguous documentation?",
    answer:
      "When the documentation itself doesn't distinguish which condition is driving a shared symptom, the honest move is not to pick one through guesswork — it's to look at which condition the real orders and service intensity for this episode are organized around, the same anchor used for any multi-problem sequencing question, rather than trying to clinically diagnose the cause of the symptom from the coder's chair. If that still doesn't resolve it cleanly, a documentation query to the physician asking them to clarify which condition is the primary driver of this period's plan of care is the right move, rather than defaulting to whichever condition happens to be listed first on the referral or feels more familiar to code.",
    lookFor: [
      "refuses to guess at the clinical cause of a shared symptom from the coder's own judgment",
      "anchors the decision on what the orders/service intensity are organized around",
      "falls back to a documentation query rather than defaulting to referral order or familiarity",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-hf-005",
    role: "home-health-coder",
    topic: "hf-copd-ckd",
    level: "senior",
    question:
      "Why do heart failure, COPD, and CKD staging/typing specificity matter more for home health coding explicitly than they might in, say, a one-time outpatient visit?",
    answer:
      "In a one-time outpatient encounter, the diagnosis code mostly needs to justify that single visit's medical necessity. In home health, the same primary and secondary diagnoses feed a 30-day period's clinical grouping, functional impairment context, and comorbidity adjustment all at once, and they typically get re-evaluated and re-coded at every recertification across what can be a much longer episode of care — so a specificity gap doesn't just affect one encounter's billing, it can ripple across multiple periods if nobody catches and corrects it along the way. The stakes of getting the type and acuity right are also higher because these three conditions are so prevalent in the home health population explicitly that a small, repeatable specificity gap compounds across a large share of the caseload rather than being an isolated, one-off inaccuracy.",
    lookFor: [
      "contrasts the one-encounter stakes of outpatient coding with home health's multi-period, recurring stakes",
      "explains a specificity gap can persist and compound across recertifications if uncaught",
      "connects the higher prevalence of these three conditions to a larger caseload-wide impact",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },
  {
    id: "home-health-coder-hf-006",
    role: "home-health-coder",
    topic: "hf-copd-ckd",
    level: "senior",
    question:
      "A senior coder is reviewing a junior colleague's work and finds the junior colleague coded heart failure acuity as 'acute' based on the patient feeling worse that week, without any supporting clinical documentation of a real acute exacerbation. How do you handle this?",
    answer:
      "I'd treat this as a real, immediate correction — coding acuity based on a patient's subjective self-report of feeling worse, rather than documented clinical findings supporting a real acute exacerbation, is coding from an unsupported inference, not from the record, and it needs to be fixed in that specific chart regardless of how the broader conversation goes. But I'd also want to understand why the junior coder made that leap, since it points to a real gap worth addressing directly: the difference between a patient's subjective report and a clinician's documented objective assessment of acuity, which is a distinction that has to be internalized early, because it's exactly the kind of judgment call that can look like reasonable clinical empathy in the moment but is an unsupported, non-billable inference once it's written down as a code.",
    lookFor: [
      "treats the immediate chart correction as non-negotiable, independent of the broader conversation",
      "investigates the reasoning gap rather than just fixing the code and moving on",
      "clearly distinguishes subjective patient report from documented clinical findings as the core lesson",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },

  // ───────────────────────── wounds-ulcers (8: 2 fresher, 3 mid, 3 senior) ─────────────────────────
  {
    id: "home-health-coder-wnd-001",
    role: "home-health-coder",
    topic: "wounds-ulcers",
    level: "fresher",
    question:
      "What three pieces of information does a pressure ulcer code need beyond just 'pressure ulcer,' and why does each one matter?",
    answer:
      "A pressure ulcer code needs the stage (how deep the tissue damage goes), the specific anatomical site, and laterality where the site has a left and right side. Stage matters because it directly reflects clinical severity and drives the intensity of skilled wound care needed. Site matters because pressure ulcers at different anatomical locations have different healing expectations and risk factors tied to positioning and mobility. Laterality matters because a left-sided and right-sided ulcer are tracked as two different clinical problems, not interchangeable instances of the same wound, especially when a patient has ulcers at the same site on both sides at once. Leaving any of the three unspecified when the chart documents it is a real specificity gap, not a harmless simplification.",
    lookFor: [
      "names all three elements: stage, anatomical site, laterality",
      "explains why each one matters clinically, not just 'the code set requires it'",
      "notes bilateral ulcers at the same site need to be tracked as distinct problems",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-wnd-002",
    role: "home-health-coder",
    topic: "wounds-ulcers",
    level: "fresher",
    question:
      "What's the difference in how you'd code a wound described as 'healing' versus one described as 'healed'?",
    answer:
      "A wound documented as healing is still an active, open wound at some stage of closure, and it's coded with the appropriate active-ulcer or wound code reflecting its current stage or depth, since skilled wound care is presumably still being provided. A wound documented as healed is fully closed and resolved, and it's generally not coded as an active wound diagnosis at all anymore — if it's clinically relevant to document, it would typically be referenced as history rather than an active problem driving today's plan of care. Mixing these up in either direction either keeps a resolved condition inflating the active diagnosis list, or drops a wound that's still open and being treated, both of which misrepresent what skilled care is being delivered for.",
    lookFor: [
      "correctly distinguishes 'healing' (still active) from 'healed' (resolved, not an active diagnosis)",
      "explains a healed wound belongs in history, not the active problem list",
      "names the consequence of mixing these up in either direction",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-wnd-003",
    role: "home-health-coder",
    topic: "wounds-ulcers",
    level: "mid",
    question:
      "Chart excerpt: 'Stage 3 pressure ulcer, right heel, present at start of care, unchanged in size but now with evidence of granulation tissue at the wound base.' How do you think about staging here, and does 'granulation tissue' change anything?",
    type: "scenario",
    code: "M1021: L89.613 Pressure ulcer of right heel, stage 3",
    answer:
      "Per Guideline I.C.12.a.5, a healing pressure ulcer is assigned the stage code matching the documentation right now, not frozen at the deepest stage ever documented — if the current note still calls this stage 3, that's the code. Granulation tissue is a healing sign, not a stage designation, so it doesn't change the code by itself. But 'follow current documentation' has a real limit: established wound-care clinical standards don't reverse-stage a pressure ulcer — a healing wound stays described at its highest-ever stage, not restaged downward as it closes. If a later note on this same wound documented stage 2 after this stage 3 note, that pattern contradicts how pressure ulcers are supposed to be staged clinically, and it's a query, not a face-value recode — ask whether that's a genuine new finding or a documentation inconsistency. 'Present at start of care' is a home health note, not a POA indicator — POA is an inpatient hospital reporting concept (Appendix I, scoped to inpatient claims) and doesn't apply to home health. The coder also isn't the one staging the wound: per Section I.B.14, stage can be documented by a non-physician clinician, but the coder assigns the code from that documented stage.",
    lookFor: [
      "correctly states stage follows current documentation, not the deepest-ever-reached stage (cites I.C.12.a.5)",
      "explains granulation tissue is a healing sign, not a stage designation, so it doesn't independently change the code",
      "flags that a documented DECREASE in stage for the same wound contradicts clinical no-reverse-staging convention and is a query, not a face-value recode",
    ],
    redFlags: [
      "claims the stage is permanently frozen at the deepest level ever documented, regardless of current documentation",
      "mechanically recodes to a lower stage just because a later note says so, without noticing that pattern contradicts how pressure ulcers are clinically staged",
      "treats 'present at start of care' as a POA indicator or implies POA applies to home health",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-wnd-004",
    role: "home-health-coder",
    topic: "wounds-ulcers",
    level: "mid",
    question:
      "How do you tell whether a documented wound should be coded as a pressure ulcer versus a non-pressure chronic ulcer (like a venous or diabetic ulcer), when the note just says 'ulcer' without naming a cause?",
    type: "scenario",
    answer:
      "Pressure ulcers and non-pressure chronic ulcers are coded from entirely different code categories, so the etiology matters for code selection, not just for clinical interest — a coder can't default to pressure ulcer coding just because that's the more familiar category. The right move when the cause isn't stated is to look for other clues already in the chart: documented risk factors like diabetes or venous insufficiency, the wound's described location and appearance, or notes about positioning and mobility that would point toward pressure as the mechanism. If the chart doesn't support identifying the etiology either way, that's a documentation query to the physician or wound care clinician, since guessing at etiology to pick a code category is exactly the kind of unsupported inference that shouldn't make it onto a claim.",
    lookFor: [
      "correctly states pressure and non-pressure chronic ulcers are different code categories, not interchangeable",
      "looks for existing chart clues (risk factors, location, mobility notes) before concluding it's unclear",
      "falls back to a documentation query rather than guessing at etiology",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-wnd-005",
    role: "home-health-coder",
    topic: "wounds-ulcers",
    level: "mid",
    question:
      "A patient has two separate pressure ulcers at different stages on the same side of the body. How many codes does this need, and why can't you combine them?",
    type: "scenario",
    code: "M1021: L89.213 Pressure ulcer of right hip, stage 3\nM1023: L89.612 Pressure ulcer of right heel, stage 2",
    answer:
      "Each distinct pressure ulcer gets its own code reflecting its own specific site and stage — a right hip stage 3 ulcer and a right heel stage 2 ulcer, for example, are two separate clinical problems with potentially different healing trajectories, risk factors, and required interventions, so collapsing them into a single code or reporting only the more severe one would lose real information the care team and any later reviewer needs. There's no single combined code built for 'multiple pressure ulcers of varying stages' that substitutes for coding each one individually; the structure of the code set assumes each distinct wound is tracked on its own terms, site by site and stage by stage, which also matters for accurately reflecting the total skilled wound care burden this patient requires.",
    lookFor: [
      "states each distinct ulcer needs its own site- and stage-specific code (e.g. L89.213 and L89.612)",
      "explains why collapsing them loses real clinical information (different sites, trajectories, interventions)",
      "correctly states there's no combined multi-ulcer code that substitutes for coding each one",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-wnd-006",
    role: "home-health-coder",
    topic: "wounds-ulcers",
    level: "senior",
    question:
      "An agency's QA data shows pressure ulcer coding has an unusually high rate of OASIS-chart mismatch — the OASIS wound assessment and the ICD-10-CM code on the claim disagree about stage or site more often than for any other diagnosis category. What's your approach to root-causing this?",
    answer:
      "Before assuming either the OASIS assessment or the ICD-10-CM coding is wrong, I'd check whether the two are even supposed to use identical staging language in every case — OASIS wound items and ICD-10-CM pressure ulcer staging both describe tissue depth but aren't always captured by the same clinician at the same moment in the episode, so some mismatch can reflect a genuine, documented change in the wound between the OASIS assessment and when coding happened, not an error on either side. Once genuine timing-based differences are ruled out, I'd look at whether the mismatches cluster around specific coders, specific clinicians doing the OASIS assessment, or specific wound types, since a clustered pattern points to a fixable training or workflow gap, while a scattered, low-frequency mismatch across many different coders and clinicians is closer to the normal noise of two separately documented clinical assessments and may not need a corrective action at all.",
    lookFor: [
      "checks for genuine timing-based differences between the OASIS assessment and the coding moment before assuming error",
      "looks for clustering by coder, clinician, or wound type as the sign of a real fixable gap",
      "distinguishes a scattered, low-frequency mismatch (likely normal noise) from a clustered pattern",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },
  {
    id: "home-health-coder-wnd-007",
    role: "home-health-coder",
    topic: "wounds-ulcers",
    level: "senior",
    question:
      "How would you design a coder-facing reference for wound staging that reduces errors without turning into a document nobody reads under caseload pressure?",
    answer:
      "I'd avoid a long prose reference entirely and build it around the real decision points a coder hits in sequence — etiology first (pressure vs. venous vs. diabetic vs. surgical, since that determines the code category), then site and laterality, then stage or depth, then healing status — as a short, visual decision path rather than a document that explains every rule in paragraph form before getting to the actionable part. The real test of whether it's usable isn't whether it's comprehensive, it's whether a coder mid-chart under normal time pressure would stop and check it rather than guessing and moving on — which means it has to be faster to consult than to skip, and I'd validate that by watching a few real coders try to use a draft version on real charts before treating it as finished.",
    lookFor: [
      "structures the reference around the real sequence of decision points, not a comprehensive explanation",
      "optimizes for being faster to consult than to skip, not for completeness",
      "proposes validating the draft against real coders' real behavior, not just publishing it",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },
  {
    id: "home-health-coder-wnd-008",
    role: "home-health-coder",
    topic: "wounds-ulcers",
    level: "senior",
    question:
      "A surgical wound shows signs of infection during a home health episode. How does this interact with the aftercare-vs-complication distinction covered earlier, and what sequencing does it produce?",
    type: "scenario",
    code: "M1021: T81.40XA Infection following a procedure, unspecified, initial encounter\nUse additional code (per T81.40XA's own instructional note) to identify the organism, from category B95, B96, or B97, once the culture result is documented",
    answer:
      "A documented surgical site infection is a genuine complication, not routine postoperative aftercare, so the same principle that applies to dehiscence applies here — this moves out of the plain aftercare Z code range and into T81.40XA, with the 7th character A meaning active treatment is underway for this complication now (Guideline I.C.19.a), not that the problem is 'new.' T81.40XA's own instructional note says to use an additional code to identify the infection — in practice, that means a code from category B95 (Streptococcus/Staphylococcus/Enterococcus), B96 (other bacterial agents), or B97 (viral agents), once a culture identifies the organism; if a specific infection site is documented, a more specific code than T81.40XA (the unspecified form) would be used instead of the base code too. The infection, as the active complication driving the intensified wound care and any additional interventions like antibiotic management, should be sequenced as the primary diagnosis for this period, with the original reason for surgery available as relevant history but not what's driving today's service intensity.",
    lookFor: [
      "correctly identifies the infection as a genuine complication, not routine aftercare",
      "uses T81.40XA with 7th character A framed as active treatment (I.C.19.a), and adds the organism code from B95/B96/B97 per T81.40XA's own note once culture results are documented",
      "sequences the infection as primary, consistent with the dehiscence case's reasoning",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "advanced" },
  },

  // ───────────────────────── surgical-aftercare (6: 2 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "home-health-coder-sur-001",
    role: "home-health-coder",
    topic: "surgical-aftercare",
    level: "fresher",
    question:
      "What's the right primary code for a patient receiving PT for gait training three weeks after an uncomplicated total hip replacement, with no complications documented?",
    answer:
      "The right primary code is aftercare following joint replacement surgery for the hip, using the specific orthopedic aftercare Z code for joint replacement aftercare, not the original joint condition (like osteoarthritis) that led to the surgery and not any injury code, since there's no injury here — this is a planned surgical procedure. The original joint diagnosis is resolved by the replacement itself and generally drops off the active diagnosis list once the surgery has happened, since it's no longer what's driving today's care; what's driving the PT is recovery from the surgical procedure, which the aftercare code is explicitly built to capture.",
    lookFor: [
      "correctly identifies the joint-replacement aftercare Z code as primary",
      "explains the original joint diagnosis is resolved and no longer the active driver",
      "rules out an injury code since this was a planned, uncomplicated procedure",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-sur-002",
    role: "home-health-coder",
    topic: "surgical-aftercare",
    level: "fresher",
    question:
      "What is a NOA, and why does its timing matter for the first visit of a home health episode?",
    answer:
      "NOA stands for Notice of Admission, the formal notification a home health agency submits establishing the start of a payment period under PDGM — timely NOA submission matters because the home health benefit period doesn't begin for billing purposes until the NOA is accepted, and late submission has real financial consequences for the agency tied to how many days elapse before it's filed. From a coding standpoint, the diagnoses and plan of care established at Start of Care are closely tied to what gets reported on and around the NOA, so delays or errors early in that documentation chain can cascade into the NOA process, which is part of why accurate, timely Start of Care coding matters beyond just clinical documentation quality on its own.",
    lookFor: [
      "correctly defines NOA as Notice of Admission marking the start of a PDGM payment period",
      "explains timely submission has real financial consequences for the agency",
      "connects accurate Start of Care coding to the broader NOA/billing timeline, without stating specific penalty figures",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-sur-003",
    role: "home-health-coder",
    topic: "surgical-aftercare",
    level: "mid",
    question:
      "Chart excerpt: Patient had a planned colostomy placement for an unrelated bowel condition, now receiving home health for ostomy care education and site management, no complications noted. What's the coding approach, and what would change if the stoma site showed irritation?",
    type: "scenario",
    code: "M1021: Z43.3 Encounter for attention to colostomy\nIf stoma irritation were documented instead: K94.09 Other complications of colostomy",
    answer:
      "The uncomplicated picture is coded with Z43.3 (encounter for attention to colostomy — note this is a 'Z43' attention-to-artificial-opening code, not a 'Z48' aftercare-following-surgery code; the two categories are easy to conflate but are not the same), reflecting routine ostomy site management and education rather than a complication. The original bowel condition that led to the colostomy can still be relevant history, coded as a secondary diagnosis if it remains clinically active, but Z43.3 is what's driving today's skilled visits. If the stoma site showed genuine irritation or breakdown, this would shift toward K94.09 (other complications of colostomy), since irritation serious enough to require clinical management is no longer routine aftercare — the same aftercare-versus-complication logic that applies to surgical wounds applies here too.",
    lookFor: [
      "correctly uses Z43.3, not a Z48 aftercare code, for the uncomplicated picture",
      "keeps the original bowel condition as relevant secondary history if still clinically active, not primary",
      "correctly shifts to K94.09 if genuine stoma irritation/breakdown is documented",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-sur-004",
    role: "home-health-coder",
    topic: "surgical-aftercare",
    level: "mid",
    question:
      "A patient with an active malignancy is receiving home health visits during an ongoing chemotherapy course. Is there an 'aftercare following chemotherapy' Z code, and how do you decide what's primary — the malignancy itself, or a chemotherapy encounter code?",
    type: "scenario",
    code: "No final code assignable from this excerpt — the specific malignancy site and type aren't given, and a real chart would need that detail to assign the active neoplasm code. Z51.11, Z08, and Z09 (named below) don't depend on the site and are correctly cited without it.",
    answer:
      "There's no 'aftercare following chemotherapy' Z code — that's not a real category, and the actual rule works differently from an aftercare-vs-injury style split. Per Guideline I.C.2.a, when the malignancy is chiefly responsible for the encounter and treatment is directed at the primary site, the malignancy itself is the principal/first-listed diagnosis. The exception, under I.C.2.e, is when the administration of chemotherapy, immunotherapy, or radiation is itself chiefly responsible for this encounter — in that case Z51.11 (antineoplastic chemotherapy) is first-listed, with the malignancy as secondary. Z08 and Z09 are a third, different thing entirely: follow-up examination after treatment has been completed, used only once there's no current treatment and no evidence of disease, which doesn't apply here since this chemotherapy course is still active. So the real question isn't 'aftercare or malignancy' — it's whether this specific encounter's own purpose is chemo administration (Z51.11 first) or direct malignancy management (malignancy first); either way, nothing here is coded as aftercare or as a Z08/Z09 follow-up.",
    lookFor: [
      "correctly states there's no 'aftercare following chemotherapy' Z code",
      "cites I.C.2.a (malignancy primary by default) and I.C.2.e (Z51.11 primary when chemo administration is chiefly the reason for the encounter)",
      "correctly distinguishes Z08/Z09 (post-treatment follow-up) from this active-treatment scenario",
    ],
    redFlags: [
      "invents or assumes an 'aftercare following chemotherapy' Z code exists",
      "uses Z08/Z09 for a patient still undergoing active treatment",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-sur-005",
    role: "home-health-coder",
    topic: "surgical-aftercare",
    level: "senior",
    question:
      "Why does CMS require the NOA to be filed within a defined window rather than letting agencies submit it whenever convenient, and what's the coding team's role in hitting that window?",
    answer:
      "The NOA establishes exactly when Medicare's home health benefit period begins for billing and care-coordination purposes, including things like which other providers can bill overlapping services during that window — letting agencies file it on their own schedule would create real ambiguity about coverage and coordination for every other party interacting with that patient's care during the gap. The coding team's role isn't filing the NOA itself in most agencies, but accurate, prompt Start of Care documentation and diagnosis coding is frequently a dependency the NOA submission process needs completed before it can go out, so a coding bottleneck at Start of Care can become an NOA timeliness problem even though coding and NOA submission look like separate workflows on an org chart.",
    lookFor: [
      "explains the NOA's role in establishing benefit-period timing and coordination with other providers",
      "doesn't claim coding files the NOA directly, but identifies it as a frequent upstream dependency",
      "names the real operational risk: a coding bottleneck becoming an NOA timeliness problem",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },
  {
    id: "home-health-coder-sur-006",
    role: "home-health-coder",
    topic: "surgical-aftercare",
    level: "senior",
    question:
      "A chart has conflicting information: the surgeon's discharge summary describes the procedure as 'uncomplicated,' but the home health intake assessment documents clear signs of a complication at the first visit. How do you resolve this for coding purposes?",
    answer:
      "These two documents describe different points in time, not a genuine contradiction — a procedure can be entirely uncomplicated at the moment of surgical discharge and still develop a complication afterward, which is exactly the kind of thing home health is often there to catch early. The coding should reflect the clinical reality documented closest to the real period of care being coded, which here is the home health intake assessment showing the complication, not the earlier discharge summary describing a different, earlier moment in time. I wouldn't treat this as the two documents disagreeing and needing resolution through a query; I'd treat it as two accurate documents about two different points in the patient's timeline, and code from the one that describes the period this episode covers.",
    lookFor: [
      "recognizes the two documents describe different points in time rather than a real contradiction",
      "codes from the documentation closest to the real period of care being billed",
      "doesn't treat this as a discrepancy needing a query, since both documents can be accurate",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },

  // ───────────────────────── falls-dementia-neoplasms (6: 2 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "home-health-coder-fdn-001",
    role: "home-health-coder",
    topic: "falls-dementia-neoplasms",
    level: "fresher",
    question:
      "A patient fell three months ago with no injury, and the referral is now for a fall-prevention and home-safety program. Do you code the fall itself as an active diagnosis?",
    answer:
      "No — a fall with no resulting injury, especially one that happened months ago, isn't an active injury diagnosis anymore; what's clinically relevant going forward is the fact that this patient has a history of falling, which is coded with Z91.81 reflecting that risk factor rather than any acute injury code. This history code is exactly what supports the medical necessity of a fall-prevention and home-safety focused plan of care, since it documents the risk the whole episode is built to address, without misrepresenting a resolved, non-injurious fall from months ago as if it were a current acute event.",
    lookFor: [
      "correctly avoids coding the old, non-injurious fall as an active acute diagnosis",
      "uses Z91.81 (history of falling) to reflect the real ongoing risk factor",
      "connects the history code to what's supporting medical necessity for this plan of care",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-fdn-002",
    role: "home-health-coder",
    topic: "falls-dementia-neoplasms",
    level: "fresher",
    question:
      "Why does dementia coding usually require a behavioral-disturbance specifier, and what happens if a chart documents agitation but the coder picks the code without the specifier?",
    answer:
      "Dementia codes are built to capture not just the cognitive diagnosis itself but whether significant behavioral disturbance — agitation, aggression, and similar symptoms — is also present, because that distinction reflects a real difference in care complexity and the skills a care team needs to safely manage the patient. If the chart documents agitation but the coder selects the version of the code without the behavioral-disturbance specifier, the record understates how complex this patient's care is, which can misrepresent the service intensity the plan of care requires and is a specificity gap in the same family as any other case where documented detail isn't reflected in the code chosen.",
    lookFor: [
      "explains the behavioral-disturbance specifier captures a real difference in care complexity",
      "correctly identifies this as understating service intensity/complexity when omitted",
      "frames this as the same category of specificity error seen elsewhere, not a dementia-specific quirk",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-fdn-003",
    role: "home-health-coder",
    topic: "falls-dementia-neoplasms",
    level: "mid",
    question:
      "Chart excerpt: Patient has a history of breast cancer, treated and in remission four years ago, no current evidence of disease, now on home health for unrelated cardiac rehab. How do you code the cancer history?",
    type: "scenario",
    code: "M1021: Z85.3 Personal history of malignant neoplasm of breast",
    answer:
      "Since the malignancy is treated, in remission, with no current evidence of disease, it's no longer an active neoplasm and shouldn't be coded with an active malignancy code — the correct code is Z85.3, reflecting that this is now a resolved condition relevant to the patient's history rather than something currently being treated. This distinction matters because an active malignancy code implies current, ongoing cancer treatment is part of this episode's picture, which isn't accurate here and would misrepresent both the clinical reality and, if this episode were ever reviewed, exactly what home health is being provided for.",
    lookFor: [
      "correctly moves a resolved, in-remission cancer to Z85.3, not an active malignancy code",
      "explains why using an active code would misrepresent the current clinical picture",
      "keeps the cancer history coded as relevant background, not as what's driving this unrelated episode",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-fdn-004",
    role: "home-health-coder",
    topic: "falls-dementia-neoplasms",
    level: "mid",
    question:
      "A patient has dementia with documented agitation, and a separate recent fall resulted in a hip fracture now healing. Home health is managing both fall-risk safety measures and post-fracture mobility. How do you sequence these?",
    type: "scenario",
    code: "M1021: S72.001D Fracture of unspecified part of neck of right femur, subsequent encounter for closed fracture with routine healing\nM1023: F03.911 Unspecified dementia, unspecified severity, with agitation",
    answer:
      "Both conditions are active and clinically connected — the dementia with behavioral disturbance (F03.911) is a real contributor to this patient's fall risk, which makes the history-of-falling angle secondary to the fact that there was a recent, injurious fall that resulted in a fracture still being treated, not just a risk factor being managed preventively. The hip fracture aftercare, here illustrated as S72.001D with the 7th character D for the healing phase (the exact fracture site and side need to be confirmed against the real chart rather than assumed), is likely the stronger driver of the current service intensity given PT's involvement in mobility, with F03.911 coded as a significant, actively relevant secondary diagnosis given how directly it factors into the safety and fall-risk components of the same plan of care — this is a case where both codes matter to the full clinical picture, not one where either could be safely dropped.",
    lookFor: [
      "treats both conditions as active rather than reducing one to a background risk factor",
      "reasons toward the hip fracture code as likely primary given service intensity, without being rigid about it",
      "keeps F03.911 (dementia with agitation) as a significant secondary diagnosis, not dropped",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-fdn-005",
    role: "home-health-coder",
    topic: "falls-dementia-neoplasms",
    level: "senior",
    question:
      "How would you explain to a new coder why 'history of' codes matter for reimbursement and risk adjustment, when the condition itself is, by definition, no longer active?",
    answer:
      "A 'history of' code doesn't claim the condition is active — it documents that a resolved condition remains clinically relevant to the patient's current risk profile and care planning, which is exactly why it still factors into comorbidity and risk-adjustment logic even though it's not driving today's active treatment. A patient with a history of falling or a history of cancer carries different risk than a patient with no such history, even once the original event or condition has fully resolved, and payment and risk models are explicitly built to account for that lingering risk rather than treating a resolved history as clinically irrelevant. The mistake to correct in a new coder isn't using history codes — it's either omitting a clinically relevant history code because the condition is resolved, or conversely treating an old history code as if it still means the condition is active today.",
    lookFor: [
      "explains history codes capture lingering risk relevance, not current active status",
      "connects this correctly to comorbidity/risk-adjustment logic",
      "names both failure modes: omitting relevant history, and treating history as current activity",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "advanced" },
  },
  {
    id: "home-health-coder-fdn-006",
    role: "home-health-coder",
    topic: "falls-dementia-neoplasms",
    level: "senior",
    question:
      "A family member tells the home health nurse the patient 'falls all the time' but no fall is documented anywhere in the clinical record. Can this verbal report alone support a history-of-falling code?",
    answer:
      "A family member's verbal report is real, clinically useful information, but it isn't itself clinical documentation a coder can code from directly — the right move is for the clinician to document that reported history in the real clinical record, including enough detail to support it as a genuine clinical finding rather than secondhand hallway conversation, and for the coder to code from that documented note once it exists, not from an unrecorded verbal exchange the coder happened to hear about. This is the same principle as the uncertain-diagnosis and documentation-query discipline applied in a different direction: information has to make it into the real record, documented by the clinician responsible for that assessment, before it becomes codeable, no matter how credible or clinically relevant the source of that information is.",
    lookFor: [
      "states the verbal report alone isn't codeable documentation",
      "directs the fix toward getting the clinician to document it in the record first",
      "connects this to the broader principle that only documented findings are codeable, regardless of source credibility",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },

  // ───────────────────────── infections-drug-therapy (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "home-health-coder-inf-001",
    role: "home-health-coder",
    topic: "infections-drug-therapy",
    level: "fresher",
    question:
      "What is the Z79 category used for, and why would a patient on long-term antibiotic therapy need one of these codes?",
    answer:
      "The Z79 category covers long-term (current) drug therapy — codes that document a patient is on an ongoing medication regimen for a reason distinct from coding the condition the drug is treating. A patient on long-term antibiotic therapy for a chronic or hard-to-clear infection would get a code reflecting that long-term drug use explicitly, alongside whatever code captures the infection itself, because the long-term therapy carries its own clinical relevance — monitoring needs, interaction risks, and care planning considerations — that's worth capturing on the record independent of the underlying diagnosis. This is similar in spirit to other Z79 codes used for long-term use of other medication classes, where the point is documenting the ongoing therapy itself as clinically significant information.",
    lookFor: [
      "correctly describes Z79 as long-term (current) drug therapy codes",
      "explains it's coded alongside, not instead of, the condition the drug is treating",
      "connects this to real clinical relevance (monitoring, interaction risk) rather than treating it as a formality",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "fundamentals" },
  },
  {
    id: "home-health-coder-inf-002",
    role: "home-health-coder",
    topic: "infections-drug-therapy",
    level: "mid",
    question:
      "Chart excerpt: Patient has a documented wound infection being treated with a specific organism identified on culture, plus a long-standing Z79 code for long-term anticoagulant use for an unrelated cardiac history. How do you sequence all of this?",
    type: "scenario",
    code: "M1021: L08.9 Local infection of the skin and subcutaneous tissue, unspecified\nM1023: Z79.01 Long term (current) use of anticoagulants\nL08.9 is only a placeholder here — a real chart would support a more specific site code plus a B95-B97 organism code, neither of which this excerpt names.",
    answer:
      "The active wound infection — L08.9 here only because this excerpt doesn't name the specific wound site or organism; a real chart would support a more specific infection code plus a B95-B97 organism code under the 'use additional code' instruction — is the stronger driver of today's skilled wound care and should generally be sequenced ahead of Z79.01, the long-term anticoagulant therapy code, since the infection is the acute, actively managed problem this episode is organized around. Z79.01 stays on the record as a secondary diagnosis, since it remains clinically relevant — it affects wound care decisions directly, given bleeding-risk considerations around anticoagulation — but it isn't what's driving the plan of care's intensity the way the active infection is. This is a case where a secondary code that looks unrelated to the primary diagnosis on its face is clinically connected to it in a real, practical way worth noting in the documentation.",
    lookFor: [
      "sequences the active wound infection ahead of Z79.01",
      "correctly applies the organism identification via 'use additional code' where relevant, and is honest this excerpt doesn't support a more specific code",
      "notes the practical clinical connection between the two (anticoagulation affecting wound care decisions)",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-inf-003",
    role: "home-health-coder",
    topic: "infections-drug-therapy",
    level: "mid",
    question:
      "A patient's chart documents 'sepsis, resolved, now receiving IV antibiotic completion therapy at home.' Is sepsis still an active diagnosis for this home health episode?",
    answer:
      "If sepsis is explicitly documented as resolved, it's not coded as an active diagnosis for this episode — coding it as active would misrepresent a life-threatening condition as still present when the chart says otherwise, which is a serious accuracy issue, not a minor one. What's driving this home health episode is completion of the antibiotic course, which would be coded reflecting the underlying infection being treated by that antibiotic course plus the appropriate long-term drug therapy code, with sepsis itself available as relevant recent history rather than an active code. The precision matters a lot here explicitly because sepsis is such a high-acuity diagnosis that coding it as active when it's resolved could significantly and inaccurately inflate how severe this episode looks.",
    lookFor: [
      "correctly avoids coding resolved sepsis as an active diagnosis",
      "identifies the real active driver as the underlying infection plus ongoing antibiotic therapy",
      "notes the specific stakes of inaccurately coding a high-acuity diagnosis like sepsis as active",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "intermediate" },
  },
  {
    id: "home-health-coder-inf-004",
    role: "home-health-coder",
    topic: "infections-drug-therapy",
    level: "senior",
    question:
      "How would you build a review checkpoint explicitly for long-term drug therapy codes, given how easily they can either be forgotten or left stale across recertifications?",
    answer:
      "I'd treat long-term drug therapy codes as needing the same recertification-time re-evaluation as any other active diagnosis, not a 'set once at Start of Care and forget' category — the checkpoint I'd build is simple: at every recertification, confirm the medication is still being taken long-term, since therapy can end, change, or get discontinued over an episode without anyone necessarily flagging it back to coding. I'd also explicitly check for the reverse gap — a patient on a new long-term medication regimen that was started mid-episode but never got its own Z79 code added at all, since that's a quieter, easy-to-miss omission compared to a stale code that's at least visibly present and gets questioned eventually.",
    lookFor: [
      "treats long-term drug therapy codes as requiring recertification-time re-evaluation, not a set-once code",
      "checks explicitly for therapy that's ended or changed without the code being updated",
      "also checks for the reverse gap — a new long-term therapy never getting coded at all",
    ],
    lesson: { academy: "healthcare", technology: "icd-10-cm", section: "advanced" },
  },

  // ───────────────────────── oasis-diagnosis-items (6: 2 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "home-health-coder-oas-001",
    role: "home-health-coder",
    topic: "oasis-diagnosis-items",
    level: "fresher",
    question:
      "What do the OASIS-E2 diagnosis items (M1021 and M1023) capture, and how does that differ from what the ICD-10-CM coder's own job is on the same chart?",
    answer:
      "M1021 and M1023 are the OASIS items where the clinician doing the assessment records the primary diagnosis and up to several secondary diagnoses as they understand the patient's clinical picture at that assessment point, in their own clinical judgment. The ICD-10-CM coder's job is related but distinct — translating the full clinical documentation, including but not limited to what the assessing clinician entered on these OASIS items, into accurate, fully specified ICD-10-CM codes following the coding guidelines and conventions, which sometimes means the coder needs to code more explicitly than the OASIS item alone would suggest, or query back to the clinician if the OASIS entry and the rest of the chart don't line up.",
    lookFor: [
      "correctly describes M1021/M1023 as the clinician's own diagnosis entries on the OASIS assessment",
      "distinguishes this from the coder's separate job of applying full ICD-10-CM specificity and guidelines",
      "notes the coder may need to query back when the OASIS entry and chart documentation don't align",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-oas-002",
    role: "home-health-coder",
    topic: "oasis-diagnosis-items",
    level: "fresher",
    question:
      "If the clinician's OASIS entry for the primary diagnosis and the coder's own ICD-10-CM analysis disagree, whose call wins?",
    answer:
      "Neither one automatically overrides the other — a disagreement between the OASIS entry and the coder's own read of the chart is a signal to go back to the documentation and figure out why they disagree, not a contest to be settled by seniority or role. Often the disagreement resolves itself once both sides are looking at the same full record — the clinician may have been working from an earlier or narrower slice of information than what later made it into the chart, or the coder may have missed context the clinician had directly from the patient encounter. If it doesn't resolve by re-reading the documentation together, that's exactly the kind of case that should go to a documentation query or a direct conversation with the clinician, rather than either side unilaterally overriding the other's judgment.",
    lookFor: [
      "rejects the framing that either role automatically wins the disagreement",
      "treats the disagreement as a prompt to re-check the documentation together first",
      "falls back to a documentation query or direct conversation rather than a unilateral override",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-oas-003",
    role: "home-health-coder",
    topic: "oasis-diagnosis-items",
    level: "mid",
    question:
      "Why might a coder legitimately code a more specific ICD-10-CM code than what the clinician's M1021 entry literally states, without that being an error on the clinician's part?",
    answer:
      "The OASIS diagnosis items capture the clinician's clinical identification of the condition, but they're not themselves written in full ICD-10-CM code format with every specificity element spelled out — a clinician might correctly identify 'diabetic foot ulcer' on M1021 without separately specifying laterality or depth the way the final ICD-10-CM code requires, because that level of granular code-set structure isn't the clinician's job to apply. The coder's role is to take the clinician's correct clinical identification and the rest of the supporting chart documentation and translate it into the fully specified code the guidelines require — that's a difference in job function and required detail level, not the clinician getting the diagnosis wrong, and framing it that way to a clinician would misdescribe what happened.",
    lookFor: [
      "explains OASIS items capture clinical identification, not full ICD-10-CM code-level specificity",
      "frames the gap as a difference in job function, not a clinician error",
      "notes the coder's job is translating the clinical identification into the fully specified code using the rest of the chart",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-oas-004",
    role: "home-health-coder",
    topic: "oasis-diagnosis-items",
    level: "mid",
    question:
      "An OASIS assessment lists five secondary diagnoses on M1023, but the plan of care and visit notes only address two of them clinically. How do you handle the other three for coding purposes?",
    type: "scenario",
    answer:
      "A condition listed on M1023 is a real diagnosis the clinician identified, but being listed there doesn't automatically mean it's an active diagnosis this specific home health episode is managing or should be billing for — the coder's job is to check each listed condition against the real plan of care and documentation to confirm it's relevant to this episode's services, not just historically true about the patient. For the three conditions the plan of care and visit notes don't address, the right approach depends on what the chart shows: if they're resolved or simply not being actively managed this episode, they may not belong as active secondary diagnoses on the claim at all, while if they're still active but just not the current visit focus, they can still be coded as relevant secondary diagnoses — the distinguishing question is whether the record supports ongoing relevance, not just whether the clinician listed it.",
    lookFor: [
      "doesn't assume every M1023 entry automatically becomes a billed secondary diagnosis",
      "checks each one against the plan of care and documentation for genuine current relevance",
      "distinguishes 'resolved/not managed' from 'active but not the current visit focus' rather than treating all three the same",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-oas-005",
    role: "home-health-coder",
    topic: "oasis-diagnosis-items",
    level: "senior",
    question:
      "How would you train clinical staff doing OASIS assessments to document in a way that makes the coder's job more accurate, without turning them into amateur ICD-10-CM coders?",
    answer:
      "The goal isn't teaching clinicians code-set mechanics — it's getting them to document the specific clinical details that drive specificity even if they never think about it in ICD-10-CM terms: laterality, depth or stage for wounds, whether a condition is acute or chronic, whether a symptom has an identified cause or is still being worked up. None of that requires knowing a single code; it requires knowing which plain clinical facts the coding process needs spelled out rather than implied. I'd build this training around real before-and-after documentation examples from their own agency's real charts — showing a vague note next to the same encounter documented with the specific details filled in — since seeing the concrete difference in their own clinical language lands far better than an abstract list of coding rules they have no reason to internalize as part of their own job.",
    lookFor: [
      "focuses training on plain clinical specifics (laterality, stage, acuity, cause), not ICD-10-CM mechanics",
      "explains clinicians don't need to know codes, just which facts the coding process needs explicit",
      "proposes real before-and-after documentation examples rather than abstract rule explanations",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },
  {
    id: "home-health-coder-oas-006",
    role: "home-health-coder",
    topic: "oasis-diagnosis-items",
    level: "senior",
    question:
      "A compliance review raises concern that M1021/M1023 entries and the submitted ICD-10-CM codes don't match closely enough across a sample of charts to feel comfortable. What's your framework for deciding if this is a real problem?",
    answer:
      "The first thing I'd establish is what 'match' should even mean here, since a perfect one-to-one match between a clinician's plain-language OASIS entry and a fully specified ICD-10-CM code was never the expectation — the coder is supposed to add specificity and apply guideline logic the OASIS entry alone doesn't carry, so some divergence is normal and correct, not a red flag by itself. What I'd look for is whether the coded diagnosis is a reasonable, documentation-supported refinement of what the clinician identified, versus cases where the coded diagnosis points to a different condition than what the clinician described, with no documentation trail explaining the shift — that second pattern is the real compliance concern, and distinguishing it from normal, expected specificity-adding divergence is the whole point of the review, not something to gloss over by treating any mismatch as equally suspicious.",
    lookFor: [
      "rejects a naive 'OASIS and ICD-10-CM should match exactly' standard as the wrong baseline",
      "distinguishes normal specificity-adding divergence from an unexplained condition shift",
      "frames the real review question around documentation support for divergence, not raw match rate",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },

  // ───────────────────────── face-to-face-noa (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "home-health-coder-f2f-001",
    role: "home-health-coder",
    topic: "face-to-face-noa",
    level: "fresher",
    question:
      "What is the face-to-face encounter requirement, and why does it matter for a coder, who isn't the one conducting that visit?",
    answer:
      "The face-to-face encounter requirement is a Medicare condition for home health eligibility: a physician or allowed practitioner must have had a qualifying in-person encounter with the patient related to the reason for home health, documented and tied to certifying the need for home health services. A coder isn't the one conducting that encounter, but the documentation from it is often where the supporting clinical detail for the primary diagnosis comes from — a coder reviewing a chart that's missing or has a weak face-to-face encounter note isn't just looking at an administrative gap, they're often looking at the same gap that would make the primary diagnosis itself under-supported, so the two issues are frequently connected in practice even though they're technically separate requirements.",
    lookFor: [
      "correctly defines the face-to-face requirement as a physician/practitioner encounter supporting eligibility",
      "explains a coder doesn't perform it but often relies on its documentation for diagnosis support",
      "connects a weak face-to-face note to a likely weak primary-diagnosis support issue",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-f2f-002",
    role: "home-health-coder",
    topic: "face-to-face-noa",
    level: "mid",
    question:
      "A chart's face-to-face encounter note describes a different primary condition than what the referral and plan of care identify as driving home health services. What does a coder do with this?",
    type: "scenario",
    answer:
      "This is worth flagging rather than quietly resolving by just picking one source over the other — a genuine mismatch between the face-to-face encounter's documented reason and the referral and plan of care's stated reason for home health is exactly the kind of compliance-relevant gap that needs to go back to whoever manages eligibility and physician documentation, not something a coder should paper over by selecting whichever diagnosis seems more convenient to code. The coder's own diagnosis coding should still reflect what's driving the current plan of care's skilled services, since that's what the coder's job is about, but the mismatch itself is separately worth raising, since it points at a real eligibility-documentation question that coding accuracy alone doesn't resolve.",
    lookFor: [
      "flags the mismatch rather than silently resolving it by picking one source",
      "still codes the diagnosis that reflects what's driving the plan of care",
      "recognizes this also raises a separate eligibility/compliance concern worth escalating",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-f2f-003",
    role: "home-health-coder",
    topic: "face-to-face-noa",
    level: "mid",
    question:
      "An agency misses the NOA submission window for a new admission. Besides the financial impact, what should the coding team explicitly double-check once the late NOA is eventually filed?",
    answer:
      "Once a late NOA is filed, the coding team should explicitly re-confirm that the diagnosis coding and the documentation it's based on still accurately reflect the patient's real clinical status as of when the payment period legitimately starts, since a delay between Start of Care documentation and NOA filing creates a window where the patient's condition could have changed and the original coding might no longer be current. This isn't about re-coding reflexively just because the NOA was late — it's a prompt to verify the existing coding is still accurate given the elapsed time, since a late NOA is often a symptom of a broader workflow backlog that could also mean the diagnosis documentation itself didn't get the usual timely attention.",
    lookFor: [
      "focuses the check on whether the original coding is still accurate given the elapsed time, not reflexive re-coding",
      "explains the clinical-change risk a documentation-to-filing delay creates",
      "connects a late NOA to the possibility of a broader workflow backlog affecting coding quality too",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-f2f-004",
    role: "home-health-coder",
    topic: "face-to-face-noa",
    level: "senior",
    question:
      "How would you design a Start of Care workflow checkpoint that catches a weak or missing face-to-face encounter note before it becomes a coding and eligibility problem downstream?",
    answer:
      "I'd put the checkpoint as early as possible in the Start of Care workflow, before coding even begins in earnest — a quick, specific check confirming the face-to-face encounter documentation exists, is tied to the reason for home health, and supports the primary diagnosis the referral identifies, rather than discovering the gap only once a coder is deep into building out the full diagnosis list and plan of care around a foundation that turns out to be shaky. Catching it early means the agency has time to go back to the certifying physician for clarification or additional documentation before the NOA and plan of care are built on top of it, which is a much cheaper fix than unwinding coding and billing decisions after the fact once the gap surfaces during an audit or a claim denial.",
    lookFor: [
      "places the checkpoint early in the workflow, before coding is built out around a shaky foundation",
      "explicitly checks the encounter is tied to the reason for home health and supports the primary diagnosis",
      "explains why catching it early is cheaper than fixing it after coding/billing has already proceeded",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },

  // ───────────────────────── documentation-queries (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "home-health-coder-doc-001",
    role: "home-health-coder",
    topic: "documentation-queries",
    level: "fresher",
    question:
      "What makes a documentation query 'compliant' versus 'leading,' and why does the difference matter?",
    answer:
      "A compliant query asks an open question that gives the physician or clinician room to answer with their own clinical judgment — something like asking them to clarify or specify a diagnosis based on documented clinical indicators, without suggesting which specific answer the coder expects or wants. A leading query suggests the desired answer directly, essentially asking the physician to confirm a diagnosis the coder has already decided on, which risks the physician agreeing out of convenience or deference rather than genuine independent clinical judgment. The difference matters because a leading query can produce documentation that looks confirmed but was driven by the coder rather than the clinician's own assessment, which undermines the entire point of having a physician, not a coder, make the real diagnosis.",
    lookFor: [
      "correctly describes a compliant query as open, without suggesting the desired answer",
      "correctly describes a leading query as one that suggests or pushes toward a specific answer",
      "explains why a leading query undermines genuine physician clinical judgment",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-doc-002",
    role: "home-health-coder",
    topic: "documentation-queries",
    level: "mid",
    question:
      "Write a compliant documentation query for a chart where the physician documented 'kidney disease' with no stage specified, but a recent lab value in the chart is consistent with a specific stage.",
    type: "scenario",
    answer:
      "A compliant version would be something like: 'The documentation identifies kidney disease. A recent lab finding is noted in the chart. Could you please specify the current stage of the patient's chronic kidney disease based on your clinical assessment?' This stays compliant because it asks the physician to apply their own clinical judgment to specify the stage, points them toward the relevant documentation without telling them what conclusion to draw from it, and doesn't name the specific stage the coder suspects fits, leaving that conclusion entirely to the physician. A non-compliant version would instead say something like 'please confirm this is stage 3 CKD based on the lab value,' which hands the physician the answer and just asks for a signature on it rather than their real independent judgment.",
    lookFor: [
      "produces an open-ended query that doesn't name the specific stage the coder suspects",
      "points to the relevant documentation without drawing the conclusion for the physician",
      "explicitly contrasts it with what a non-compliant, leading version of the same query would look like",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-doc-003",
    role: "home-health-coder",
    topic: "documentation-queries",
    level: "mid",
    question:
      "A physician's office is slow to respond to documentation queries, and it's creating a backlog of charts waiting on answers before they can be finalized and billed. How do you handle the backlog without resorting to leading queries just to get faster responses?",
    answer:
      "Faster isn't worth getting through a leading query that trades compliance for speed — the backlog has to be managed as a workflow and relationship problem, not solved by compromising the query itself. Practically, that means tracking queries by age and following up proactively rather than waiting passively, understanding which specific offices or individual physicians are consistently slow so the issue can be raised directly and explicitly rather than as a vague general complaint, and making the query itself as easy and fast as possible for a busy physician to answer, like clear, specific, single-question queries rather than long or multi-part ones that invite deprioritization. If a particular office remains consistently unresponsive despite this, that's worth escalating as a referral-relationship issue, since it affects more than just this one backlog.",
    lookFor: [
      "rejects shortening the backlog by making queries more leading or suggestive",
      "proposes concrete workflow fixes — tracking query age, proactive follow-up, specific per-office escalation",
      "treats a chronically unresponsive office as a relationship issue worth escalating, not just absorbed",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-doc-004",
    role: "home-health-coder",
    topic: "documentation-queries",
    level: "senior",
    question:
      "How would you audit a coding team's query habits to catch leading queries that aren't obviously leading on their face, but are still subtly steering the physician toward an answer?",
    answer:
      "The obviously leading queries — the ones that literally name the suspected diagnosis and ask for confirmation — are the easy catches. The subtler problem is a query that's technically open-ended in its grammar but still steers through what it includes or omits, like mentioning only the clinical findings that support one specific diagnosis while leaving out findings that would point toward an alternative, which nudges the physician toward a particular answer without ever naming it outright. I'd audit this by comparing the full chart against what each query surfaced to the physician, explicitly checking whether a query selectively cited supporting evidence for only one possible answer when the chart had other relevant findings available — that comparison catches the subtle version a surface read of the query's wording alone would miss.",
    lookFor: [
      "distinguishes the easy-to-catch, overtly leading query from a subtler, selectively-worded one",
      "describes the subtle version as steering through what's included/omitted, not through direct suggestion",
      "proposes comparing the query against the full chart to catch selective evidence citation",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },

  // ───────────────────────── productivity-qa (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "home-health-coder-pqa-001",
    role: "home-health-coder",
    topic: "productivity-qa",
    level: "fresher",
    question:
      "Why do most agencies track coding accuracy and coding productivity as two separate numbers rather than one combined score?",
    answer:
      "Accuracy and productivity measure different things and can move in opposite directions — a coder can hit a high volume of charts per day while making real errors, or move slowly and carefully while still missing something, so collapsing both into one score would hide which one needs attention when a problem shows up. Tracking them separately lets a QA process distinguish a coder who's fast but making specificity or sequencing errors from one who's accurate but working at an unsustainable pace, which are two completely different coaching conversations requiring different fixes. Agency-specific targets for either number vary a lot, so a coder shouldn't expect one universal benchmark across every employer.",
    lookFor: [
      "explains accuracy and productivity measure different things and can diverge",
      "connects separate tracking to being able to diagnose which specific problem exists",
      "avoids stating a specific universal productivity number, correctly calling it agency-specific",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-pqa-002",
    role: "home-health-coder",
    topic: "productivity-qa",
    level: "mid",
    question:
      "What are the main categories a QA audit typically sorts coding errors into, and why does the category matter more than just a raw error count?",
    answer:
      "Errors typically get sorted into categories like sequencing errors (right codes, wrong order), specificity errors (a less specific code used when more detail was documented), omission errors (a documented, relevant diagnosis never coded at all), and convention or guideline misapplication (like getting an Excludes1 or a 'with' presumption wrong). The category matters more than the raw count because each one points to a different root cause and a different fix — a cluster of specificity errors suggests a checklist or workflow gap, while a cluster of guideline-misapplication errors suggests a genuine knowledge gap needing retraining, and treating every error the same regardless of category means the fix applied is often aimed at the wrong real problem.",
    lookFor: [
      "names at least three distinct error categories (sequencing, specificity, omission, convention misapplication)",
      "explains why category matters more than raw count — different categories need different fixes",
      "connects at least one category to its likely root cause and appropriate fix",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-pqa-003",
    role: "home-health-coder",
    topic: "productivity-qa",
    level: "mid",
    question:
      "A coder is told their productivity is below target. They respond that the charts they've been assigned recently are unusually complex multi-problem cases. How do you evaluate that explanation fairly?",
    type: "scenario",
    answer:
      "The explanation deserves a real check, not automatic acceptance or automatic dismissal — pulling the coder's recent chart assignments and comparing their real complexity (number of active diagnoses, how many required a documentation query, how much sequencing judgment was required) against their typical caseload and against peers' caseloads over the same period is the fair way to evaluate it. If the complexity claim holds up against that comparison, the productivity target itself, or at least how it's being applied to this coder's specific assignment mix, is the real problem to fix, not the coder. If the complexity claim doesn't hold up against a real comparison, that's worth a direct, specific conversation grounded in the real data rather than dismissing the explanation outright without checking it first.",
    lookFor: [
      "neither accepts nor dismisses the explanation without checking it against real data",
      "proposes a concrete comparison method (chart complexity, query frequency, vs. peers over the same period)",
      "follows through on both possible outcomes — fixing the target/assignment, or having a grounded conversation if it doesn't hold up",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-pqa-004",
    role: "home-health-coder",
    topic: "productivity-qa",
    level: "senior",
    question:
      "How would you redesign a QA process that currently only samples a small percentage of charts after billing, so that errors are caught before they go out the door rather than after?",
    answer:
      "Catching errors purely after billing means every caught error is already a claim that went out wrong, so I'd push as much of the review as possible to before submission for the specific error categories that carry the most compliance or financial risk — high-risk categories like a newly flagged specificity pattern or any chart that required a documentation query would get a pre-submission second look, while lower-risk, well-established coding patterns could stay on the lighter post-submission sampling approach, since reviewing everything pre-submission at full depth usually isn't sustainable at real caseload volume. I'd also make sure the post-submission sample isn't just random — weighting it toward the same high-risk categories, and toward any coder or pattern that's recently shown a problem, so the limited sampling budget is spent where it's most likely to catch something real rather than spread evenly regardless of risk.",
    lookFor: [
      "shifts review earlier (pre-submission) explicitly for the highest-risk categories, not everything",
      "acknowledges full pre-submission review of every chart usually isn't sustainable at real volume",
      "weights the remaining post-submission sample toward risk rather than keeping it purely random",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },

  // ───────────────────────── ai-era (8: 2 fresher, 4 mid, 2 senior) ─────────────────────────
  {
    id: "home-health-coder-ai-001",
    role: "home-health-coder",
    topic: "ai-era",
    level: "fresher",
    question:
      "A CAC (computer-assisted coding) tool suggests a code for a chart you're reviewing. What's your responsibility as the human coder before that code goes anywhere near a claim?",
    answer:
      "A CAC suggestion is a starting point, not a finished decision — the coder is still responsible for verifying that the suggested code is supported by the full documentation, checking it against the same conventions and guidelines that would apply to any manually selected code, including whether a more specific code was available that the tool didn't surface, or whether the tool's suggestion missed a convention like an Excludes1 relationship. Accepting a CAC suggestion without that verification is functionally the same as guessing, just with a confident-looking tool doing the guessing instead of the coder, and the accountability for whatever ends up on the claim stays with the human coder either way, not the software.",
    lookFor: [
      "frames the CAC suggestion as a starting point requiring independent verification, not a finished answer",
      "names specific things to check (documentation support, specificity, conventions the tool might miss)",
      "states accountability for the final code stays with the human coder regardless of the tool",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "fundamentals" },
  },
  {
    id: "home-health-coder-ai-002",
    role: "home-health-coder",
    topic: "ai-era",
    level: "fresher",
    question:
      "Why should a coder never paste chart content into a general public AI chatbot to get help figuring out a tricky code, even if it would save time?",
    answer:
      "Chart content contains protected health information, and a general-purpose public AI tool isn't a covered or authorized system under a HIPAA business associate agreement the way an agency's real coding and EMR systems are — pasting real patient documentation into it, even a small excerpt, is a real PHI disclosure outside of any authorized data-handling agreement, not a gray area or a minor convenience shortcut. This holds even if the coder's intent is purely to get help, strips obvious identifiers, or only shares a small portion — the underlying clinical detail itself can still be identifying or simply isn't authorized to leave the agency's systems at all, and the time saved never outweighs a real compliance and patient-privacy violation.",
    lookFor: [
      "correctly identifies this as a genuine PHI disclosure, not a gray area",
      "explains general public AI tools aren't covered under the agency's authorized data-handling agreements",
      "rejects the idea that stripping identifiers or using a 'small' excerpt makes it acceptable",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "fundamentals" },
  },
  {
    id: "home-health-coder-ai-003",
    role: "home-health-coder",
    topic: "ai-era",
    level: "mid",
    question:
      "An autonomous or semi-autonomous coding system flags a chart as 'high confidence, no review needed.' Should a coder ever skip reviewing it on that basis alone?",
    type: "scenario",
    answer:
      "No — a confidence score from the tool reflects how certain the model is given its own training and the input it was given, not an independent guarantee that the code is correct against this specific patient's full documentation and the current guidelines; a high-confidence score and a correct code are correlated, not the same thing. Treating 'high confidence' as a substitute for review means the coder has effectively delegated the final accountability for the claim to the tool's own self-assessment, which isn't how the accountability works — it stays with the human reviewer regardless of what the tool reports about its own certainty. A reasonable workflow can absolutely use confidence scores to prioritize where human attention goes first, spending more scrutiny on lower-confidence flags, but 'high confidence' should never mean zero review.",
    lookFor: [
      "rejects skipping review purely on a high-confidence flag",
      "explains a confidence score reflects the model's own certainty, not an independent correctness guarantee",
      "allows confidence scores to prioritize review order, but not eliminate review entirely",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "intermediate" },
  },
  {
    id: "home-health-coder-ai-004",
    role: "home-health-coder",
    topic: "ai-era",
    level: "mid",
    question:
      "You override an AI-suggested code because you believe it's wrong, but you're not 100% certain. What should you document about that override decision?",
    answer:
      "The override itself should be based on the real documentation supporting your alternative code, and it's worth being able to point to exactly what in the chart led to the different conclusion — not just a note that says 'disagreed with the tool,' but the specific clinical or guideline-based reasoning, the same standard that would apply to defending any coding decision on audit regardless of whether AI was involved at all. If genuine uncertainty remains even after reviewing the documentation closely, that's a case for a documentation query to resolve the clinical ambiguity, or a second human opinion from a senior coder, rather than either defaulting back to the AI's suggestion just because you're not fully certain, or locking in your own guess without resolving the uncertainty either.",
    lookFor: [
      "grounds the override in specific documentation/guideline reasoning, not just disagreement with the tool",
      "holds the override to the same accountability standard as any other coding decision",
      "proposes resolving genuine remaining uncertainty through a query or second opinion, not defaulting either way",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "intermediate" },
  },
  {
    id: "home-health-coder-ai-005",
    role: "home-health-coder",
    topic: "ai-era",
    level: "mid",
    question:
      "An agency adopts a CAC tool and productivity targets quietly go up, with the assumption that the tool makes coders faster. How would you push back on that assumption if your own experience says otherwise?",
    answer:
      "I'd bring real data rather than just a feeling that the assumption is wrong — tracking how much time is saved on straightforward charts versus how much additional verification time complex or ambiguous charts now require, since a tool that speeds up the easy majority of charts while adding real verification overhead on the harder minority can net out to a smaller productivity gain than a blanket target increase assumes. I'd present that breakdown explicitly rather than a general complaint that the new target feels too high, since 'the tool helps here but creates real extra work there' is something management can act on, while 'I don't think this is working' on its own usually just gets read as resistance to a new tool rather than a specific, fixable calibration problem with the target itself.",
    lookFor: [
      "proposes bringing concrete time-tracking data rather than a general complaint",
      "distinguishes time saved on straightforward charts from added verification overhead on complex ones",
      "frames the pushback as a specific, actionable calibration issue, not general resistance to the tool",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "intermediate" },
  },
  {
    id: "home-health-coder-ai-006",
    role: "home-health-coder",
    topic: "ai-era",
    level: "mid",
    question:
      "What's a concrete type of coding exception where an AI/CAC tool is especially likely to get it wrong, based on what you know about how these tools generally work?",
    answer:
      "Cases hinging on explicit documentation that overrides a normally presumed relationship are a strong candidate — the 'with' presumption for diabetes or hypertension, or the uncertain-diagnosis rule, are exactly the kind of pattern a tool trained heavily on the common, default case can apply correctly most of the time while missing the specific sentence in a chart that overrides the default in this particular patient's record, since the override is often a small, easily missed detail buried in surrounding narrative text rather than a structured field the tool is weighting heavily. That's precisely why human review matters most on exactly the charts where a default presumption is in play, since those are the cases where a plausible-looking but wrong tool suggestion is most likely to slip through unnoticed if the coder isn't explicitly looking for an override.",
    lookFor: [
      "names a concrete exception type (an overridden presumption) rather than a vague 'AI makes mistakes'",
      "explains why a tool trained on the common case can miss a small overriding detail in narrative text",
      "connects this to where human review attention should explicitly concentrate",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "intermediate" },
  },
  {
    id: "home-health-coder-ai-007",
    role: "home-health-coder",
    topic: "ai-era",
    level: "senior",
    question:
      "An agency wants to reduce human coder headcount because their CAC tool's accuracy metrics look strong in testing. What questions would you want answered before supporting that decision?",
    answer:
      "I'd want to know what the tool's tested accuracy was measured against — a tool that scores well on straightforward, common charts can still perform much worse on the complex multi-problem cases, overridden presumptions, and ambiguous documentation that make up a real, ongoing share of any caseload, so a single aggregate accuracy number can hide exactly where the tool is weak. I'd also want clarity on who remains accountable for a wrong code that reaches a claim once headcount is reduced, since the accountability for a submitted code doesn't go away just because fewer humans are reviewing it, and a thinner review layer on a tool that's weaker on complex cases is a real compliance exposure, not just an efficiency trade-off, that needs to be weighed against whatever cost savings the headcount reduction is projected to produce.",
    lookFor: [
      "pushes past the aggregate accuracy number to ask what it was measured against",
      "explicitly raises the risk of hidden weakness on complex/ambiguous cases",
      "frames the accountability and compliance-exposure question as central, not secondary to cost savings",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "advanced" },
  },
  {
    id: "home-health-coder-ai-008",
    role: "home-health-coder",
    topic: "ai-era",
    level: "senior",
    question:
      "How would you build an ongoing audit process explicitly for AI-assisted coding, as distinct from the general QA process already covering human coding errors?",
    answer:
      "I'd track AI-specific signals the general QA process doesn't naturally surface: the rate at which human coders override the tool's suggestions, broken down by diagnosis category rather than as one blended number, since a tool performing well overall but poorly on a specific, recurring category of chart is exactly the pattern a blended metric hides. I'd also explicitly sample cases where a coder accepted a high-confidence suggestion without much apparent scrutiny, checking those against the full documentation just as rigorously as a standard QA sample would, since that's precisely the failure mode — quiet, confident, unreviewed acceptance — that a general QA process built around human-authored errors wouldn't necessarily be designed to catch. Over time, a rising override rate in a specific category is itself a useful early signal that either the tool's handling of that category has degraded or that category has gotten clinically harder, both worth investigating directly.",
    lookFor: [
      "tracks override rate broken down by diagnosis category, not as one blended number",
      "explicitly samples quietly-accepted high-confidence suggestions, not just overridden ones",
      "treats a rising category-specific override rate as an early signal worth investigating on its own",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "advanced" },
  },

  // ───────────────────────── oasis-functional-review (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "home-health-coder-ofr-001",
    role: "home-health-coder",
    topic: "oasis-functional-review",
    level: "fresher",
    question:
      "Beyond the diagnosis items, why would a coder ever need to look at the OASIS functional assessment items at all?",
    answer:
      "The OASIS functional items describe the patient's real physical and cognitive functioning — things like mobility and self-care ability — and PDGM uses a functional impairment level derived from those items as part of how a 30-day period is grouped and weighted, alongside the clinical group the primary diagnosis drives. A coder benefits from at least a general awareness of this because a diagnosis list that describes a severely impaired patient but functional items that describe near-independent functioning, or the reverse, is a real internal inconsistency worth noticing and raising, even though the coder isn't the one completing the functional assessment itself — consistency between the two paints a coherent clinical picture, and a glaring mismatch is worth a second look rather than being ignored as outside the coder's lane.",
    lookFor: [
      "explains functional items feed a functional impairment level used alongside the clinical group",
      "frames the coder's interest as checking consistency, not completing the assessment themselves",
      "gives a concrete example of what an inconsistency would look like",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-ofr-002",
    role: "home-health-coder",
    topic: "oasis-functional-review",
    level: "mid",
    question:
      "A chart's diagnosis list describes a patient recovering well from a minor procedure with no major mobility concerns, but the functional assessment items describe significant dependence in several basic activities. What would you do with that mismatch?",
    type: "scenario",
    answer:
      "This is worth raising rather than resolving unilaterally — a coder shouldn't change either the diagnosis coding or the functional assessment items based on their own read of which one seems more plausible, since each is completed by whoever is responsible for that specific part of the record and the coder typically isn't the one who performed the functional assessment. The right move is flagging the apparent inconsistency to the clinician or supervisor responsible for the OASIS assessment, since it may point to a real condition that isn't yet reflected on the diagnosis list at all — functional dependence significant enough to show up this clearly often has an underlying cause that's relevant to code, and the mismatch itself might be the first sign something's missing from the clinical picture rather than just a documentation inconsistency to quietly paper over.",
    lookFor: [
      "doesn't unilaterally resolve the mismatch by changing either side based on the coder's own guess",
      "flags the inconsistency to whoever is responsible for the OASIS assessment",
      "considers that the mismatch might point to a real, undocumented diagnosis worth investigating",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-ofr-003",
    role: "home-health-coder",
    topic: "oasis-functional-review",
    level: "mid",
    question:
      "Why might you decline to name the exact OASIS item numbers that feed PDGM's functional impairment score in an interview, even if you generally know the concept well?",
    answer:
      "Item numbers and exactly which items feed the functional score are precisely the kind of detail that can shift between OASIS versions — the item set has changed before, including recent changes moving or retiring specific items — so stating a specific item number confidently in an interview risks citing something that's since been renumbered, retired, or changed in scope. The more defensible answer is describing the concept accurately — that specific functional items feed into a functional impairment level used in PDGM grouping — while being upfront that the exact current item numbers should be checked against the current OASIS manual rather than recited from memory, since getting a specific number wrong is a worse answer than correctly describing the concept and flagging that the specifics need a current-source check.",
    lookFor: [
      "explains item numbers/scope can change between OASIS versions, making memorized specifics risky",
      "gives the general concept confidently while being honest about not reciting unverified specifics",
      "treats this as a better interview answer than guessing at a specific item number",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-ofr-004",
    role: "home-health-coder",
    topic: "oasis-functional-review",
    level: "senior",
    question:
      "How would you build a lightweight, ongoing check for diagnosis-versus-functional-item consistency without turning it into a full manual re-review of every chart?",
    answer:
      "Rather than a full manual cross-check on every single chart, I'd build a targeted flag for the specific pattern that matters — charts where the documented diagnosis severity and the functional assessment's described dependence level are at opposite ends of the spectrum, since that's the pattern worth a human looking at, not minor or plausible variation between the two. I'd route flagged charts to whoever can resolve the question, the clinician or supervisor responsible for the OASIS assessment, rather than having the coder try to adjudicate it alone, and I'd track how often flagged cases turn out to reflect a real missing diagnosis versus a benign explanation, using that ratio to tune how sensitive the flag should be over time rather than locking in a guess about the right threshold from the start.",
    lookFor: [
      "targets a specific, meaningful mismatch pattern rather than full manual review of every chart",
      "routes flagged cases to whoever can resolve them, not the coder alone",
      "proposes tracking the flag's hit rate over time to tune its sensitivity, not guessing the threshold upfront",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },

  // ───────────────────────── audit-rcd (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "home-health-coder-rcd-001",
    role: "home-health-coder",
    topic: "audit-rcd",
    level: "fresher",
    question:
      "What is the Review Choice Demonstration (RCD), and which states does it currently apply to?",
    answer:
      "The Review Choice Demonstration is a CMS program for home health claims review that gives agencies in participating states a choice of review options — typically pre-claim review of most claims before payment, or post-payment review after claims have already been paid, among other options CMS has offered over the program's history — rather than a single fixed review approach applied uniformly. As of now, RCD has run in Illinois, Ohio, Texas, North Carolina, Florida, and Oklahoma, and CMS has announced it's expanding to California, with the demonstration applying to billing periods beginning on or after 18 January 2027 for agencies in that state's affected Medicare jurisdiction.",
    lookFor: [
      "correctly describes RCD as offering agencies a choice between review options rather than one fixed approach",
      "correctly names the current participating states",
      "correctly notes the California expansion and its effective date for billing periods",
    ],
    lesson: { academy: "healthcare", technology: "bchhc-prep", section: "fundamentals" },
  },
  {
    id: "home-health-coder-rcd-002",
    role: "home-health-coder",
    topic: "audit-rcd",
    level: "mid",
    question:
      "What's the difference between an ADR and a TPE review, and why does a coder's job look slightly different under each?",
    answer:
      "An ADR, Additional Documentation Request, is a request for supporting documentation on a specific claim, often triggered as part of routine, broader claims review processes including RCD's pre-claim or post-payment review options. TPE, Targeted Probe and Educate, is a more structured, limited-scope review process that targets a specific provider showing a pattern of concern, reviews a small sample of their claims, and pairs that review with direct education on what's going wrong, intended to resolve the pattern through correction rather than purely punitive denial. For a coder, an ADR response is about assembling and presenting documentation supporting one specific claim's coding as accurately as possible, while a TPE engagement is more about understanding and correcting whatever systemic coding pattern triggered the targeted review in the first place, since the goal there is demonstrating genuine improvement, not just defending one claim.",
    lookFor: [
      "correctly distinguishes ADR (per-claim documentation request) from TPE (pattern-focused, educational review)",
      "explains TPE's explicit educational intent, not purely punitive",
      "connects the distinction to a real difference in what the coder is doing in each case",
    ],
    lesson: { academy: "healthcare", technology: "bchhc-prep", section: "intermediate" },
  },
  {
    id: "home-health-coder-rcd-003",
    role: "home-health-coder",
    topic: "audit-rcd",
    level: "mid",
    question:
      "An agency in a non-RCD state asks whether they should still prepare their documentation as if RCD review could happen to them. How would you answer that?",
    answer:
      "Yes, and the reasoning isn't about predicting whether RCD explicitly will expand to that state next — it's that the documentation standard RCD review checks against is just good, defensible coding and clinical documentation practice generally, the same standard that protects an agency in a routine ADR, a TPE review, or any other audit mechanism regardless of its name. Waiting to tighten documentation practices only once a specific named program like RCD lands in a given state treats documentation quality as a compliance box to check for one particular program, when it should be the baseline standard the agency holds itself to regardless of which specific review mechanism happens to be active in that state at any given time — RCD expanding or not expanding to a given state doesn't change what good documentation looks like.",
    lookFor: [
      "answers yes, but reframes the reasoning away from predicting RCD's specific expansion",
      "connects the standard to general good documentation practice protecting against any audit mechanism",
      "rejects treating documentation quality as something to raise only once a named program explicitly arrives",
    ],
    lesson: { academy: "healthcare", technology: "bchhc-prep", section: "intermediate" },
  },
  {
    id: "home-health-coder-rcd-004",
    role: "home-health-coder",
    topic: "audit-rcd",
    level: "senior",
    question:
      "An agency's RCD pre-claim review affirmation rate has been slipping. How would you lead a root-cause investigation that distinguishes a coding problem from a documentation problem from a clinical-practice problem?",
    answer:
      "I'd start by pulling the real denial or non-affirmation reasons cited across the recent slipping cases, since those reasons, read carefully, usually already point toward one of the three categories rather than leaving it a mystery — a reason citing insufficient support for medical necessity points toward documentation or clinical practice, while a reason explicitly citing a coding or sequencing issue points toward coding. From there, I'd pull the underlying charts for the cases in each category and check whether the problem is that the right information was never documented in the first place, that the information existed but the coding didn't accurately reflect it, or that the clinical decisions themselves don't support ongoing eligibility — three different root causes needing three different fixes, so lumping them into one generic 'tighten everything up' response would likely improve some of them while leaving the real driver of the slipping rate untouched.",
    lookFor: [
      "starts from the real cited denial/non-affirmation reasons rather than guessing at the cause",
      "separates the investigation into the three distinct categories (documentation, coding, clinical practice)",
      "rejects a generic 'tighten everything' response in favor of fixing the real identified driver",
    ],
    lesson: { academy: "healthcare", technology: "bchhc-prep", section: "advanced" },
  },

  // ───────────────────────── workflow-timing (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "home-health-coder-wft-001",
    role: "home-health-coder",
    topic: "workflow-timing",
    level: "fresher",
    question:
      "What's the practical difference between coding a Start of Care, a Resumption of Care, and a Transfer assessment?",
    answer:
      "Start of Care happens at the very beginning of a new home health episode, establishing the initial diagnosis picture from the referral and first assessment. Resumption of Care happens when a patient who was temporarily away from home health services — most often following an inpatient stay — comes back onto service, and the coder needs to re-evaluate the diagnosis picture against what's current now, since a hospitalization in between often changes the clinical picture significantly from what it was before the gap. Transfer happens when a patient moves to a different home health agency mid-episode, and the receiving agency's coding needs to be built on a fresh read of the current documentation handed over, not just an assumption that whatever the prior agency coded is still accurate without verification.",
    lookFor: [
      "correctly distinguishes Start of Care, Resumption of Care, and Transfer",
      "explains Resumption of Care explicitly requires re-evaluating the diagnosis picture after a gap",
      "explains Transfer requires the receiving agency to verify, not just inherit, prior coding",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-wft-002",
    role: "home-health-coder",
    topic: "workflow-timing",
    level: "mid",
    question:
      "A patient is discharged from home health, then readmitted two weeks later for what looks like a related but distinct clinical issue. Does the new episode's coding just carry forward from the discharge coding?",
    type: "scenario",
    answer:
      "No — a new admission after a discharge is a fresh episode requiring its own Start of Care assessment and coding built from current documentation, not an automatic continuation of whatever was coded at the prior discharge, even when the new issue looks related to the earlier one. The two weeks between discharge and readmission is exactly the kind of gap where a patient's clinical status can have changed, and treating the new admission's coding as a simple carry-forward risks missing exactly that kind of change, or coding a diagnosis as still active when it resolved during the gap. Any genuine continuity between the two episodes — the same underlying condition flaring again, for instance — should show up because the current documentation supports it, not because the coder assumed continuity was the safer default.",
    lookFor: [
      "correctly rejects a carry-forward approach — readmission requires fresh Start of Care coding",
      "explains the gap between discharge and readmission is exactly where status can change",
      "insists any continuity between episodes be supported by current documentation, not assumed",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-wft-003",
    role: "home-health-coder",
    topic: "workflow-timing",
    level: "mid",
    question:
      "Why is 'vendor-neutral' familiarity with EMR and encoder software considered valuable for a home health coder, rather than deep expertise in just one specific product?",
    answer:
      "Agencies use a range of different EMR and encoder software products, and the underlying coding logic, guidelines, and clinical reasoning a coder applies are the same regardless of which specific product's interface happens to be in front of them — a coder whose skill is tied too tightly to one specific tool's particular workflow and shortcuts can struggle to transfer that skill cleanly to a different system, even though the real coding judgment involved hasn't changed at all. Vendor-neutral familiarity means understanding the general categories of functionality most of these systems share — how diagnosis lists get built, how coding suggestions or edits surface, how documentation gets cross-referenced — well enough to pick up a new specific product's particular interface relatively quickly, rather than having to relearn coding itself every time the agency switches software.",
    lookFor: [
      "explains the underlying coding logic is the same regardless of which specific product is used",
      "names the real risk of over-specializing in one tool's particular interface/shortcuts",
      "describes vendor-neutral familiarity as understanding shared functionality categories, not avoiding tools entirely",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-wft-004",
    role: "home-health-coder",
    topic: "workflow-timing",
    level: "senior",
    question:
      "How would you structure a coding team's workload across Start of Care, Resumption of Care, Recertification, and Discharge assessments to balance both timeliness and accuracy, given that these have different urgency profiles?",
    answer:
      "Start of Care and Resumption of Care coding tend to carry the sharpest timeliness pressure, since they're directly on the critical path for NOA submission and resuming active billing, which argues for routing them to whoever can turn them around fastest without sacrificing accuracy, while Recertification coding, though still time-bound, generally has a bit more flexibility within its period and can absorb slightly more queue depth without the same acute downstream consequence. Discharge coding's urgency is different again — it's less about an immediate billing deadline and more about getting the final clinical picture right for the episode's complete record, so it can reasonably be scheduled with somewhat more flexibility than Start of Care without that meaning it's treated as lower priority or rushed when its turn comes. I'd build the team's queue prioritization around these different urgency profiles explicitly, rather than treating every assessment type as the same undifferentiated queue competing purely on a first-in-first-out basis.",
    lookFor: [
      "correctly identifies Start of Care/Resumption of Care as carrying the sharpest timeliness pressure",
      "distinguishes Recertification's different (but still real) time sensitivity from Discharge's different urgency profile",
      "proposes explicit prioritization by assessment type rather than one undifferentiated FIFO queue",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },

  // ───────────────────────── certifications (2: 1 fresher, 1 mid, 0 senior) ─────────────────────────
  {
    id: "home-health-coder-cert-001",
    role: "home-health-coder",
    topic: "certifications",
    level: "fresher",
    question:
      "What's the difference between the BCHH-C, COS-C, and HCS-D credentials, and who offers each?",
    answer:
      "BCHH-C (Board Certified Home Health - Coding) is a home health coding-specific certification offered by WellSky, built around coding competency, regulatory knowledge, health information documentation, and OASIS. HCS-D (Home Care Coding Specialist - Diagnosis) is a separate home health coding credential issued by the Board of Medical Specialty Coding & Compliance (BMSC) — so there are two different organizations, each with their own coding-specific credential, not one standard industry credential. COS-C (Certificate for OASIS Specialist - Clinical) is a third, different credential issued by the OASIS Certificate & Competency Board (OCCB), focused on OASIS assessment competency rather than coding at all, and it's generally aimed at the clinician doing the OASIS assessment rather than the coder. None of the three are interchangeable with each other — BCHH-C and HCS-D both certify coding competency but from two different issuing bodies, and COS-C certifies a different skill entirely.",
    lookFor: [
      "correctly names BCHH-C as WellSky's and HCS-D as BMSC's home health coding credential — two different issuers",
      "correctly names COS-C as OCCB's OASIS-assessment-focused credential, not a coding credential",
      "explains none of the three are simply interchangeable with each other",
    ],
    lesson: { academy: "healthcare", technology: "bchhc-prep", section: "overview" },
  },
  {
    id: "home-health-coder-cert-002",
    role: "home-health-coder",
    topic: "certifications",
    level: "mid",
    question:
      "Why might an agency value a coder holding BCHH-C explicitly, over a general medical coding credential that isn't home-health-specific?",
    answer:
      "A general medical coding credential demonstrates solid ICD-10-CM fundamentals, but home health has its own specific layer on top of that — PDGM's clinical grouping dependency on primary diagnosis selection, the specific aftercare-versus-injury distinctions that come up constantly in this setting, OASIS-related documentation considerations, and the home-health-specific guideline nuances this whole conversation has covered — that a general credential doesn't test directly. A coder holding BCHH-C has demonstrated competency in exactly this home-health-specific layer, not just general ICD-10-CM knowledge, which matters to an agency because the general fundamentals get a coder most of the way there, but the home-health-specific judgment calls are where a lot of the real, costly errors happen.",
    lookFor: [
      "explains a general credential covers ICD-10-CM fundamentals but not home-health-specific layers",
      "names concrete home-health-specific skills BCHH-C demonstrates (PDGM dependency, aftercare distinctions, OASIS considerations)",
      "connects this to where real, costly errors in home health tend to occur",
    ],
    lesson: { academy: "healthcare", technology: "bchhc-prep", section: "overview" },
  },
];
