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
      "Excludes1 means the two conditions can never be coded together. They are mutually exclusive. Either one is built into the other, or they are the same condition named two ways. Excludes2 means the excluded condition is not part of this one. The patient can have both at the same time. Code both if the record supports it. Mixing these up causes real errors. Treat Excludes1 like Excludes2, and you submit a code pair that is not allowed. That can be denied, or pass review and misstate the patient's real condition. Treat Excludes2 like Excludes1, and you drop a real, documented condition. That understates how sick the patient really is.",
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
      "'With' or 'in' right after a main term in the Index means 'associated with' or 'due to.' Assume the two conditions are linked. Do this unless the chart says otherwise, or another guideline says otherwise. This matters most for diabetes and its complications [E08-E13], and for hypertension with heart or kidney disease [I11-I13]. If the chart lists diabetes and a complication like CKD, link them with a combination code. Do this by default, even if the doctor never writes 'due to.' Only the physician can break this link. They must document the conditions as unrelated. A coder cannot skip the combination code just because the link looks unlikely.",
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
      "A 7th character is an extra position some codes need. It usually marks the episode of care for an injury: A for initial encounter, D for subsequent encounter, S for sequela. If the code is shorter than 7 characters, filler X's hold the empty spots. This keeps the 7th character in the right position. Leave the 7th character off, and the code is not valid at full detail. This is not a small slip. An incomplete code is not a billable code. The claim can be rejected outright.",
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
      "'Code first' sits under a manifestation code. It says: put the underlying cause before this code. The manifestation code can never be primary when its cause is known and documented. 'Use additional code' sits under an etiology code. It says: add a code for the manifestation or complication if the chart documents it. It does not fix the manifestation's position the way 'code first' does. Get this backwards, and the sequence misstates what is really driving this episode of care. For home health, this matters a lot. The primary diagnosis drives PDGM's clinical group.",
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
      "It depends on that category's own structure. Some 3-character categories are billable with no further detail needed. Most need a more specific subcategory first. A coder cannot assume a 3-character category is billable just because the chart has no more detail. The code set itself decides this, not the gap in documentation. If more detail is really required and the chart does not have it, send a query to the physician. Ask for the missing detail. Do not guess at a subcategory. Do not default to 'unspecified' just because it is easier.",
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
      "A category-level 'includes' note defines what that whole category covers. It applies to every code under it. An inclusion term under one specific code is narrower. It lists the real-world terms and synonyms that map to that one exact code. Think of it as a bridge between how doctors write and what the code means. Mix the two up, and two things go wrong. A coder may read the whole category too narrowly, based on wording meant for just one code. Or a coder may wrongly stretch one code's term to cover the whole category.",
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
      "'Code also' says two conditions may both need coding, and a sequence may be likely. But it does not force one fixed order, the way 'code first' does. The real order often depends on the specific case, not a fixed rule in the note. Teach a new coder to treat every note as 'fixed order,' and you create a quiet error. The wrong sequence still looks plausible on the surface. On a sequencing audit, this shows up as a pattern: the same category, misordered the same way, every time. That is good news, in a way. A pattern is easy to retrain. I would use that exact pattern as the lesson, not a generic rule explanation.",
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
      "A convention sits right inside the Tabular List or Index. It lives next to the codes it governs. It applies narrowly: just that code, category, or chapter. An Official Guideline is different. It is a separate, broader policy, published on its own. It applies across a whole setting, not tied to any one code's entry. The uncertain-diagnosis rule for outpatient and home health is a guideline, not a note next to a code. It can override what the Index alone looks like it allows. Treat the two as the same thing, and coders search in the wrong place. They hunt through code notes for something that is really a setting-wide policy. They also miss that a guideline can overrule a convention.",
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
      "The primary diagnosis is the one condition driving the services home health gives this period. It is not always the most severe condition on the chart. Example: a patient may have a far more dangerous condition in their history that home health is not treating at all. A smaller but actively managed problem, like a surgical wound needing skilled nursing, can be the real primary diagnosis. Under PDGM, this matters for money and compliance both. The primary diagnosis sets the clinical group for the whole 30-day period. Pick the most severe condition instead of the one driving care, and you misstate what the episode is really for.",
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
      "PDGM maps the primary diagnosis to one of its clinical groups. Some codes just do not map to any group at all. They may be too vague, too administrative, or a manifestation code with no cause attached. An unspecified symptom with no workup cannot drive a clinical group on its own. Neither can a manifestation code that needs its cause sequenced first, even if that symptom is the real focus of care. Hit this problem, and do not force the wrong code into the primary spot. Look at what the chart really documents. Find the specific, codeable diagnosis sitting underneath the symptom, the one PDGM's grouper can accept.",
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
      "The primary diagnosis is Z47.1, aftercare following joint replacement surgery. Guideline I.C.21.c.7 covers this: use it when a condition's first treatment is done and the patient needs ongoing care while healing. It is not a surgical-wound injury code. It is not the original joint condition either. Why not an injury code? There is no acute injury here, so no 7th-character episode-of-care code applies. Why not the original joint condition? The surgery already fixed it, so it is no longer active. Z47.1 has its own 'use additional code' note. It asks for the specific joint. So Z96.651, presence of a right artificial knee joint, goes with it. This is not optional; the category requires it. The wound care and gait training are recovery from surgery. That is exactly what Z47.1 is built to capture, as secondary codes supporting the real skilled care given.",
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
      "Both conditions are active and both drive real skilled services. So the primary diagnosis goes to whichever one is the stronger driver of this episode's plan of care. Check which condition the physician's orders and most visits are built around. Do not just pick whichever code 'sounds' worse. The diabetic foot ulcer gets the diabetes-with-foot-ulcer combination code. Diabetes and its ulcer are linked by the 'with' rule. Add a separate code for the exact ulcer site and severity too. The hip fracture gets its own aftercare code, with the 7th character for the healing stage. Both conditions get coded either way. Whichever one drives more of this period's care goes first; the other is secondary. This specific call often needs the full plan of care, not just the diagnosis list. It is a judgment call for whoever reviews that full picture.",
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
      "At Start of Care, the primary diagnosis comes from the referral and the first assessment. It is a fresh clinical picture, set for the first time in this episode. At Recertification, the patient moves into a new 30-day period under an ongoing episode. The coder must re-check the primary diagnosis against what is active right now. Do not just carry the old Start of Care diagnosis forward. A patient's picture changes over an episode. A wound heals. A condition resolves. A new problem shows up. Recertification coding must reflect that current reality. Bill the same primary diagnosis every single period, no matter what, and reviewers will flag that pattern.",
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
      "The referral starts the episode, but it is not the final word on the primary diagnosis. The coder's job is to read the whole record. If the OASIS assessment and plan of care give a clearer, more specific picture than the referral's short reason, use that fuller picture. A referral that just says 'weakness' or 'general decline' is often just the trigger for the referral itself. The real diagnosis work happens once the clinician sees the patient. Better detail may sit elsewhere in the same record. Coding straight from vague referral wording in that case picks the weaker source for no good reason.",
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
      "The CVA itself is over. What is being treated now is its residual effects. The codes for those effects (hemiplegia, hemiparesis, aphasia, each marked 'following cerebral infarction') already carry the history link on their own. Do not add a separate personal-history-of-CVA code here. That code means a prior stroke with no residual deficits left. This patient clearly has residual deficits, so that code would misstate the case. The primary diagnosis should be the residual deficit with the heaviest service volume: hemiplegia/hemiparesis, given PT and OT's work. Code aphasia as an additional diagnosis for speech therapy. One gap: the chart names the side (left) but not hand dominance. Guideline I.C.9.d.1 covers this exact gap with a default, not a query. Left defaults to non-dominant. Right defaults to dominant. Ambidextrous defaults to dominant. So here, left and no dominance stated means I69.354 is correct. Do not withhold the code. Do not use 'unspecified side' either — the side is already known, so that would be a step backward. No query is needed; the Guidelines already answer this.",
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
      "First, pull a real sample of that coder's recent charts. Check if the clinical picture across those referrals is really similar. Some coders get caseloads skewed toward one referral source. That alone can cluster results, with nothing to do with coding quality. If the sample shows real clinical variety, but the primary diagnosis still lands in the same group every time, that is a real pattern problem. It could mean the coder defaults to one familiar code instead of reading each chart fresh. That is a retraining issue. In the worst case, it could mean someone was nudged toward codes that pay a certain way. Either way, separate 'this caseload looks the same' from 'this coder defaults' before you conclude anything. Use a sample big enough that a few similar cases in a row is not mistaken for a real pattern.",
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
      "I would build training around one repeatable question, not a rule to memorize. Ask: 'what is this skilled-care period organized around, based on orders and visit frequency?' Look at the plan of care, not the full problem list. That question works for one active condition or for six. It keeps the coder focused on what drives today's care, not an abstract severity ranking. For close calls, build a real escalation path. Loop in a second coder or the clinical team. Do not leave the first coder guessing alone. A fast path to a second opinion beats both freezing up and a bad guess. I would also review real multi-problem cases together as a team, on a regular rotation. This is a judgment skill. It grows by seeing how peers reason through real charts, not by reading one policy document and hoping it generalizes.",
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
      "First, I pull the full record as it existed when the coding decision was made. That means the referral, the OASIS assessment, the plan of care, and the real visit notes. I do not argue from memory or today's hindsight. Sequencing has to be judged against what was known back then, not what only became clear later. If the documentation supports the auditor's reading just as well as mine, I say so plainly. I do not defend a call just because it was mine. A reasonable judgment call on unclear documentation is not the same as a clear misread. Confusing the two helps no one, mine or theirs. If I still believe my original sequencing was right, I walk through the exact documentation that supports it, line by line. Repeating my conclusion convinces no one. A specific citation either holds up, or it shows exactly where we really disagree.",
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
      "No. Section II.H lets you code a 'probable' or 'suspected' condition as if confirmed, but only for inpatients at short-term, acute, long-term care, or psychiatric hospitals. Home health is not on that list. So that allowance does not apply here. Home health follows the stricter rule instead. Do not code a diagnosis as confirmed if it is called probable, suspected, likely, questionable, or still being ruled out. Instead, code the documented signs and symptoms that started the workup. Here, that means the specific urinary symptoms in the chart, not 'UTI.' Keep coding that way until a confirmed diagnosis is really documented. One note: Section IV.H, the outpatient uncertain-diagnosis rule, does not name home health either. Check a current CMS home health resource for the exact source, rather than assuming this alone settles it.",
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
      "Yes. The rule looks at how the diagnosis is worded right now, not how long the patient has been on service. 'Likely' is exactly the kind of word this rule targets. Repeating it across several episodes does not turn it into a confirmed diagnosis. If anything, 'likely' for several episodes with no nephrology visit yet is worth flagging to the clinical team. A workup that keeps getting delayed is a real gap in the plan of care, not just a coding detail. Keep coding the documented signs or lab findings instead, such as a reduced kidney-function value if one is in the chart. Do not code CKD itself. Also raise the pending referral so the care team can close it out.",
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
      "Honestly, a coder usually cannot tell this from the chart alone. That is exactly why it is not the coder's job to guess the physician's real confidence level. The rule applies to the words really written, not a guessed mental state behind them. Say the wording looks like loose habit, not real doubt. Maybe other parts of the chart, like active treatment orders or a confirmed lab value, suggest the physician already sees it as settled. That is a documentation-quality issue. Raise it through a query. Do not just decide on your own and code it as confirmed. The query itself fixes the ambiguity: ask the physician to either confirm the diagnosis clearly, or state it stays uncertain. Do not guess which one is true.",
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
      "The concern is real, but the loss is not where they think. The rule does not erase the clinical picture. It just says an uncertain condition cannot carry the weight of a confirmed diagnosis on the claim. The documented signs, symptoms, and workup still tell a full, true story: a workup is in progress. That is exactly what is true right now. The real risk of losing information is different. It happens if a lab result comes back later and nobody updates the record for the next recertification. So the real fix is a reliable way for the care team to flag a confirmed result back to coding, fast. The fix is not breaking the rule now to code something that might turn out wrong.",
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
      "Use a symptom code when the symptom itself is what is documented and treated, and no specific cause is in the record yet. This is not about the coder not digging hard enough. The physician really has not found a cause yet. Or the symptom lingers on its own after the related diagnosis has already resolved. It is wrong to default to a symptom code just because finding the real diagnosis takes more work. It is also wrong to keep using it episode after episode once a workup elsewhere names a cause. Always ask: what does the chart support right now? Not: which code is easiest to grab?",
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
      "The chart says the cause of this shortness of breath is not yet known. So R06.02, the symptom itself, is the honest diagnosis. Coding it on its own respects the doctor's real uncertainty, instead of quietly blaming the known COPD. But there is a catch. R06.02 is a Chapter 18 symptom code. Symptom codes often are not accepted as a PDGM primary diagnosis at all. They do not map to a PDGM clinical group. Submit R06.02 as M1021, and the claim risks simply being returned. The fix is not to quietly decide COPD is today's cause either, overriding the doctor's own uncertainty. Query the physician for a more specific diagnosis first, if one is likely. If that is not possible yet, fall back to COPD (J44.9) as primary. COPD is real and active, even if it is not confirmed as today's exact cause. Keep R06.02 as a secondary code; do not drop it. Either path, a good query or this fallback, beats sending a diagnosis PDGM will likely reject.",
    lookFor: [
      "recognizes R06.02, a Chapter 18 symptom code, is often not an acceptable PDGM primary diagnosis",
      "doesn't just submit R06.02 as the primary diagnosis without addressing that risk",
      "handles it with a physician query for a more specific diagnosis, or falls back to another real, groupable, documented condition. Does not override the physician's uncertainty",
    ],
    redFlags: [
      "submits R06.02 as M1021 without considering whether it's an acceptable PDGM primary diagnosis",
      "silently codes COPD as the confirmed cause just to get a groupable primary. This contradicts what the physician documented",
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
      "Unspecified codes are a normal part of the code set. But using one when the chart already supports a specific code is a real error, not a safe default. It understates how sick the patient is. It can also change PDGM's clinical and functional grouping. On review, it signals the coder either skipped documentation or grabbed the easy code. Reviewers watch for this pattern closely. It is one of the most common, fixable coding errors. A coder who does this once usually does it across their whole caseload. The fix is a habit: check for specificity on every single chart. Never treat unspecified as the easy, no-thought choice.",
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
      "Full manual re-review of every chart doesn't scale. So I'd start with a targeted sample instead. Pull charts where unspecified codes are used much more than the team average. Also pull specific high-risk categories, like wound codes missing laterality or staging. For each sampled chart, the check is simple, even if a human still has to do it. Does other documentation in that chart support a more specific code than what was billed? Track that sample's hit rate over time. That is the real signal. A rising or persistently high hit rate triggers a wider, more expensive review. Don't try to build one pass that claims to catch everything at once. That usually catches very little, well.",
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
      "Aftercare Z codes (Z47-Z49) are built for recovery from a disease, or from a planned procedure. See Guideline I.C.21.c.7. They are not for an injury that is still healing. Injuries have their own tool for this: the 7th character for episode of care. D marks a subsequent encounter, during the healing phase of that same injury. Using an aftercare Z code for a still-healing fracture or wound from trauma is the wrong tool. The code set already has a built-in answer for it. It would also lose detail the injury code carries, like the exact bone, site, or side. The 7th-character approach keeps that detail all through treatment.",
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
      "A marks the initial encounter. This covers active treatment, while the patient gets that first round of care. That is usually a hospital or ER stay, not home health. D marks a subsequent encounter. This is routine healing and recovery care, after that active treatment phase ends. Home health usually enters a patient's care during this exact phase. S marks a sequela. This is for a late complication that results from the injury, well after it has healed. A contracture that develops after a fracture has fully united is one example. In home health, D is by far the most common of the three. The agency almost always picks up care after the acute, initial phase already happened elsewhere.",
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
      "This is aftercare after surgery, not an injury. So it belongs in the Z48 aftercare range, not an injury code with a 7th character. This is an uncomplicated, planned procedure with routine dressing changes. That fits Z48.01 exactly, since it names the surgical wound dressing change. Z48.00 is wrong here; that code is for a nonsurgical wound. The original benign lesion is resolved by the excision. It generally would not be coded as active anymore, unless pathology findings or a history code are specifically relevant. The key fact driving this whole choice: it was a planned surgical procedure, with no complication documented, not trauma. That rules the injury-code pathway out entirely.",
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
      "Dehiscence is a real surgical complication, not routine healing. So the code shifts away from a plain aftercare Z code to T81.31XA. Per Guideline I.C.19.a, the 7th character is about treatment phase, not whether the problem is new. A means the patient is getting active treatment for that condition. D means active treatment is done, and the patient is in the healing phase. This dehiscence is getting active treatment starting now, so A applies here. The same logic lets a code stay at A across more than one visit, as long as active treatment is still ongoing. It moves to D once that treatment ends, no matter which provider is seeing the patient. The original surgery can still be noted as relevant history. But the dehiscence itself, as an active complication needing skilled wound care, should drive the primary diagnosis for this period. How 'active treatment' applies in home health, versus a hospital, is the kind of detail current AHA Coding Clinic advice covers, and it can shift. Check the agency's current coding guidance, not just this general rule.",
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
      "I'd keep the ask small and specific, not a general education request that's easy to ignore. One fact resolves almost every ambiguous case: is this a planned procedure being recovered from, or an injury or complication still being actively treated? Ask for that in one plain sentence on the order. Also ask that any surgical complication, like a reopened incision or a new infection, be called out directly as a complication. Don't leave it to be inferred from a visit note. That one phrase is what correctly triggers the 7th-character reset, instead of a routine aftercare code. Framing it as 'this one sentence saves a query every time' lands better with a busy office. They don't need the full coding explanation to solve the real problem.",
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
      "The root cause is usually not a coder not knowing what A and D mean. It is usually a stale template, or a diagnosis list carried forward from Start of Care. Nobody is actively re-checking it at each recertification. So the 7th character from the original referral just keeps getting copied forward. The individual-chart fix is simple: correct each one back to D, for the periods where that is accurate. The process fix is what stops this from recurring. Build a recertification-time check that flags any injury code still showing A, past the point where active initial treatment would realistically still be happening. That way the system catches the stale carry-forward itself. It does not rely on every coder remembering to re-check it by hand, every single period.",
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
      "ICD-10-CM presumes hypertension and chronic kidney disease are related by default. See Guideline I.C.9.a.2. The guidelines tell the coder to assume hypertensive chronic kidney disease. Use the right combination code from category I12 whenever both conditions are documented in the same patient. The physician does not need to spell out the words 'due to.' This is the opposite of how most other condition pairs work. Usually a relationship must be stated to code conditions together. Here it works differently because hypertension's effect on the kidneys is a well-established, expected link. It does not need case-by-case confirmation. The I12 code still needs the CKD stage (N18) coded separately alongside it. I12 itself does not carry staging detail.",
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
      "For hypertension and CKD, the relationship is presumed automatically. That's code I12. For hypertension and heart disease, code I11, the guidelines also presume a relationship. This applies when certain heart conditions are listed as due to hypertension. It also applies when both are documented together with no other stated cause. See Guideline I.C.9.a.1. The combination code applies whether or not the physician explicitly links them. This is similar to the CKD rule, but it covers a specific set of heart conditions, not heart disease in general. It gets more complex when a patient has all three: hypertension, heart disease, and CKD. There is a separate combination code family, I13, built just for that three-way case. See Guideline I.C.9.a.3. Do not stack the two-way codes on top of each other instead.",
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
      "This is the three-way combination. See Guideline I.C.9.a.3. So the right code is I13.0. Do not code hypertension, heart disease, and CKD as three separate, unrelated conditions. All three are documented together, so the presumption applies. The heart failure type and acuity still need their own extra code. Here that's I50.9, since the chart does not state systolic, diastolic, acute, or chronic. The combination code itself does not carry that level of detail. The CKD stage also needs its own code: N18.31, for stage 3a. 'Stable on medication management' does not change any of this. A well-controlled chronic condition is still an active diagnosis. The skilled service is actively managing it, so it is not a resolved condition that drops off the list.",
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
      "No. The presumption that hypertension and CKD are related is a default, not an absolute rule. The moment the physician documents a different, specific cause for the CKD, the presumption is overridden. In that case, code hypertension and the CKD as separate, unrelated conditions. Link the CKD to whatever cause the physician really documented. Don't default to the hypertension-CKD combination code against what the record clearly says. This is a good example of why presumed-relationship rules can't be applied mechanically. Always read the real documentation closely first. The presumption exists to fill a gap when no other cause is stated. It does not exist to override a cause the physician did state.",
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
      "Presumed-relationship rules exist for condition pairs where the physiology is well-established and almost universal in practice. Hypertension's long-term effect on the kidneys is close to a given, not a case-by-case judgment call. So requiring every physician to write 'due to' for a relationship that's medically assumed anyway would mostly just cause inconsistent charting. Two identical patients could get different codes, based only on one physician's writing habits versus another's. The tradeoff: presumed rules only work safely for relationships this well-established. Applying the same logic to a less accepted relationship risks miscoding patients where the assumption does not really hold. That is exactly why these presumptions are narrowly scoped to specific, named condition pairs. A coder should never extend this logic to other combinations on their own.",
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
      "First I'd check whether this is a knowledge gap or a workflow gap. A coder can understand the combination code fine, and still drop the staging code, if their workflow has no built-in prompt to check for it. That needs a different fix than re-teaching the rule. If it is a real knowledge gap, I'd explain directly why the combination code carries no staging detail on its own. If it is a workflow gap, the fix is structural. Add a checklist step or system prompt: 'combination code used, staging code added?' Put it right at the point of entry. A rule the coder already understands, but keeps forgetting under caseload pressure, needs a process guardrail. It does not need another round of the same explanation that did not stick the first time.",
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
      "Diabetes and its documented complications (E08-E13) use the same 'with' convention as hypertension and CKD. See Guideline I.C.4.a. When the Alphabetic Index shows diabetes 'with' a complication like neuropathy, the coder assumes they are related. Use E11.40, type 2 diabetes with diabetic neuropathy, unspecified. Do not code diabetes and neuropathy as two separate, unrelated diagnoses that just happen to coexist. Coding them separately would understate the real clinical picture. It would fail to show the neuropathy is a complication of the diabetes, not some unrelated condition. The combination code is also usually what PDGM's clinical grouping logic expects to see, not two separate codes.",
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
      "If the chart truly does not specify a type anywhere, the default under the guidelines is type 2. Type 2 is by far the more common form, and the guidelines build that default in; it is not a guess. But before reaching for that default, check the whole chart first. Look at the medication list, how long the disease has been present, and any prior documentation. Type is often specified somewhere, even if not in the exact note being coded. Insulin use alone does not mean type 1. Many type 2 patients are insulin-dependent too. This default exists for genuine documentation gaps. It is not a shortcut to skip checking the rest of the record first.",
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
      "This needs E11.621, type 2 diabetes with foot ulcer, plus L97.412 for the ulcer site, side, and depth. That is right heel and midfoot. 'Fat layer exposed' matches the full-thickness skin loss down to subcutaneous fat, with no bone involvement. Side matters here and must be captured exactly. Right heel and left heel are not interchangeable information. A code that skips laterality when the chart clearly states it is a specificity gap. E11.621 goes first. It shows why this is a diabetic ulcer needing more attention than a routine wound. L97.412 is the companion code that completes the picture.",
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
      "This is the same override principle as hypertension and CKD. The 'with' presumption for diabetes and its complications is a default. It gets overridden the moment the chart states a different, specific cause for the complication. Here the neuropathy is explicitly tied to a separate, longstanding condition, not diabetes. So do not use the diabetes-with-neuropathy combination code. Code diabetes and the neuropathy as two separate, unrelated diagnoses instead. Link the neuropathy to its real documented cause. This is exactly the kind of case where applying the 'with' convention mechanically, without reading the full chart, produces a wrong code. That wrong code would misattribute a real complication to the wrong underlying condition.",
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
      "This pattern is good news, in a narrow sense. It means the team's grasp of the 'with' convention, the harder conceptual piece, is solid. The gap is in the second, more mechanical step: completing the combination with its required companion code. That is a much more targeted retraining problem than a conceptual gap. Instead of re-teaching diabetes coding from scratch, add a workflow-level reminder at the 'combination code entered' step. Prompt for the companion code right there. The team clearly knows the companion code is needed in principle. They just are not reliably completing it under normal caseload pressure. I'd also check whether this clusters around one complication type. A gap concentrated in ulcer staging, but not neuropathy type, would narrow the fix even further.",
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
      "Diabetes sits where several audit-risk factors overlap. No single one is the real story; the combination is. First, the 'with' convention creates real room to over-apply or under-apply a presumed relationship. Second, diabetes has an unusually large number of specific complication codes, not just one or two. That means more surface area for a missed or wrong companion code. Third, diabetes is extremely common in home health. So errors here show up across a large share of the whole caseload, not just a few charts. This doesn't mean diabetes coding is conceptually harder than, say, wound staging. It means one small, repeatable error pattern has an outsized effect on audit results, purely because of how often diabetes appears. That is exactly why it deserves extra attention relative to its real difficulty.",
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
      "A heart failure diagnosis needs its type: usually systolic, diastolic, or combined. It also needs its acuity: chronic, acute, or acute-on-chronic. These are captured as distinct, specific codes, not folded into one generic heart-failure code. Coding only an unspecified heart failure code, when the chart documents type and acuity, is a specificity gap like others in this code set. It understates what is known about the patient's condition. It can also affect how severe or active the condition looks on the record. That matters for clinical accuracy, and for how the condition factors into case-mix and comorbidity logic.",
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
      "It changes the real code. COPD with acute exacerbation is its own specific, distinct code. It is not the stable-COPD code with a severity note attached. This matters both clinically and for accuracy. An acute exacerbation is a different clinical state, needing more intensive management than stable, baseline COPD. The code set reflects that with a whole different code. It does not treat 'acute exacerbation' as free-text commentary on top of the baseline diagnosis. Coding stable COPD when the chart documents an acute exacerbation misrepresents the patient's real current state. It also misses the more specific code the documentation really supports.",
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
      "Stage 4 CKD gets its own specific stage code, N18.4. The chart ties the stage to a real eGFR-based finding, not a vague descriptor. So N18.4 is exactly right here, not a general unspecified CKD code. Being on dialysis alone does not support N18.6. Per Guideline I.C.14.a.1, N18.6 is assigned only when the provider has documented end-stage renal disease. It is not assigned just because dialysis is happening. A patient can be on dialysis for an acute condition without having ESRD. So 'on dialysis' and 'ESRD documented' are two separate facts. If the chart only says dialysis is underway, with no provider statement of ESRD, that's a documentation query, not an automatic N18.6. Once ESRD is documented, N18.6 is assigned instead of the numbered stage; the guideline says only N18.6 is coded when both are documented. Add Z99.2 too, to show dialysis dependence. That is a real companion code N18.6's own instructional note calls for, not optional detail.",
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
      "When documentation doesn't say which condition is driving a shared symptom, don't pick one by guessing. Look at which condition the real orders and service intensity are organized around. That's the same anchor used for any multi-problem sequencing question. Don't try to clinically diagnose the symptom's cause yourself from the coder's chair. If that still doesn't resolve it cleanly, send a documentation query. Ask the physician to clarify which condition is the primary driver of this period's plan of care. Don't default to whichever condition is listed first on the referral, or feels more familiar to code.",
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
      "In a one-time outpatient visit, the code mostly needs to justify that single visit's medical necessity. In home health, the same primary and secondary diagnoses feed a 30-day period's clinical grouping, functional context, and comorbidity adjustment all at once. They typically get re-evaluated and re-coded at every recertification, across what can be a much longer episode of care. So a specificity gap does not just affect one encounter's billing. It can ripple across multiple periods if nobody catches and fixes it. The stakes are also higher because these three conditions are so common in home health. A small, repeatable specificity gap compounds across a large share of the caseload. It is not just an isolated, one-off inaccuracy.",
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
      "I'd treat this as a real, immediate correction. Coding acuity from a patient's own report of feeling worse, with no clinical findings behind it, is coding from a guess. It is not coding from the record. That chart needs to be fixed, regardless of how the broader talk goes. But I'd also want to know why the junior coder made that leap. It points to a real gap worth addressing directly: the difference between a patient's own report and a clinician's documented, objective assessment of acuity. This distinction has to be learned early. It can look like reasonable clinical empathy in the moment. But once it is written down as a code, it is an unsupported, non-billable guess.",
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
      "A pressure ulcer code needs three things. Stage, how deep the tissue damage goes. The exact anatomical site. And laterality, where the site has a left and right side. Stage matters because it reflects real clinical severity, and drives how much skilled wound care is needed. Site matters because ulcers at different locations have different healing expectations and risk factors tied to positioning and mobility. Laterality matters because a left-sided and a right-sided ulcer are two different clinical problems. They are not interchangeable instances of the same wound, especially when both sides have one at the same time. Leaving any of these three unspecified, when the chart documents it, is a real specificity gap, not a harmless shortcut.",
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
      "A wound documented as healing is still open, at some stage of closure. Code it with the active-ulcer or wound code matching its current stage or depth, since skilled wound care is presumably still happening. A wound documented as healed is fully closed and resolved. It is generally not coded as an active wound diagnosis anymore. If it's still clinically relevant, reference it as history, not as an active problem driving today's plan of care. Mixing these up either way causes a real problem. One way keeps a resolved wound inflating the active diagnosis list. The other way drops a wound that is still open and being treated. Both misrepresent what the skilled care is really for.",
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
      "Per Guideline I.C.12.a.5, a healing pressure ulcer gets the stage code matching the documentation right now. It is not frozen at the deepest stage ever documented. If the current note still calls this stage 3, that's the code. Granulation tissue is a healing sign, not a stage. So it does not change the code by itself. But 'follow current documentation' has a real limit. Wound-care clinical standards do not reverse-stage a pressure ulcer. A healing wound stays described at its highest-ever stage, not restaged downward as it closes. Say a later note on this same wound states stage 2, after this stage 3 note. That pattern contradicts how pressure ulcers should be clinically staged. That is a query, not a face-value recode. Ask whether it is a real new finding or a documentation mistake. 'Present at start of care' is a home health note, not a POA indicator. POA is an inpatient hospital concept, see Appendix I, scoped to inpatient claims, and does not apply to home health. The coder also does not stage the wound themselves. Per Section I.B.14, a non-physician clinician can document the stage; the coder just assigns the code from that documented stage.",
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
      "Pressure ulcers and non-pressure chronic ulcers come from entirely different code categories. So etiology matters for picking the code, not just for clinical interest. A coder cannot default to pressure ulcer coding just because it's the more familiar category. When the cause isn't stated, look for other clues already in the chart. Check for documented risk factors like diabetes or venous insufficiency. Check the wound's described location and appearance. Check notes about positioning and mobility, which would point toward pressure as the cause. If the chart doesn't support either etiology, send a documentation query to the physician or wound care clinician. Guessing at etiology just to pick a code category is an unsupported inference. It should not make it onto a claim.",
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
      "Each distinct pressure ulcer gets its own code, for its own specific site and stage. A right hip stage 3 ulcer and a right heel stage 2 ulcer are two separate clinical problems. They can have different healing paths, risk factors, and needed care. Collapsing them into one code, or reporting only the more severe one, loses real information the care team and any later reviewer needs. There is no single combined code for 'multiple pressure ulcers of varying stages.' It does not substitute for coding each one on its own. The code set assumes each distinct wound is tracked site by site and stage by stage. This also matters for showing the real total wound care burden this patient needs.",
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
      "Before assuming either side is wrong, I'd check whether the two are even supposed to match in every case. OASIS wound items and ICD-10-CM pressure ulcer staging both describe tissue depth. But they aren't always captured by the same clinician at the same moment. So some mismatch can reflect a real, documented change in the wound between the OASIS assessment and when coding happened. That's not an error on either side. Once I rule out those genuine timing differences, I'd check if mismatches cluster around specific coders, specific OASIS clinicians, or specific wound types. A clustered pattern points to a fixable training or workflow gap. A scattered, low-frequency mismatch across many people is closer to normal noise. That kind may not need a corrective action at all.",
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
      "I'd skip a long prose reference entirely. Instead, build it around the real decision points a coder hits in sequence. First etiology: pressure, venous, diabetic, or surgical, since that sets the code category. Then site and laterality. Then stage or depth. Then healing status. Make it a short, visual decision path, not a document explaining every rule before the actionable part. The real test is not whether it's comprehensive. It's whether a coder mid-chart, under normal time pressure, would really stop and check it instead of guessing and moving on. It has to be faster to use than to skip. I'd watch a few real coders try a draft version on real charts, before calling it finished.",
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
      "A documented surgical site infection is a real complication, not routine postoperative aftercare. The same principle that applies to dehiscence applies here. This moves out of the plain aftercare Z code range and into T81.40XA. The 7th character A means active treatment is underway for this complication now. See Guideline I.C.19.a. It does not mean the problem is 'new.' T81.40XA's own instructional note says to use an additional code to identify the infection. In practice, use a code from category B95 (Streptococcus, Staphylococcus, Enterococcus), B96 (other bacterial agents), or B97 (viral agents), once a culture identifies the organism. If a specific infection site is documented, use a more specific code instead of T81.40XA's unspecified form. The infection is the active complication driving intensified wound care and any added interventions, like antibiotic management. So sequence it as the primary diagnosis for this period. The original reason for surgery stays as relevant history, not what's driving today's service intensity.",
    lookFor: [
      "correctly identifies the infection as a genuine complication, not routine aftercare",
      "uses T81.40XA with 7th character A framed as active treatment (I.C.19.a). Adds the organism code from B95/B96/B97 per T81.40XA's own note once culture results are documented",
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
      "The right primary code is aftercare after joint replacement surgery for the hip. Use the specific orthopedic aftercare Z code for joint replacement aftercare. Do not use the original joint condition, like osteoarthritis, that led to the surgery. Do not use an injury code either; there's no injury here, this is a planned procedure. The original joint diagnosis is resolved by the replacement itself. It generally drops off the active diagnosis list once the surgery has happened, since it's no longer driving today's care. What's driving the PT is recovery from the surgery. The aftercare code is built exactly to capture that.",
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
      "NOA stands for Notice of Admission. It's the formal notice a home health agency files to start a PDGM payment period. Timely NOA filing matters because the benefit period doesn't start for billing until the NOA is accepted. Late filing has real financial consequences for the agency, tied to how many days pass before it's filed. From a coding view, the diagnoses and plan of care set at Start of Care feed directly into what gets reported around the NOA. So delays or errors early in that chain can cascade into the NOA process. That's part of why accurate, timely Start of Care coding matters, beyond just documentation quality on its own.",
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
      "The uncomplicated picture is coded with Z43.3, encounter for attention to colostomy. Note this is a Z43 attention-to-artificial-opening code, not a Z48 aftercare-after-surgery code. The two categories are easy to mix up, but they are not the same. Z43.3 reflects routine ostomy site management and education, not a complication. The original bowel condition that led to the colostomy can still be relevant history. Code it as secondary if it stays clinically active. But Z43.3 is what's driving today's skilled visits. If the stoma site showed real irritation or breakdown, this shifts to K94.09, other complications of colostomy. Irritation serious enough to need clinical management is no longer routine aftercare. The same aftercare-versus-complication logic for surgical wounds applies here too.",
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
      "There is no 'aftercare following chemotherapy' Z code. That category doesn't exist, and the real rule works differently from an aftercare-vs-injury split. Per Guideline I.C.2.a, when the malignancy is chiefly responsible for the encounter, and treatment targets the primary site, the malignancy itself is the principal diagnosis. The exception, under I.C.2.e, is when chemotherapy, immunotherapy, or radiation administration is itself chiefly why this encounter happened. In that case Z51.11, antineoplastic chemotherapy, is first-listed, with the malignancy as secondary. Z08 and Z09 are a third, different thing. Follow-up exams after treatment is fully done, used only once there's no current treatment and no evidence of disease. That doesn't apply here, since this chemo course is still active. So the real question isn't 'aftercare or malignancy.' It's whether this encounter's own purpose is chemo administration, Z51.11 first, or direct malignancy management, malignancy first. Either way, nothing here is coded as aftercare, or as a Z08/Z09 follow-up.",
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
      "The NOA sets exactly when Medicare's home health benefit period starts, for billing and care coordination. That includes which other providers can bill overlapping services during that window. Letting agencies file it whenever they like would create real ambiguity about coverage for every other party involved in that patient's care. The coding team usually does not file the NOA itself. But accurate, prompt Start of Care documentation and coding is often a dependency the NOA process needs finished first. So a coding bottleneck at Start of Care can become an NOA timeliness problem. That's true even though coding and NOA filing look like separate workflows on an org chart.",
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
      "These two documents describe different points in time. This is not a real contradiction. A procedure can be entirely uncomplicated at the moment of surgical discharge, then develop a complication afterward. Catching that early is exactly what home health is often there for. The coding should reflect the clinical reality documented closest to the real period of care being coded. Here that's the home health intake assessment, showing the complication, not the earlier discharge summary describing an earlier moment. I would not treat this as the two documents disagreeing and needing a query to resolve it. I'd treat it as two accurate documents about two different points in the patient's timeline. Code from the one that describes the period this episode really covers.",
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
      "No. A fall with no injury, especially one that happened months ago, is not an active injury diagnosis anymore. What matters going forward is that this patient has a history of falling. Code that with Z91.81, which reflects that risk factor, not any acute injury code. This history code is exactly what supports the medical necessity of a fall-prevention and home-safety plan of care. It documents the risk the whole episode is built to address. It does not misrepresent an old, non-injurious fall as if it were a current acute event.",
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
      "Dementia codes capture more than the cognitive diagnosis itself. They also capture whether real behavioral disturbance, like agitation or aggression, is present too. That distinction reflects a real difference in care complexity and the skills a care team needs. If the chart documents agitation but the coder picks the version without the behavioral-disturbance specifier, the record understates how complex this patient's care really is. That can misrepresent the service intensity the plan of care needs. It is a specificity gap, in the same family as any other case where documented detail isn't reflected in the chosen code.",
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
      "The malignancy is treated, in remission, with no current evidence of disease. So it is no longer an active neoplasm, and should not get an active malignancy code. The correct code is Z85.3. It reflects that this is now a resolved condition relevant to history, not something currently being treated. This matters because an active malignancy code implies current, ongoing cancer treatment is part of this episode. That is not accurate here. It would misrepresent the clinical reality, and, on review, exactly what home health is being provided for.",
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
      "Both conditions are active and clinically connected. The dementia with agitation (F03.911) is a real contributor to this patient's fall risk. That makes the history-of-falling angle secondary to the real fact. There was a recent, injurious fall that caused a fracture still being treated, not just a risk factor managed ahead of time. The hip fracture is here shown as S72.001D, with 7th character D for the healing phase. It is likely the stronger driver of today's service intensity, given PT's work on mobility. Always confirm the exact fracture site and side against the real chart, not assumed. Code F03.911 as a significant, actively relevant secondary diagnosis. It feeds directly into the safety and fall-risk parts of this same plan of care. Both codes matter here; neither one could be safely dropped.",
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
      "How would you explain to a new coder why 'history of' codes still matter, and why they are never coded as current conditions?",
    answer:
      "A 'history of' code does not claim the condition is active. The FY 2027 Official Guidelines (Section I.C.21.c.4) say a personal history code records a past condition that no longer exists and is not being treated. It could come back, so it may need monitoring. History codes are acceptable on any record, whatever the reason for the visit, because a past illness can change the treatment ordered. That is why they matter: they tell the next reader why the patient is monitored and why the care plan looks the way it does. They do not carry the payment weight of the active condition. In the CMS-HCC model for payment year 2027 (V28), Z85.3 and Z91.81 map to no HCC. An active breast cancer code such as C50.911 does (CMS 2027 mapping file). The two mistakes to avoid: dropping a documented history code because the condition resolved, and coding a resolved condition as active, which overstates risk.",
    lookFor: [
      "explains history codes capture lingering risk relevance, not current active status",
      "knows history codes carry no HCC weight: risk adjustment counts only current, supported conditions",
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
      "A family member's verbal report is real, useful information. But it is not itself clinical documentation a coder can code from directly. The right move is for the clinician to document that reported history in the real clinical record. It needs enough detail to stand as a genuine clinical finding, not secondhand hallway talk. The coder then codes from that documented note once it exists, not from an unrecorded conversation the coder happened to hear about. This is the same discipline seen with uncertain diagnoses and documentation queries, applied in a different direction. Information must make it into the real record, documented by the clinician responsible, before it becomes codeable. That's true no matter how credible or clinically relevant the source is.",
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
      "The Z79 category covers long-term, current drug therapy. These codes document that a patient is on an ongoing medication regimen, separate from coding the condition the drug treats. A patient on long-term antibiotic therapy for a chronic or hard-to-clear infection gets a code for that long-term drug use too. Add it alongside whatever code captures the infection itself. The long-term therapy carries its own clinical relevance: monitoring needs, interaction risks, care planning. That's worth capturing on its own, independent of the underlying diagnosis. This matches other Z79 codes for long-term use of other drug classes. The point is documenting the ongoing therapy itself as clinically significant.",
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
      "The active wound infection is the stronger driver of today's skilled wound care. L08.9 appears here only because this excerpt doesn't name the specific site or organism. A real chart would support a more specific infection code, plus a B95-B97 organism code, under the 'use additional code' instruction. Sequence the infection ahead of Z79.01, the long-term anticoagulant therapy code. The infection is the acute, actively managed problem this episode is organized around. Z79.01 stays on the record as a secondary diagnosis, since it's still clinically relevant. It affects wound care decisions directly, given bleeding-risk from anticoagulation. But it isn't driving the plan of care's intensity the way the active infection is. This is a case where a secondary code looks unrelated to the primary at first glance. It is still clinically connected to it, in a real, practical way worth noting.",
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
      "If sepsis is explicitly documented as resolved, do not code it as an active diagnosis for this episode. Coding it as active would misrepresent a life-threatening condition as still present when the chart says otherwise. That's a serious accuracy issue, not a minor one. What's driving this home health episode is completing the antibiotic course. Code the underlying infection being treated by that course, plus the right long-term drug therapy code. Sepsis itself stays as relevant recent history, not an active code. This precision matters a lot, because sepsis is such a high-acuity diagnosis. Coding it as active when it's resolved could badly and inaccurately inflate how severe this episode looks.",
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
      "I'd treat long-term drug therapy codes like any other active diagnosis, needing the same recertification-time re-check. It is not a 'set once at Start of Care and forget' category. The checkpoint is simple: at every recertification, confirm the medication is still being taken long-term. Therapy can end, change, or get stopped mid-episode without anyone flagging it back to coding. I'd also check for the reverse gap directly. A patient might start a new long-term medication mid-episode that never got its own Z79 code at all. That's a quieter, easier-to-miss omission than a stale code, which is at least visibly present and gets questioned eventually.",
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
      "M1021 and M1023 are the OASIS items where the assessing clinician records the primary diagnosis and up to several secondary diagnoses. They write these from their own clinical judgment at that assessment point. The ICD-10-CM coder's job is related, but different. The coder translates the full clinical documentation, not just these OASIS items, into accurate, fully specified ICD-10-CM codes, following the guidelines and conventions. Sometimes the coder must code more precisely than the OASIS item alone suggests. Sometimes the coder must query the clinician, if the OASIS entry and the rest of the chart don't line up.",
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
      "Neither one automatically wins. A disagreement between the OASIS entry and the coder's own read of the chart is a signal to go back to the documentation. It is not a contest settled by seniority or role. Often the disagreement resolves itself once both sides look at the same full record. The clinician may have worked from an earlier, narrower slice of information than what later made it into the chart. Or the coder may have missed context the clinician had directly from the patient visit. If re-reading the documentation together doesn't resolve it, that's a case for a documentation query, or a direct conversation with the clinician. Neither side should unilaterally override the other's judgment.",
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
      "OASIS diagnosis items capture the clinician's clinical identification of the condition. They are not written in full ICD-10-CM code format with every specificity element spelled out. A clinician might correctly identify 'diabetic foot ulcer' on M1021 without separately stating laterality or depth. Applying that level of code-set structure isn't the clinician's job. The coder's role is to take that correct clinical identification, plus the rest of the chart. Then translate it into the fully specified code the guidelines require. That's a difference in job function and required detail. It is not the clinician getting the diagnosis wrong. Framing it as a clinician error would misdescribe what really happened.",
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
      "A condition listed on M1023 is a real diagnosis the clinician identified. But being listed there does not automatically mean this episode is actively managing it or should bill for it. The coder's job is to check each listed condition against the real plan of care and documentation. Confirm it's relevant to this episode's services, not just historically true about the patient. For the three conditions the notes don't address, the right approach depends on what the chart shows. If they're resolved or just not being managed this episode, they may not belong as active secondary diagnoses at all. If they're still active, just not this visit's focus, they can still be coded as relevant secondary diagnoses. The real question is whether the record supports ongoing relevance, not just whether the clinician listed it.",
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
      "The goal is not teaching clinicians code-set mechanics. It's getting them to document the specific clinical details that drive specificity, even if they never think in ICD-10-CM terms. That means laterality, and depth or stage for wounds. It means whether a condition is acute or chronic. It means whether a symptom has an identified cause, or is still being worked up. None of that requires knowing a single code. It requires knowing which plain clinical facts the coding process needs spelled out, not implied. I'd build training around real before-and-after examples from their own agency's charts. Show a vague note next to the same encounter with the specific details filled in. Seeing the real difference in their own clinical language lands far better than an abstract rules list. They have no reason to care about that list.",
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
      "First I'd establish what 'match' should even mean here. A perfect one-to-one match between a clinician's plain-language entry and a fully specified ICD-10-CM code was never the expectation. The coder is supposed to add specificity and apply guideline logic the OASIS entry alone doesn't carry. So some divergence is normal and correct, not a red flag by itself. What I'd look for is whether the coded diagnosis is a reasonable, documented refinement of what the clinician identified. Compare that to cases where the coded diagnosis points to a different condition entirely, with no documentation trail explaining the shift. That second pattern is the real compliance concern. Telling it apart from normal, expected divergence is the whole point of the review. Don't treat every mismatch as equally suspicious.",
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
      "The face-to-face encounter requirement is a Medicare condition for home health eligibility. A physician or allowed practitioner must have a qualifying in-person encounter with the patient, related to the reason for home health. It must be documented and tied to certifying the need for services. A coder does not conduct that encounter. But its documentation is often where the supporting clinical detail for the primary diagnosis comes from. A coder reviewing a chart with a missing or weak face-to-face note isn't just looking at an admin gap. They are often looking at the same gap that leaves the primary diagnosis under-supported. These two issues are frequently connected in practice, even though they're technically separate requirements.",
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
      "Flag this, rather than quietly resolving it by picking one source. A genuine mismatch between the face-to-face encounter's reason and the referral's stated reason for home health is a real compliance gap. It needs to go back to whoever manages eligibility and physician documentation. Don't paper over it by selecting whichever diagnosis is more convenient to code. The coder's own diagnosis coding should still reflect what's driving the current plan of care's skilled services; that's the coder's real job. But the mismatch itself is separately worth raising. It points at a real eligibility question that coding accuracy alone cannot resolve.",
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
      "Once a late NOA is filed, the coding team should re-confirm the diagnosis coding. Check that it, and the documentation behind it, still accurately reflects the patient's real clinical status, as of when the payment period legitimately starts. A delay between Start of Care documentation and NOA filing creates a window where the patient's condition could have changed. The original coding might no longer be current. This isn't about re-coding reflexively just because the NOA was late. It's a prompt to verify the existing coding is still accurate, given the elapsed time. A late NOA is often a symptom of a broader workflow backlog. That backlog could also mean the diagnosis documentation itself didn't get the usual timely attention.",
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
      "I'd put the checkpoint as early as possible in the Start of Care workflow, before coding even begins in earnest. It would be a quick, specific check. Does the face-to-face encounter documentation exist, is it tied to the reason for home health, and does it support the primary diagnosis the referral identifies? Don't discover this gap only once a coder is deep into building the full diagnosis list and plan of care on a shaky foundation. Catching it early gives the agency time to go back to the certifying physician for more documentation. That's before the NOA and plan of care get built on top of it. That's a much cheaper fix than unwinding coding and billing decisions later, once the gap surfaces in an audit or claim denial.",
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
      "A compliant query asks an open question. It gives the physician room to answer with their own clinical judgment. For example, ask them to clarify or specify a diagnosis based on documented clinical indicators, without suggesting the answer the coder expects. A leading query suggests the desired answer directly. It basically asks the physician to confirm a diagnosis the coder already decided on. That risks the physician agreeing out of convenience, not real independent judgment. The difference matters because a leading query can produce documentation that looks confirmed, but was really driven by the coder, not the clinician's own assessment. That undermines the entire point of having a physician, not a coder, make the real diagnosis.",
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
      "A compliant version would read like this: 'The documentation identifies kidney disease. A recent lab finding is noted in the chart. Could you please specify the current stage of the patient's chronic kidney disease, based on your clinical assessment?' This stays compliant for three reasons. It asks the physician to apply their own judgment to specify the stage. It points to the relevant documentation without stating a conclusion. It never names the specific stage the coder suspects, leaving that to the physician. A non-compliant version would instead say 'please confirm this is stage 3 CKD based on the lab value.' That hands the physician the answer. It just asks for a signature, not their real independent judgment.",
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
      "Faster isn't worth it if it means a leading query that trades compliance for speed. Manage the backlog as a workflow and relationship problem, not by compromising the query itself. Practically, that means tracking queries by age and following up proactively, not waiting passively. Learn which specific offices or physicians are consistently slow, so the issue can be raised directly, not as a vague general complaint. Make the query itself as fast as possible for a busy physician to answer. Use clear, specific, single-question queries instead of long or multi-part ones that invite deprioritization. If one office stays unresponsive despite all this, escalate it as a referral-relationship issue. It affects more than just this one backlog.",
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
      "The obviously leading queries, ones that literally name the suspected diagnosis and ask for confirmation, are the easy catches. The subtler problem is a query that is technically open-ended in grammar, but still steers through what it includes or leaves out. For example, it might mention only the findings supporting one specific diagnosis, while leaving out findings pointing to an alternative. That nudges the physician toward an answer without ever naming it outright. I'd audit this by comparing the full chart against what each query really surfaced to the physician. Check whether a query selectively cited evidence for only one possible answer, when the chart had other relevant findings too. That comparison catches the subtle version a surface read of the query's wording alone would miss.",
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
      "Accuracy and productivity measure different things, and can move in opposite directions. A coder can hit a high volume of charts per day while making real errors. Or they can move slowly and carefully, and still miss something. Collapsing both into one score would hide which one needs attention when a problem shows up. Tracking them separately lets QA tell apart a coder who's fast but making errors from one who's accurate but working at an unsustainable pace. Those are two completely different coaching conversations, needing different fixes. Agency-specific targets for either number vary a lot. A coder should not expect one universal benchmark across every employer.",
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
      "Errors usually get sorted into a few categories. Sequencing errors: right codes, wrong order. Specificity errors: a less specific code used when more detail was documented. Omission errors: a documented, relevant diagnosis never coded at all. Convention or guideline misapplication: getting an Excludes1 or a 'with' presumption wrong. The category matters more than the raw count, because each one points to a different root cause and a different fix. A cluster of specificity errors suggests a checklist or workflow gap. A cluster of guideline-misapplication errors suggests a real knowledge gap needing retraining. Treating every error the same, regardless of category, usually means the fix aims at the wrong real problem.",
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
      "This explanation deserves a real check, not automatic acceptance or automatic dismissal. Pull the coder's recent chart assignments. Compare their real complexity against their typical caseload, and against peers over the same period. Look at number of active diagnoses, how many needed a documentation query, and how much sequencing judgment was involved. If the complexity claim holds up against that comparison, the real problem to fix is the productivity target itself. Or it's how that target is applied to this coder's assignment mix, not the coder. If the claim doesn't hold up against real data, that's worth a direct, specific conversation grounded in that data. Don't dismiss the explanation outright without checking it first.",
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
      "Catching errors only after billing means every caught error is already a claim that went out wrong. I'd move as much review as possible to before submission, but only for the highest-risk error categories. A newly flagged specificity pattern, or any chart that needed a documentation query, would get a pre-submission second look. Lower-risk, well-established coding patterns could stay on the lighter post-submission sampling approach. Reviewing every chart at full depth before submission usually isn't sustainable at real caseload volume. I'd also make the post-submission sample not purely random. Weight it toward the same high-risk categories, and toward any coder or pattern that's recently shown a problem. That way the limited sampling budget is spent where it's most likely to catch something real.",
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
      "A CAC suggestion is a starting point, not a finished decision. The coder must still verify the suggested code is supported by the full documentation. Check it against the same conventions and guidelines as any manually selected code. Check whether a more specific code was available that the tool missed. Check whether the tool's suggestion missed a convention, like an Excludes1 relationship. Accepting a CAC suggestion without that check is functionally the same as guessing. It's just a confident-looking tool doing the guessing instead of the coder. Accountability for what ends up on the claim stays with the human coder either way, not the software.",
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
      "Chart content contains protected health information. A general-purpose public AI tool is not a covered system under a HIPAA business associate agreement. An agency's real coding and EMR systems are. Pasting real patient documentation into it, even a small excerpt, is a real PHI disclosure outside any authorized agreement. It is not a gray area, and not a minor shortcut. This holds even if the coder's only intent is to get help, strips obvious identifiers, or shares just a small portion. The underlying clinical detail can still be identifying, or simply isn't authorized to leave the agency's systems at all. The time saved never outweighs a real compliance and privacy violation.",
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
      "No. A confidence score reflects how certain the model is, given its own training and the input it got. It is not an independent guarantee that the code is correct against this specific patient's full chart and current guidelines. A high-confidence score and a correct code are correlated, not the same thing. Treating 'high confidence' as a substitute for review means delegating final accountability to the tool's own self-assessment. That is not how accountability really works. It stays with the human reviewer, no matter what the tool reports about its own certainty. A reasonable workflow can use confidence scores to prioritize where human attention goes first, giving more scrutiny to lower-confidence flags. But 'high confidence' should never mean zero review.",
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
      "The override itself should be based on the real documentation supporting your alternative code. Be able to point to exactly what in the chart led to the different conclusion. Don't just note 'disagreed with the tool.' Give the specific clinical or guideline-based reasoning instead. That's the same standard needed to defend any coding decision on audit, regardless of whether AI was involved. If real uncertainty remains after reviewing the documentation closely, that's a case for a documentation query, or a second opinion from a senior coder. Don't default back to the AI's suggestion just because you're not fully certain. Don't lock in your own guess without resolving the uncertainty either.",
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
      "I'd bring real data, not just a feeling that the assumption is wrong. Track how much time is saved on straightforward charts, versus how much extra verification time complex or ambiguous charts now need. A tool can speed up the easy majority of charts, while adding real verification overhead on the harder minority. That can net out to a smaller gain than a blanket target increase assumes. I'd present that breakdown directly, instead of a general complaint that the target feels too high. 'The tool helps here but creates real extra work there' is something management can act on. 'I don't think this is working,' on its own, usually just reads as resisting a new tool. It doesn't read as a specific, fixable calibration problem with the target.",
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
      "A strong candidate is a case where explicit documentation overrides a normally presumed relationship. Think of the 'with' presumption for diabetes or hypertension, or the uncertain-diagnosis rule. A tool trained heavily on the common, default case usually applies it correctly. But it can miss the one sentence in a chart that overrides the default for this specific patient. That override is often a small, easily missed detail buried in narrative text, not a structured field the tool weighs heavily. That's exactly why human review matters most on charts where a default presumption is in play. Those are the cases where a plausible-looking but wrong suggestion most easily slips through unnoticed, if the coder isn't explicitly watching for an override.",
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
      "I'd want to know what the tool's tested accuracy was measured against. A tool that scores well on straightforward, common charts can still perform much worse on complex multi-problem cases, overridden presumptions, and ambiguous documentation. Those make up a real, ongoing share of any caseload. So a single aggregate accuracy number can hide exactly where the tool is weak. I'd also want clarity on who stays accountable for a wrong code that reaches a claim, once headcount is reduced. Accountability for a submitted code doesn't go away just because fewer humans review it. A thinner review layer on a tool weaker on complex cases is a real compliance exposure, not just an efficiency trade-off. That has to be weighed against whatever cost savings the headcount cut is projected to bring.",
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
      "I'd track AI-specific signals the general QA process doesn't naturally surface. One is the rate at which human coders override the tool's suggestions, broken down by diagnosis category, not as one blended number. A tool doing well overall but poorly on one specific, recurring category is exactly the pattern a blended metric hides. I'd also sample cases where a coder accepted a high-confidence suggestion without much apparent scrutiny. Check those against the full documentation just as rigorously as a standard QA sample. That's exactly the failure mode, quiet, confident, unreviewed acceptance, that a general QA process built for human errors isn't designed to catch. Over time, a rising override rate in one category is a useful early signal. It means either the tool's handling of that category degraded, or that category got clinically harder. Both are worth investigating directly.",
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
      "OASIS functional items describe the patient's real physical and cognitive functioning: things like mobility and self-care ability. PDGM uses a functional impairment level, built from those items, as part of how a 30-day period is grouped and weighted. This sits alongside the clinical group the primary diagnosis drives. A coder benefits from at least a general awareness of this. A diagnosis list describing a severely impaired patient, but functional items describing near-independent functioning, or the reverse, is a real inconsistency worth noticing and raising. The coder does not complete the functional assessment itself. But consistency between the two paints a coherent clinical picture. A glaring mismatch deserves a second look, not being ignored as outside the coder's lane.",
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
      "Raise this, don't resolve it unilaterally. A coder should not change either the diagnosis coding or the functional items based on their own read of which seems more plausible. Each part is completed by whoever is responsible for that part of the record. The coder usually isn't the one who did the functional assessment. The right move is flagging the apparent inconsistency to the clinician or supervisor responsible for the OASIS assessment. It may point to a real condition not yet on the diagnosis list at all. Functional dependence this significant often has an underlying cause worth coding. The mismatch itself might be the first sign something is missing from the clinical picture, not just a documentation quirk to quietly paper over.",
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
      "Item numbers, and exactly which items feed the functional score, are the kind of detail that can shift between OASIS versions. The item set has changed before, including recent changes that moved or retired specific items. Stating a specific item number confidently in an interview risks citing something since renumbered, retired, or changed in scope. The more defensible answer describes the concept accurately: specific functional items feed into a functional impairment level used in PDGM grouping. Then be upfront that the exact current item numbers should be checked against the current OASIS manual, not recited from memory. Getting a specific number wrong is a worse answer than correctly describing the concept and flagging that the specifics need a current-source check.",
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
      "Instead of a full manual cross-check on every chart, I'd build a targeted flag for the one pattern that matters. That's charts where the documented diagnosis severity and the functional dependence level sit at opposite ends of the spectrum. That's the pattern worth a human looking at, not minor, plausible variation. Route flagged charts to whoever can resolve the question, the clinician or supervisor responsible for the OASIS assessment. Don't leave the coder to adjudicate it alone. Track how often flagged cases turn out to reflect a real missing diagnosis, versus a benign explanation. Use that ratio to tune the flag's sensitivity over time, instead of locking in a guessed threshold from the start.",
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
      "The Review Choice Demonstration is a CMS program for home health claims review. It gives agencies in participating states a choice of review options. These are typically pre-claim review of most claims before payment, or post-payment review after claims are already paid. CMS has offered other options too, over the program's history. It is not one single fixed review approach applied uniformly. As of now, RCD has run in Illinois, Ohio, Texas, North Carolina, Florida, and Oklahoma. CMS has announced it's expanding to California. That applies to billing periods starting on or after 18 January 2027 for agencies in that state's affected Medicare jurisdiction.",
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
      "An ADR, Additional Documentation Request, asks for supporting documentation on one specific claim. It's often triggered as part of routine, broader claims review, including RCD's pre-claim or post-payment review options. TPE, Targeted Probe and Educate, is a more structured, limited-scope process. It targets a specific provider showing a pattern of concern, and reviews a small sample of their claims. It pairs that review with direct education on what's going wrong. The goal is correcting the pattern, not purely punitive denial. For a coder, an ADR response means assembling documentation supporting one specific claim's coding as accurately as possible. A TPE engagement is more about understanding and fixing whatever systemic pattern triggered the targeted review. The goal there is demonstrating genuine improvement, not just defending one claim.",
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
      "Yes. The reasoning is not about predicting whether RCD will expand to that state next. The documentation standard RCD checks against is just good, defensible coding and clinical practice generally. That is the same standard that protects an agency in a routine ADR, a TPE review, or any other audit, no matter its name. Waiting to tighten practices only once a named program like RCD lands in a state is the wrong frame. It treats documentation quality as a box to check for one program. It should be the baseline standard the agency holds itself to regardless of which review mechanism is active there at any given time. RCD expanding or not expanding to a state doesn't change what good documentation looks like.",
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
      "I'd start by pulling the real denial or non-affirmation reasons from the recent slipping cases. Read carefully, those reasons usually already point toward one of the three categories. A reason citing insufficient support for medical necessity points toward documentation or clinical practice. A reason citing a coding or sequencing issue points toward coding. From there, I'd pull the underlying charts for each category. Check three possibilities. Was the right information never documented at all? Did it exist but the coding didn't reflect it accurately? Or do the clinical decisions themselves not support ongoing eligibility? These are three different root causes, needing three different fixes. Lumping them into one generic 'tighten everything up' response would likely help some, while leaving the real driver of the slipping rate untouched.",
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
      "Start of Care happens at the very beginning of a new home health episode. It sets the initial diagnosis picture from the referral and first assessment. Resumption of Care happens when a patient who was temporarily away from home health, most often after an inpatient stay, comes back onto service. The coder must re-evaluate the diagnosis picture against what's current now, since a hospitalization in between often changes the clinical picture a lot. Transfer happens when a patient moves to a different home health agency mid-episode. The receiving agency's coding must be built on a fresh read of the current documentation handed over. It is not just an assumption that whatever the prior agency coded is still accurate.",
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
      "No. A new admission after a discharge is a fresh episode. It needs its own Start of Care assessment and coding built from current documentation. It is not an automatic continuation of whatever was coded at the prior discharge, even when the new issue looks related. Two weeks between discharge and readmission is exactly the kind of gap where a patient's status can change. Treating the new admission as a simple carry-forward risks missing that change. It also risks coding a diagnosis as still active when it really resolved during the gap. Real continuity between the two episodes, like the same condition flaring again, should show up because the current documentation supports it. It should not show up just because the coder assumed continuity was the safer default.",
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
      "Agencies use many different EMR and encoder software products. The underlying coding logic, guidelines, and clinical reasoning are the same no matter which product's interface is in front of you. A coder whose skill is tied too tightly to one tool's particular workflow and shortcuts can struggle to transfer that skill to a different system. The real coding judgment itself hasn't changed at all. Vendor-neutral familiarity means understanding the general categories of function most systems share: how diagnosis lists get built, how coding suggestions surface, how documentation gets cross-referenced. That understanding lets you pick up a new product's interface quickly. It beats having to relearn coding itself every time the agency switches software.",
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
      "Start of Care and Resumption of Care coding carry the sharpest timeliness pressure. They sit directly on the critical path for NOA submission and resuming active billing. That argues for routing them to whoever can turn them around fastest without losing accuracy. Recertification coding is still time-bound. But it has a bit more flexibility within its period, and can absorb more queue depth without the same sharp downstream consequence. Discharge coding's urgency is different again. It's less about an immediate billing deadline, more about getting the final clinical picture right for the complete record. It can be scheduled with more flexibility than Start of Care, without being treated as lower priority or rushed. I'd build the team's queue priority around these different urgency profiles directly, not treat every assessment type as one undifferentiated first-in-first-out queue.",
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
      "BCHH-C, Board Certified Home Health - Coding, is a home health coding certification from WellSky. It's built around coding competency, regulatory knowledge, health information documentation, and OASIS. HCS-D, Home Care Coding Specialist - Diagnosis, is a separate home health coding credential from the Board of Medical Specialty Coding & Compliance, BMSC. So there are two different organizations, each with their own coding credential, not one standard industry one. COS-C, Certificate for OASIS Specialist - Clinical, is a third, different credential from the OASIS Certificate & Competency Board, OCCB. It focuses on OASIS assessment competency, not coding at all, and is generally aimed at the clinician doing the assessment, not the coder. None of the three are interchangeable. BCHH-C and HCS-D both certify coding competency, but from two different issuers. COS-C certifies an entirely different skill.",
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
      "A general medical coding credential shows solid ICD-10-CM fundamentals. But home health has its own specific layer on top of that. Think of PDGM's clinical grouping dependency on primary diagnosis selection. Think of the aftercare-versus-injury distinctions that come up constantly here. Think of OASIS-related documentation considerations, and the home-health-specific guideline nuances covered throughout this conversation. A general credential doesn't test any of that directly. A coder holding BCHH-C has shown competency in exactly this home-health-specific layer, not just general ICD-10-CM knowledge. That matters to an agency, because general fundamentals get a coder most of the way there. But the home-health-specific judgment calls are where a lot of the real, costly errors really happen.",
    lookFor: [
      "explains a general credential covers ICD-10-CM fundamentals but not home-health-specific layers",
      "names concrete home-health-specific skills BCHH-C demonstrates (PDGM dependency, aftercare distinctions, OASIS considerations)",
      "connects this to where real, costly errors in home health tend to occur",
    ],
    lesson: { academy: "healthcare", technology: "bchhc-prep", section: "overview" },
  },

  // ───────────────────────── oasis-poc-review (15: 5 fresher, 5 mid, 5 senior; 5 scenario) ─────────────────────────
  {
    id: "home-health-coder-opr-001",
    role: "home-health-coder",
    topic: "oasis-poc-review",
    level: "fresher",
    question: "What is the coder's real job when reviewing OASIS items against the plan of care?",
    answer:
      "Find mismatches, don't fix them yourself. That's the whole job in one line. Example: OASIS says the patient is independent in bathing, but the plan of care orders daily help with bathing. That's a mismatch worth a query, not a silent pick. Common mistake: coding straight from whichever document looks more complete, without checking the other one against it. Fix: always read both, every single time, before coding anything. Say this in the interview: 'I check OASIS and the POC against each other, and I query the clinician instead of picking one side myself.'",
    lookFor: [
      "states the coder's job is finding mismatches, not resolving them unilaterally",
      "gives a concrete example of an OASIS-vs-POC mismatch",
      "commits to querying instead of picking a side",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-opr-002",
    role: "home-health-coder",
    topic: "oasis-poc-review",
    level: "fresher",
    question: "What does a plan of care (the '485' form, now an optional template) really have to show?",
    answer:
      "It shows the disciplines involved, how often they visit, and for how long. Example: 'Skilled Nursing, 2 visits/week, 8 weeks.' Per 42 CFR 409.43 and 484.60, a physician or an allowed practitioner establishes and reviews it. An NP, CNS, or PA all count as an allowed practitioner here. Common mistake: assuming only a physician can sign it off. Fix: remember an NP, CNS, or PA counts too, as the allowed practitioner. Say this in the interview: 'The POC needs disciplines, frequency, and duration, signed by a physician or an allowed practitioner.'",
    lookFor: [
      "names disciplines, frequency, and duration as what the POC shows",
      "correctly includes NP/CNS/PA as allowed practitioners, not physician-only",
      "cites 42 CFR 409.43/484.60 or at least frames this as a federal requirement",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-opr-003",
    role: "home-health-coder",
    topic: "oasis-poc-review",
    level: "fresher",
    question: "A nurse receives a verbal order from the physician changing visit frequency. Where does that have to end up?",
    answer:
      "It has to be recorded in the POC, every single time, with no exceptions. Example: the physician calls in a change from weekly to twice weekly, and the nurse who takes that call records it straight into the POC. Common mistake: treating a received verbal order as a visit-note detail that doesn't need any POC follow-up at all. Fix: treat every verbal order as a POC update waiting to happen, not an optional add-on. Say this in the interview: 'No verbal order stays verbal. It gets written into the POC and signed by the physician or allowed practitioner.'",
    lookFor: [
      "states verbal orders must be recorded in the POC, no exceptions",
      "gives a concrete example of a verbal order (frequency change)",
      "names the signature step as part of closing the loop",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-opr-004",
    role: "home-health-coder",
    topic: "oasis-poc-review",
    level: "fresher",
    question: "What does the home health certification (42 CFR 424.22) really require, beyond just a physician's signature?",
    answer:
      "It confirms five real things. Homebound status, the need for intermittent skilled services, and a POC established and reviewed by a physician or allowed practitioner. It also confirms the patient is under that practitioner's care, and that a face-to-face encounter happened. Example: the face-to-face encounter itself has its own rule. It must relate to the primary reason for home health. Timing matters too: no earlier than 90 days before the start-of-care date, and no later than 30 days after it. Common mistake: treating any physician visit note as proof the encounter requirement is met. Fix: check the encounter ties to the real reason for home health, inside that exact window. Say this in the interview: 'Certification covers five things, not just a signature, and the face-to-face encounter has its own timing window too.'",
    lookFor: [
      "names the certification's real elements: homebound status, skilled-service need, POC established/reviewed, under a practitioner's care, and a face-to-face encounter",
      "correctly states the face-to-face encounter's timing: no earlier than 90 days before start of care, no later than 30 days after",
      "states the encounter must relate to the primary reason for home health, not just any visit",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-opr-005",
    role: "home-health-coder",
    topic: "oasis-poc-review",
    level: "fresher",
    question: "Why can't a coder just 'fix' an OASIS answer that looks wrong against the rest of the chart?",
    answer:
      "Because OASIS answers are clinical judgment calls, and a coder isn't the clinician who made them. Example: OASIS marks a wound as stage 2, but a visit note describes something that sounds deeper than that. The coder flags it, and doesn't change the number themselves. Common mistake: quietly 'correcting' the OASIS item to match whatever seems more likely on a quick read. Fix: query the clinician instead, and let them confirm or correct it properly. Say this in the interview: 'I never touch a clinical answer. I ask the clinician who can really judge it.'",
    lookFor: [
      "explains OASIS answers are clinical judgment, outside a coder's scope to change",
      "gives a concrete example instead of staying abstract",
      "commits to querying the clinician, not self-correcting",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-opr-006",
    role: "home-health-coder",
    topic: "oasis-poc-review",
    level: "mid",
    type: "scenario",
    question:
      "Mini-chart: GG0170 (mobility) and GG0130 (self-care) both say 'substantial/maximal assistance.' The POC says 'patient independent in ADLs, nursing visit for wound check only.' What's the inconsistency, and what do you do?",
    code: "GG0170/GG0130: substantial/maximal assistance\nPOC: independent in ADLs\nAction: query the clinician for which is current — don't code or revise either side yourself.",
    answer:
      "The functional items and the POC tell two different stories about the same patient's real needs. Example: GG items say heavy assistance is needed, while the POC says independent in ADLs. One of these two documents is stale or simply wrong. Common mistake: assuming the newer-looking document automatically wins without checking further. Fix: query the clinician instead of guessing which one is current. Say this in the interview: 'A functional-status mismatch this big is a query, not a guess about which document is more recent.'",
    lookFor: [
      "correctly identifies the GG-items-vs-POC contradiction as the inconsistency",
      "doesn't assume one document automatically overrides the other",
      "resolves via a query, not a unilateral pick",
    ],
    redFlags: ["picks whichever document seems more recent without querying"],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-opr-007",
    role: "home-health-coder",
    topic: "oasis-poc-review",
    level: "mid",
    type: "scenario",
    question:
      "Mini-chart: M1311 records 1 unhealed stage 3 pressure injury. The wound assessment in the visit note identifies it as the right heel. The coded diagnosis list has no pressure ulcer code at all. What's missing, and how do you fix it?",
    code: "M1311: 1 unhealed stage 3 pressure injury (a count by stage, not a site)\nVisit note / wound assessment: site documented as right heel\nDiagnosis list: no pressure ulcer code\nMissing code: L89.613 Pressure ulcer of right heel, stage 3",
    answer:
      "A real, documented wound never made it onto the diagnosis list. Example: M1311 gives the count and stage, here 1 unhealed stage 3 injury. The real site, right heel, comes from the visit note's wound assessment, not M1311 itself. Common mistake: trusting the diagnosis list is complete just because it has other codes on it. Fix: cross-check the OASIS count against the visit note's site detail, then confirm both appear in the coded list. Say this in the interview: 'M1311 gives me a count by stage. The site comes from the wound assessment. I check both land in the diagnosis list.'",
    lookFor: [
      "correctly states M1311 records a count of unhealed injuries by stage, not the site",
      "identifies the visit note's wound assessment as the real source of the site (right heel)",
      "names the correct code, L89.613, matching the documented stage and site",
    ],
    redFlags: ["assumes the diagnosis list is complete without checking wound items directly"],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-opr-008",
    role: "home-health-coder",
    topic: "oasis-poc-review",
    level: "mid",
    type: "scenario",
    question:
      "Mini-chart: the medications section lists insulin and metformin. The diagnosis list has no diabetes code anywhere. What's the gap, and what's the right next step?",
    code: "Medications: insulin, metformin\nDiagnosis list: no diabetes code\nNext step: query the physician — a medication alone can't support a diagnosis code.",
    answer:
      "A medication can't stand in for a diagnosis, even an obvious-looking one like insulin here. Example: insulin and metformin are both clearly on the chart, but diabetes itself isn't coded anywhere at all. Common mistake: coding E11.9, Type 2 diabetes mellitus without complications, straight from the medication list alone. Fix: query the physician to confirm the condition is really documented somewhere in the chart. Say this in the interview: 'A drug tells me what's being treated, not what to code. I query for the real diagnosis behind it.'",
    lookFor: [
      "states a medication alone can't support assigning a diagnosis code",
      "explains why coding E11.9 straight from the med list would be wrong",
      "resolves via a physician query, not an inference from medications",
    ],
    redFlags: ["codes a diagnosis directly from a medication name without a query"],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-opr-009",
    role: "home-health-coder",
    topic: "oasis-poc-review",
    level: "mid",
    question: "How do you write a compliant query when OASIS and the POC disagree, without leading the clinician toward an answer?",
    answer:
      "Ask what's true right now, and don't suggest which document is the right one. Example: 'The OASIS assessment and the plan of care describe different levels of assistance needed for bathing. Can you confirm the patient's current status?' Common mistake: writing something like 'Should this say independent, like the POC?' That's a leading question. Fix: name both documents plainly, ask for the current clinical picture, and never hint at an answer. Say this in the interview: 'I describe the conflict, not a preferred resolution. The clinician decides, not me.'",
    lookFor: [
      "writes (or describes) a query that names both documents without suggesting an answer",
      "explicitly rejects naming one document's value as the likely correct one",
      "frames the clinician, not the coder, as the one deciding",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-opr-010",
    role: "home-health-coder",
    topic: "oasis-poc-review",
    level: "mid",
    question: "What's the real difference between a Recertification and a Resumption of Care (ROC), and why does that change what you check?",
    answer:
      "Recertification starts a new 60-day certification period on an ongoing episode. ROC restarts care after an inpatient stay of 24 hours or longer. Example: a patient admitted for 5 days for treatment needs a ROC. A patient sent for diagnostic tests only, with no inpatient stay that long, does not. Common mistake: treating a ROC like a routine recert and carrying old diagnoses forward unchanged. Fix: at ROC, re-check the whole chart for what changed during the gap. Say this in the interview: 'ROC follows a real inpatient stay of 24 hours or more, not just any hospital visit. Recert just starts the next 60-day period.'",
    lookFor: [
      "correctly distinguishes Recertification (new 60-day period) from ROC (restarting after a qualifying inpatient stay)",
      "states the real ROC trigger: an inpatient stay of 24 hours or longer, not diagnostic tests alone",
      "explains ROC requires re-checking the diagnosis picture, not carrying it forward blindly",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-opr-011",
    role: "home-health-coder",
    topic: "oasis-poc-review",
    level: "senior",
    type: "scenario",
    question:
      "Mini-chart: referral says 'home health following hip fracture.' The POC orders PT only, no nursing. OASIS M1021 lists a cardiac code, I13.0, as primary. Walk through what you'd check, in order.",
    code: "Referral reason: post-hip-fracture\nPOC services ordered: PT only, no nursing ordered\nOASIS primary diagnosis on M1021: a cardiac condition, not the fracture\nCheck order: referral reason vs POC services ordered vs OASIS primary diagnosis — three documents, three different stories.",
    answer:
      "Three documents tell three different stories about why this patient is really in home health. Example: the referral says fracture, the POC orders only PT, and OASIS codes a cardiac condition as primary. Common mistake: picking whichever one looks most 'official' and coding straight from that alone. Fix: check all three against each other first, then query for which condition is really driving care. Say this in the interview: 'When referral, POC, and OASIS disagree on the real reason for care, that's a query before it's a code.'",
    lookFor: [
      "checks all three documents against each other, not just one",
      "doesn't default to the OASIS-coded diagnosis just because it's already a code",
      "resolves via query rather than picking the most official-looking source",
    ],
    redFlags: ["codes straight from M1021's listed primary diagnosis without reconciling it against the referral and POC"],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },
  {
    id: "home-health-coder-opr-012",
    role: "home-health-coder",
    topic: "oasis-poc-review",
    level: "senior",
    type: "scenario",
    question:
      "Mini-chart: the POC says 'physician to review in 60 days.' A visit note 10 days in mentions a verbal order changing visit frequency, but no signed order appears anywhere in the POC. What's the compliance gap?",
    code: "POC: physician review scheduled at day 60\nVisit note (day 10): verbal order changing frequency, mentioned only in the note\nPOC: no signed update reflecting the change\nGap: the verbal order was never recorded and signed in the POC itself.",
    answer:
      "A verbal order exists only in a visit note. It never made it into the signed POC itself. Example: frequency changed on day 10, but the POC still shows the old schedule with no update at all. Common mistake: treating the visit note itself as sufficient documentation on its own. Fix: flag this as missing POC documentation, and route it back for a signed update. Say this in the interview: 'A verbal order mentioned only in a visit note, with nothing signed in the POC, is a real compliance gap. It is not just a paperwork delay.'",
    lookFor: [
      "identifies the real gap as the verbal order never reaching a signed POC update",
      "doesn't treat the visit note mention as sufficient documentation on its own",
      "proposes routing it back for a signed POC update, not coding around it",
    ],
    redFlags: ["treats the visit-note mention as equivalent to a signed POC update"],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },
  {
    id: "home-health-coder-opr-013",
    role: "home-health-coder",
    topic: "oasis-poc-review",
    level: "senior",
    question: "How would you build a pre-lock checklist that catches most OASIS/POC/diagnosis mismatches before an episode locks?",
    answer:
      "Target the handful of places mismatches really cluster, not a line-by-line full chart re-read. Example: a short checklist — OASIS functional items vs POC services ordered, OASIS wound items vs the diagnosis list, and medications vs coded conditions. Common mistake: building a checklist so long nobody reliably finishes it under real caseload pressure. Fix: keep it to the 3-4 highest-yield checks, and track how often each one catches something, to refine it over time. Say this in the interview: 'I'd build a short, targeted checklist from where mismatches really happen, not a full re-read nobody finishes.'",
    lookFor: [
      "targets the specific places mismatches cluster (functional vs POC, wounds vs diagnosis list, meds vs conditions)",
      "explains why a short, high-yield checklist beats an exhaustive one under real caseload pressure",
      "proposes tracking hit rate to refine the checklist over time",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },
  {
    id: "home-health-coder-opr-014",
    role: "home-health-coder",
    topic: "oasis-poc-review",
    level: "senior",
    question: "A junior coder says, 'The OASIS item is probably wrong, so I'll just code from the POC instead.' How do you correct this?",
    answer:
      "The real problem isn't which document they picked. It's that they picked a side on a guess at all. Example: 'probably wrong' is just a guess, not a documented fact anyone can point to. Common mistake: treating a confident-sounding guess as equivalent to verified information from the chart. Fix: redirect every 'probably wrong' moment straight into a query, with no exceptions made. Say this in the interview: 'I'd tell them: a guess about which document is right still isn't verified. Query every time, with no shortcuts allowed.'",
    lookFor: [
      "identifies the real problem as picking a side on a guess, not which side was picked",
      "distinguishes a confident guess from verified information",
      "corrects the junior coder toward querying every time, not just sometimes",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },
  {
    id: "home-health-coder-opr-015",
    role: "home-health-coder",
    topic: "oasis-poc-review",
    level: "senior",
    question: "How do you decide whether a mismatch is worth a query right now, versus just a note for QA trending later?",
    answer:
      "It depends on whether it affects today's coding or billing decision. Example: a wound-stage mismatch affecting the primary diagnosis needs a query now. A minor date-formatting inconsistency can wait for a trend review. Common mistake: querying every tiny inconsistency, which slows the clinician down and trains them to ignore queries. Fix: query what changes today's answer, log the rest for pattern-spotting later. Say this in the interview: 'I query what affects today's coding. Smaller things go into a QA trend log instead.'",
    lookFor: [
      "ties the decision to whether the mismatch affects today's coding/billing",
      "warns against over-querying minor issues, since it trains clinicians to ignore queries",
      "proposes a QA trend log for smaller, non-urgent inconsistencies",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },

  // ───────────────────────── hospice-basics (12: 4 fresher, 4 mid, 4 senior) ─────────────────────────
  {
    id: "home-health-coder-hos-001",
    role: "home-health-coder",
    topic: "hospice-basics",
    level: "fresher",
    question: "What replaced the Hospice Item Set (HIS), and when?",
    answer:
      "HOPE, the Hospice Outcomes and Patient Evaluation tool, replaced HIS on 1 Oct 2025. Example: an admission on or after that date uses only HOPE records, submitted through iQIES, not the older QIES system. Common mistake: assuming HIS records still apply to any recent admission just because they used to. Fix: check the admission date against 1 Oct 2025 first, before assuming either system applies. Say this in the interview: 'HOPE replaced HIS for admissions from 1 Oct 2025 onward, filed through iQIES.'",
    lookFor: [
      "correctly names HOPE as HIS's replacement, effective 1 Oct 2025",
      "names iQIES as the current submission system, not QIES",
      "checks the admission date rather than assuming one system applies universally",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "fundamentals" },
  },
  {
    id: "home-health-coder-hos-002",
    role: "home-health-coder",
    topic: "hospice-basics",
    level: "fresher",
    question: "What's the real test for picking a hospice principal diagnosis?",
    answer:
      "The condition most contributory to the terminal prognosis, using UHDDS definitions, is the real test here. Example: a patient with terminal lung cancer and well-managed diabetes — the cancer is principal, not the diabetes at all. Common mistake: picking whatever condition happens to be listed first on the referral. Fix: ask which condition is really driving the terminal prognosis, not which one was written first on the page. Say this in the interview: 'Principal diagnosis is whichever condition is most contributory to the terminal prognosis, not just the first one listed.'",
    lookFor: [
      "states the correct test: most contributory to the terminal prognosis",
      "gives a concrete example distinguishing the terminal condition from a stable comorbidity",
      "rejects referral list order as the deciding factor",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "fundamentals" },
  },
  {
    id: "home-health-coder-hos-003",
    role: "home-health-coder",
    topic: "hospice-basics",
    level: "fresher",
    question: "Can R53.81 or R62.7 ever be the hospice principal diagnosis?",
    answer:
      "No. Neither has been allowed as the hospice principal diagnosis since 1 Oct 2014. Example: a referral describing general debility and weight loss still needs a real underlying terminal condition named as principal, not a symptom code. Common mistake: assuming a vague-sounding referral means a vague code is fine as principal. Fix: these two codes can still appear as additional diagnoses, just never as principal. Say this in the interview: 'R53.81 and R62.7 can be additional diagnoses, but not the principal diagnosis, since 1 Oct 2014.'",
    lookFor: [
      "correctly states neither code may be the principal diagnosis, since 1 Oct 2014",
      "clarifies they can still appear as additional diagnoses",
      "redirects toward finding the real underlying terminal condition instead",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "fundamentals" },
  },
  {
    id: "home-health-coder-hos-004",
    role: "home-health-coder",
    topic: "hospice-basics",
    level: "fresher",
    question: "What is HCS-H, and who offers it?",
    answer:
      "HCS-H is the hospice coding credential from BMSC, the Board of Medical Specialty Coding & Compliance. Example: a coder moving from home health into hospice coding would look specifically at HCS-H. That's the right one to pursue, not a general coding credential. Common mistake: assuming HCS-D, the home health credential, automatically covers hospice too. Fix: HCS-H is its own separate, hospice-specific credential, not an extension of HCS-D at all. Say this in the interview: 'HCS-H is BMSC's hospice-specific coding credential, separate from HCS-D.'",
    lookFor: [
      "correctly names HCS-H as BMSC's hospice coding credential",
      "distinguishes it from HCS-D (home health)",
      "doesn't conflate hospice and home health credentials",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "fundamentals" },
  },
  {
    id: "home-health-coder-hos-005",
    role: "home-health-coder",
    topic: "hospice-basics",
    level: "mid",
    question: "What happens if a hospice claim is submitted with an unacceptable principal diagnosis code?",
    answer:
      "It gets returned to the provider through an IOCE edit, not quietly processed and paid anyway. Example: a claim lands on CMS's current unacceptable-principal-dx list and bounces straight back unpaid. Common mistake: trying to memorize every single code on that list by heart. Fix: check the current CMS/MAC list directly, since it changes over time, CR 13882 updated it on 13 Mar 2025. Say this in the interview: 'I'd check the current CMS/MAC unacceptable-code list directly, rather than relying on memory, since it gets updated.'",
    lookFor: [
      "correctly states the claim is returned via an IOCE edit, not silently processed",
      "doesn't list specific additional unacceptable codes from memory",
      "recommends checking the current CMS/MAC list, citing it changes over time (CR 13882)",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "intermediate" },
  },
  {
    id: "home-health-coder-hos-006",
    role: "home-health-coder",
    topic: "hospice-basics",
    level: "mid",
    question: "What's a HOPE Update Visit (HUV), and why did HOPE add it?",
    answer:
      "An HUV is an extra assessment timepoint HOPE adds beyond what HIS had. Example: a patient whose condition changes partway through a long hospice stay gets reassessed at an HUV, not just at admission and discharge. Common mistake: treating HOPE as just a renamed version of HIS with no real content change. Fix: know HUVs are a genuine added timepoint, not a cosmetic rename. Say this in the interview: 'HOPE isn't just HIS renamed — it adds HOPE Update Visits as real extra assessment points.'",
    lookFor: [
      "correctly describes an HUV as an added assessment timepoint",
      "explains why mid-stay reassessment matters (condition can change)",
      "rejects treating HOPE as a cosmetic rename of HIS",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "intermediate" },
  },
  {
    id: "home-health-coder-hos-007",
    role: "home-health-coder",
    topic: "hospice-basics",
    level: "mid",
    question: "Why doesn't PDGM apply to hospice coding, the way it does in home health?",
    answer:
      "PDGM is a home health payment model, not a hospice one. Example: a coder moving between the two settings can't carry PDGM clinical-group thinking into hospice principal-diagnosis selection. Common mistake: trying to pick a hospice principal diagnosis based on which condition would 'group well' under PDGM logic. Fix: hospice principal diagnosis is about terminal-prognosis contribution, period, not grouping. Say this in the interview: 'PDGM is home health's payment model. Hospice principal diagnosis follows the terminal-prognosis test, not a grouping model.'",
    lookFor: [
      "correctly states PDGM is specific to home health, not hospice",
      "warns against importing PDGM clinical-group thinking into hospice coding",
      "reaffirms the terminal-prognosis test as hospice's real standard",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "intermediate" },
  },
  {
    id: "home-health-coder-hos-008",
    role: "home-health-coder",
    topic: "hospice-basics",
    level: "mid",
    question: "A referral lists a condition as 'related' to the terminal diagnosis without explaining why. What do you do?",
    answer:
      "Treat 'related' as a claim needing support, not a fact to simply code from directly. Example: a referral says kidney disease is 'related' to terminal heart failure, with no explanation of how that connection works. Common mistake: coding the relationship exactly as stated, without checking if the chart really supports it anywhere. Fix: query for the clinical reasoning behind the claimed relationship, before coding anything at all. Say this in the interview: 'An unexplained related-condition claim gets a query, not an automatic code.'",
    lookFor: [
      "treats an unexplained relationship claim as needing verification, not automatic acceptance",
      "gives a concrete example of a vague related-condition claim",
      "resolves via query for the underlying clinical reasoning",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "intermediate" },
  },
  {
    id: "home-health-coder-hos-009",
    role: "home-health-coder",
    topic: "hospice-basics",
    level: "senior",
    question: "A referral names a terminal cancer diagnosis, but the clearest, most detailed documentation in the chart is about a comorbid condition. How do you handle principal diagnosis selection?",
    answer:
      "Documentation detail alone doesn't decide principal diagnosis, terminal-prognosis contribution does. Example: detailed daily notes about managing a comorbid condition don't make it the principal diagnosis if the cancer is the real terminal condition. Common mistake: picking whichever condition has the most documentation to point to. Fix: ask which condition is most contributory to the terminal prognosis, regardless of which one is easier to document. Say this in the interview: 'More documentation doesn't mean more contributory. I'd still anchor principal diagnosis on terminal-prognosis contribution.'",
    lookFor: [
      "rejects documentation volume as the deciding factor for principal diagnosis",
      "reaffirms terminal-prognosis contribution as the real test",
      "gives a concrete example separating documentation detail from clinical significance",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "advanced" },
  },
  {
    id: "home-health-coder-hos-010",
    role: "home-health-coder",
    topic: "hospice-basics",
    level: "senior",
    question: "Why would CMS keep updating the unacceptable hospice principal-diagnosis list over time, like it did with CR 13882?",
    answer:
      "Because coding patterns and emerging misuse keep shifting, so a static list would stop working. Example: a code that looked acceptable years ago might later show up as a pattern of inappropriately vague principal-diagnosis coding. Common mistake: treating a list update as a one-time event instead of an ongoing maintenance process. Fix: build a habit of checking the current list at each review cycle, not just once. Say this in the interview: 'I'd treat this list as something that changes, and build a habit of re-checking it, not something to memorize once.'",
    lookFor: [
      "explains the list changes because coding patterns and misuse evolve",
      "treats list updates as ongoing maintenance, not a one-time event",
      "proposes a habit of periodic re-checking rather than memorizing a snapshot",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "advanced" },
  },
  {
    id: "home-health-coder-hos-011",
    role: "home-health-coder",
    topic: "hospice-basics",
    level: "senior",
    question: "How would you train a new hospice coder on 'most contributory to the terminal prognosis' without handing them a rigid checklist?",
    answer:
      "Teach the question, not a formula. Ask this: would the terminal trajectory look different without this condition present? Example: walk through real, de-identified cases where the obvious-looking condition wasn't really the principal one. Common mistake: giving a new coder a list of 'always pick this condition type' rules. Those rules don't hold up on real charts. Fix: build judgment through real case review, not a shortcut rule. Say this in the interview: 'I'd teach the underlying question, then build judgment through real case review.' A shortcut rule just breaks on edge cases.",
    lookFor: [
      "frames the teaching around the underlying question (would the trajectory look different without this condition)",
      "proposes real case review over a rigid rule list",
      "explains why a shortcut rule would break on real edge cases",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "advanced" },
  },
  {
    id: "home-health-coder-hos-012",
    role: "home-health-coder",
    topic: "hospice-basics",
    level: "senior",
    question: "A referral lists R53.81 as the primary reason for hospice. How do you handle this?",
    answer:
      "R53.81 can't be the principal diagnosis, so this referral needs a real underlying condition identified before coding. Example: 'general debility' on a referral usually has a real diagnosis behind it, like a terminal organ disease, that just wasn't named clearly. Common mistake: coding R53.81 as principal because that's literally what the referral says. Fix: query for the real underlying terminal condition driving the referral. Say this in the interview: 'R53.81 is not an allowed principal diagnosis. I'd query for the real terminal condition behind a referral like this.'",
    lookFor: [
      "correctly states R53.81 cannot be coded as principal",
      "explains a vague referral usually has a real underlying condition to uncover",
      "resolves via query for the actual terminal condition",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "advanced" },
  },

  // ───────────────────────── terminology-anatomy-pharm (10: 4 fresher, 4 mid, 2 senior) ─────────────────────────
  {
    id: "home-health-coder-tap-001",
    role: "home-health-coder",
    topic: "terminology-anatomy-pharm",
    level: "fresher",
    question: "What's the difference between the suffix '-ectomy' and '-ostomy', and why does mixing them up matter?",
    answer:
      "'-ectomy' means surgical removal. '-ostomy' means creating an opening. Example: a colectomy removes part of the colon, while a colostomy creates an opening from the colon to the skin, two very different procedures. Common mistake: treating the two suffixes as interchangeable because they sound alike and both involve the colon. Fix: read what the procedure really did, not just the word's first few letters. Say this in the interview: 'I read what the procedure really did, not just the suffix sound-alike.'",
    lookFor: [
      "correctly defines '-ectomy' as removal and '-ostomy' as creating an opening",
      "gives a concrete example pair (colectomy vs colostomy)",
      "warns against relying on sound-alike similarity between the two suffixes",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "fundamentals" },
  },
  {
    id: "home-health-coder-tap-002",
    role: "home-health-coder",
    topic: "terminology-anatomy-pharm",
    level: "fresher",
    question: "Why does a chart need to say 'bilateral' or 'unilateral,' rather than just naming the condition?",
    answer:
      "Laterality changes the code itself, not just the clinical picture around it. Example: a right knee replacement and a bilateral knee replacement are two different coding situations, not one shared code. Common mistake: assuming 'knee replacement' alone is specific enough to code, without checking for laterality first. Fix: always check whether a side, or both sides, is documented before finalizing a code. Say this in the interview: 'Laterality isn't a detail, it's part of the code itself. I check for it every time.'",
    lookFor: [
      "explains laterality changes the real code, not just clinical detail",
      "gives a concrete example (unilateral vs bilateral knee replacement)",
      "commits to checking for laterality before finalizing any code",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "fundamentals" },
  },
  {
    id: "home-health-coder-tap-003",
    role: "home-health-coder",
    topic: "terminology-anatomy-pharm",
    level: "fresher",
    question: "Why would 'dominant' versus 'non-dominant' hand or side matter for a coder, beyond just clinical interest?",
    answer:
      "Dominance applies to specific neurological code categories, not injury codes at all. Example: hemiplegia/hemiparesis (G81), other paralytic syndromes like monoplegia (G83), and cerebrovascular-disease sequelae (I69) all ask for dominant versus non-dominant side. Common mistake: assuming injury codes need dominance too, when injury codes use laterality, left or right, only. Fix: check whether the category is one of these specific neurological ones. Each one has its own default rule for when dominance isn't documented. Say this in the interview: 'Dominance is specific to categories like G81, G83, and I69, each with a default when it's not documented. Injury codes just need laterality.'",
    lookFor: [
      "correctly names the specific categories dominance applies to (G81, G83, I69), not injury codes",
      "states injury codes use laterality only, not a dominant/non-dominant distinction",
      "notes each category has its own default rule for when dominance isn't documented",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "fundamentals" },
  },
  {
    id: "home-health-coder-tap-004",
    role: "home-health-coder",
    topic: "terminology-anatomy-pharm",
    level: "fresher",
    question: "A chart lists furosemide on the medication list. Can you code heart failure from that alone?",
    answer:
      "No. A drug name tells you what's being treated, not the diagnosis itself. Example: furosemide treats fluid overload, which shows up in heart failure, kidney disease, and other conditions too. Common mistake: coding the most common condition a drug is linked to, without the condition being documented anywhere. Fix: query the physician for the real, documented condition the drug is treating. Say this in the interview: 'A medication is a clue, not a diagnosis. I always query for the real condition.'",
    lookFor: [
      "correctly states a drug alone cannot support a diagnosis code",
      "names furosemide's link to more than one possible condition, not just heart failure",
      "resolves via a physician query",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "fundamentals" },
  },
  {
    id: "home-health-coder-tap-005",
    role: "home-health-coder",
    topic: "terminology-anatomy-pharm",
    level: "mid",
    question: "A chart lists an anticoagulant, like warfarin or apixaban, with no condition coded that would explain it. What do you do?",
    answer:
      "Treat it the same as any other drug-without-a-diagnosis gap, and query instead of guessing. Example: an anticoagulant could be treating atrial fibrillation, a prior blood clot, or a mechanical heart valve, among other real possibilities. Common mistake: picking the most statistically common reason and coding that condition directly, without confirming it. Fix: ask the physician which condition the anticoagulant is really for, before coding anything. Say this in the interview: 'Several real conditions could explain an anticoagulant. I query instead of guessing the most likely one.'",
    lookFor: [
      "treats this as the same drug-without-diagnosis gap pattern seen elsewhere",
      "names more than one real condition an anticoagulant could be treating",
      "resolves via query, not picking the statistically likely condition",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "intermediate" },
  },
  {
    id: "home-health-coder-tap-006",
    role: "home-health-coder",
    topic: "terminology-anatomy-pharm",
    level: "mid",
    question: "A chart lists levothyroxine, but no thyroid condition is coded anywhere. What's the right move?",
    answer:
      "Query for the specific thyroid condition, since levothyroxine alone doesn't name one. Example: it could be treating hypothyroidism, or managing thyroid levels after a thyroidectomy, which are two different coding situations. Common mistake: defaulting to 'hypothyroidism, unspecified' because it's the most common reason for this drug. Fix: ask the physician which specific condition is being managed before coding anything. Say this in the interview: 'I don't default to the common case. I query for the specific condition behind the medication.'",
    lookFor: [
      "states levothyroxine alone doesn't name a specific condition to code",
      "names more than one real possibility (hypothyroidism vs post-thyroidectomy management)",
      "resolves via query rather than defaulting to the most common case",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "intermediate" },
  },
  {
    id: "home-health-coder-tap-007",
    role: "home-health-coder",
    topic: "terminology-anatomy-pharm",
    level: "mid",
    question: "What's the difference between 'proximal' and 'distal,' and why does it matter for a wound or fracture code?",
    answer:
      "Proximal means closer to the body's trunk. Distal means farther from it. Example: a proximal tibia fracture and a distal tibia fracture are two different, more specific codes. Neither one is just a general 'tibia fracture' code. Common mistake: coding 'tibia fracture' without checking which end is really documented in the note. Fix: always look for proximal or distal in the note before finalizing the code's specificity. Say this in the interview: 'Proximal and distal change which specific code applies. I check for it every time.'",
    lookFor: [
      "correctly defines proximal (closer to trunk) and distal (farther from trunk)",
      "gives a concrete example where the two produce different, more specific codes",
      "commits to checking for this detail before finalizing specificity",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "intermediate" },
  },
  {
    id: "home-health-coder-tap-008",
    role: "home-health-coder",
    topic: "terminology-anatomy-pharm",
    level: "mid",
    question: "A chart describes a condition as 'idiopathic.' Does that change how you code it?",
    answer:
      "It can. 'Idiopathic' sometimes names its own specific code, so never assume it's just a side note on the main condition. Example: J84.112, idiopathic pulmonary fibrosis, is its own distinct code, not the general pulmonary fibrosis code with 'idiopathic' noted separately. Common mistake: assuming 'idiopathic' only ever means the cause is unknown, and the base condition codes as usual. Fix: check the Index for an 'idiopathic' entry under that condition before coding the general version. Say this in the interview: 'I check the Index for idiopathic first. Sometimes it's its own code, like J84.112, not just a cause-unknown note.'",
    lookFor: [
      "correctly states idiopathic can name its own specific code, not just a cause-unknown note",
      "gives a concrete example (J84.112, idiopathic pulmonary fibrosis, as its own distinct code)",
      "commits to checking the Index for an 'idiopathic' entry rather than assuming",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "intermediate" },
  },
  {
    id: "home-health-coder-tap-009",
    role: "home-health-coder",
    topic: "terminology-anatomy-pharm",
    level: "senior",
    question: "A chart lists five medications, and three of them imply conditions that aren't coded anywhere. How do you triage the queries instead of sending five separate ones?",
    answer:
      "Group related gaps into one clear, organized query instead of firing off several small ones. Example: list all three medication-condition gaps together in a single message, each named plainly, rather than interrupting the physician three separate times. Common mistake: sending queries one at a time as each gap is noticed, which wastes the physician's attention. Fix: batch genuine gaps from the same chart review into one organized query. Say this in the interview: 'I'd batch real gaps from one chart review into a single, organized query, not several small interruptions.'",
    lookFor: [
      "proposes batching multiple genuine gaps into one organized query",
      "explains why sending several small queries wastes the physician's attention",
      "keeps each gap named plainly within the batched query, not vague",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "advanced" },
  },
  {
    id: "home-health-coder-tap-010",
    role: "home-health-coder",
    topic: "terminology-anatomy-pharm",
    level: "senior",
    question: "How do you train a new coder to treat 'drug does not equal diagnosis' as a reflex, not a rule they have to consciously recall every time?",
    answer:
      "Build it into their real chart-review habit, not a fact they memorize separately. Example: have them scan the medication list first, before touching the diagnosis list, and name what each drug could imply. Common mistake: teaching the rule once, then expecting it to apply itself under real caseload pressure. Fix: practice it repeatedly on real, de-identified charts until checking medications against diagnoses becomes automatic. Say this in the interview: 'I'd build this into their chart-review order itself, so it becomes automatic, not something they have to remember to apply.'",
    lookFor: [
      "proposes building the check into the real chart-review workflow, not a separate memorized rule",
      "gives a concrete workflow change (scan medications before the diagnosis list)",
      "explains why repeated practice, not a one-time lesson, makes it automatic",
    ],
    lesson: { academy: "healthcare", technology: "coding-guidelines", section: "advanced" },
  },

  // ───────────────────────── emr-tools (5: 2 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "home-health-coder-emr-001",
    role: "home-health-coder",
    topic: "emr-tools",
    level: "fresher",
    question: "What's a coding queue, and why does it matter for a coder's day-to-day workflow?",
    answer:
      "It's the list of charts waiting for a coder to work on, usually sorted by priority or due date. Example: WellSky, HCHB, MatrixCare, and Axxess are vendor names for systems that manage a queue like this. This track makes no feature claim about any one of them. Common mistake: working charts in whatever order they appear, instead of checking which ones are time-sensitive. Fix: check priority or due date before picking the next chart. Say this in the interview: 'I'd work the queue by priority and due date, not just top to bottom.'",
    lookFor: [
      "correctly describes a coding queue as a prioritized list of pending charts",
      "names vendor examples only as names, with no feature claim about any one of them",
      "commits to working by priority/due date, not just queue order",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-emr-002",
    role: "home-health-coder",
    topic: "emr-tools",
    level: "fresher",
    question: "What does it mean for an episode to be 'locked,' and why would a coder ever need it unlocked again?",
    answer:
      "Locked means the coding is finalized and billing can proceed from it. Example: an episode locks after coding is done, but a late query response might reveal a real correction is needed. Common mistake: treating a lock as permanent and impossible to revisit. Fix: know your system's real unlock process, and use it only for a genuine, documented correction, not a casual re-check. Say this in the interview: 'A lock means finalized, not unchangeable. I'd only reopen it for a real, documented reason.'",
    lookFor: [
      "correctly describes a lock as marking coding finalized for billing",
      "gives a concrete reason an unlock might be really needed (a late query correction)",
      "insists an unlock needs a real, documented reason, not casual re-checking",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-emr-003",
    role: "home-health-coder",
    topic: "emr-tools",
    level: "mid",
    question: "Why track documentation queries separately from the chart itself, instead of just noting them in a visit note?",
    answer:
      "A separate query log shows what was asked, when, and whether it was ever answered, which a scattered visit-note mention can't reliably show. Example: a query tracker flags an unanswered query after a set number of days, so it doesn't silently fall through. Common mistake: relying on memory or a scattered note to know which queries are still open. Fix: use the system's real query-tracking feature, not an informal workaround. Say this in the interview: 'I'd track queries in the real tracker, so nothing open gets forgotten.'",
    lookFor: [
      "explains a query log shows status (asked/answered) a scattered note can't reliably show",
      "names the real risk of relying on memory for open queries",
      "commits to using the system's real tracking feature, not an informal workaround",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-emr-004",
    role: "home-health-coder",
    topic: "emr-tools",
    level: "mid",
    question: "What's an audit trail, and why should a coder care about it personally, not just as an abstract compliance idea?",
    answer:
      "It's a record of who changed what, and when, inside a chart or coding system. Example: if a code changes after a query response, the audit trail shows exactly who made that change and why. Common mistake: treating the audit trail as something only QA or compliance ever looks at. Fix: remember it protects the coder too, by showing their own work was done correctly and on time. Say this in the interview: 'An audit trail isn't just for compliance to check. It's also what shows my own work was done right.'",
    lookFor: [
      "correctly describes an audit trail as a record of who changed what, and when",
      "explains why a coder personally benefits from it, not just compliance",
      "gives a concrete example (a post-query code change being traceable)",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-emr-005",
    role: "home-health-coder",
    topic: "emr-tools",
    level: "senior",
    question: "An audit trail shows an episode was unlocked and re-coded after the fact, with no note explaining why. What's the real concern, and how would you handle it?",
    answer:
      "An unexplained unlock-and-recode looks exactly like an undocumented change, even if the reason was perfectly legitimate. Example: a real, valid correction with no note attached is indistinguishable from an unexplained one during a later review. Common mistake: assuming the change speaks for itself because the coder knows why they made it. Fix: require a short note on every unlock explaining the reason, as a standing team habit. Say this in the interview: 'I'd treat an undocumented unlock as a real gap'. Then I'd push for a short required note on every one, going forward.",
    lookFor: [
      "explains an undocumented change is indistinguishable from an unexplained one on review",
      "doesn't assume the coder's own memory of the reason is sufficient",
      "proposes requiring a short note on every unlock as a standing team practice",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },

  // ───────────────────────── screening-call (8: 4 fresher, 3 mid, 1 senior) ─────────────────────────
  {
    id: "home-health-coder-scr-001",
    role: "home-health-coder",
    topic: "screening-call",
    level: "fresher",
    question: "What's your notice period, and could you start sooner if we needed you to?",
    answer:
      "Give the real number, and say plainly whether it's flexible at all. Example: 'My notice period is 30 days'. Add that you could discuss handing over early if that helps. Common mistake: being vague, like saying 'not too long,' which sounds evasive rather than honest and direct. Fix: state the real number first, then add any flexibility right after it, in one short line. Say this in the interview: give the exact period, then one sentence on flexibility, nothing more than that.",
    redFlags: ["gives a vague, non-numeric answer instead of the real notice period"],
    lookFor: [
      "gives a direct, specific answer rather than a vague one",
      "states flexibility honestly rather than over-promising",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-scr-002",
    role: "home-health-coder",
    topic: "screening-call",
    level: "fresher",
    question: "Are you comfortable working US shift hours, including night shift if required?",
    answer:
      "Answer honestly about your real limits, instead of agreeing to whatever sounds like the easy answer. Example: 'I can work evening shifts reliably.' Night shift would need some real adjustment on your end, but say you're open to discussing it further. Common mistake: agreeing to any shift without thinking it through first, then struggling badly once hired. Fix: be specific about what you can really sustain long-term, not just what sounds agreeable right now in the moment. Say this in the interview: name your real, sustainable availability clearly and directly.",
    redFlags: ["agrees to any shift without reflecting on whether it's really sustainable"],
    lookFor: [
      "gives an honest, specific answer about sustainable shift availability",
      "doesn't over-promise just to sound agreeable",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-scr-003",
    role: "home-health-coder",
    topic: "screening-call",
    level: "fresher",
    question: "Do you have a private, HIPAA-appropriate space to work from home?",
    answer:
      "Describe the real setup: a private room, a door that closes, and no one else able to see the screen. Example: 'I work from a separate room with a door'. State plainly that no one else has access to your system during work hours. Common mistake: saying 'yes' without describing anything concrete, which sounds unverified and vague to an interviewer. Fix: describe the real physical setup in one or two short sentences, with no hand-waving. Say this in the interview: describe privacy, the door, and screen visibility, in plain terms.",
    redFlags: ["gives a bare 'yes' with no concrete description of the real setup"],
    lookFor: [
      "describes a concrete, private physical setup, not just a yes/no",
      "addresses screen visibility and who else has access",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-scr-004",
    role: "home-health-coder",
    topic: "screening-call",
    level: "fresher",
    question: "Is your coding certification current, and when does it expire?",
    answer:
      "State the certification name and the real expiry date, or say plainly if it's still in progress. Example: 'My certification is current through next year.' Add that you renew it annually, and that you track the date yourself without being reminded. Common mistake: being unsure of your own expiry date when asked this directly in an interview. Fix: know this date cold, since it's a basic, easy credibility check for any interviewer to run. Say this in the interview: name the certification and the exact status, confidently and without hesitation.",
    redFlags: ["doesn't know their own certification's current status or expiry date"],
    lookFor: [
      "states the certification name and real status/expiry confidently",
      "doesn't hesitate or guess about their own credential status",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "fundamentals" },
  },
  {
    id: "home-health-coder-scr-005",
    role: "home-health-coder",
    topic: "screening-call",
    level: "mid",
    question: "What's your typical daily chart volume, and can you meet a productivity target?",
    answer:
      "Give your real recent volume, and ask what the target really is before agreeing to meet it blindly. Example: 'I've been averaging around 20 charts a day at my current accuracy level. What's the target here, and how is accuracy weighted?' Common mistake: promising a number you've never really hit, just to sound capable. Fix: state your real number, and ask about the target's real definition before committing. Say this in the interview: give your real volume, then ask a clarifying question back.",
    redFlags: ["promises a productivity number they haven't really demonstrated before"],
    lookFor: [
      "states a real, demonstrated volume rather than an aspirational guess",
      "asks a clarifying question about the target's own definition",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-scr-006",
    role: "home-health-coder",
    topic: "screening-call",
    level: "mid",
    question: "Why home health coding, rather than inpatient or outpatient coding?",
    answer:
      "Give a real, specific reason, not a generic 'I like coding' answer. Example: 'I like that home health coding ties directly into PDGM and OASIS'. Add that sequencing judgment really matters here, not just a simple code lookup. Common mistake: giving an answer that would apply equally to any coding job, showing no real research into this setting. Fix: name something real about home health that interests you personally. Say this in the interview: name one concrete thing about home health coding, not a generic line.",
    redFlags: ["gives a generic answer that would fit any coding specialty equally"],
    lookFor: [
      "names something specific to home health, not a generic coding answer",
      "shows real familiarity with what makes this setting distinct",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-scr-007",
    role: "home-health-coder",
    topic: "screening-call",
    level: "mid",
    question: "Walk me through your coding experience so far.",
    answer:
      "Give a short, chronological summary: where, how long, what you really coded day to day. Example: '2 years at an agency coding wound care and chronic disease charts'. Add the next real step too: 6 months in a QA-support role reviewing others' charts. Common mistake: a long, unstructured answer that wanders without a clear timeline anyone can follow. Fix: keep it to roles, duration, and real responsibilities, in order, nothing extra. Say this in the interview: give a tight, chronological summary in well under a minute.",
    redFlags: ["gives a long, unstructured answer with no clear timeline"],
    lookFor: [
      "gives a tight, chronological summary of real experience",
      "names concrete responsibilities, not vague descriptions",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-scr-008",
    role: "home-health-coder",
    topic: "screening-call",
    level: "senior",
    question: "What are your salary expectations?",
    answer:
      "Give a real range you'd accept, based on your own research, not a specific number pulled from nowhere. Example: 'Based on what I've seen for this role, I'm looking at a range'. Add that you'd be glad to discuss it once you understand the full package offered. Common mistake: naming one exact figure with no flexibility, or dodging the question entirely instead of answering. Fix: give a reasoned range, and stay open to discussing the full package, not just the base number. Say this in the interview: give a reasoned range, tied to your own research, not a blind guess.",
    redFlags: ["dodges the question entirely, or gives one rigid number with zero flexibility"],
    lookFor: [
      "gives a reasoned range rather than a rigid single figure or a dodge",
      "ties the range to real research, not an arbitrary guess",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },

  // ───────────────────────── managerial-round (6: 2 mid, 4 senior) ─────────────────────────
  {
    id: "home-health-coder-mgr-001",
    role: "home-health-coder",
    topic: "managerial-round",
    level: "mid",
    question: "Your last audit score came back below 95%. How do you explain this to your manager?",
    answer:
      "Own the result, name the real pattern behind it, and state the concrete fix already underway. Example: 'Most of the misses were specificity gaps on wound codes'. Add what you changed already: double-checking laterality and stage before submitting every wound chart. Common mistake: blaming the charts, the training, or bad luck instead of naming a real pattern. Fix: identify the real error category and a specific habit change. Don't offer a vague promise to just 'be more careful'. Say this in the interview: name the real pattern and one concrete habit change already in motion.",
    lookFor: [
      "owns the result without blaming external factors",
      "names a real, specific error pattern rather than staying vague",
      "states a concrete, already-started fix, not a vague promise",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-mgr-002",
    role: "home-health-coder",
    topic: "managerial-round",
    level: "mid",
    question: "You disagree with a QA finding on your chart. How do you raise it?",
    answer:
      "Raise it with the specific documentation that supports your read, not just a feeling that you were right. Example: 'I'd like to walk through this one.' Point out that the visit note on page 2 documents the stage differently than the finding states. Common mistake: arguing on tone or seniority instead of pointing to the real chart. Fix: cite the exact documentation line, and stay open to being wrong once it's reviewed together. Say this in the interview: cite the specific documentation, and stay open to the outcome either way.",
    lookFor: [
      "raises the disagreement with specific documentation, not just a feeling",
      "stays open to being wrong rather than arguing on tone alone",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "intermediate" },
  },
  {
    id: "home-health-coder-mgr-003",
    role: "home-health-coder",
    topic: "managerial-round",
    level: "senior",
    question: "You missed your turnaround-time (TAT) target for three charts this week. How do you handle this with your manager?",
    answer:
      "Report it proactively, with the real reason, before it's noticed and raised to you first. Example: 'Three charts ran over TAT because each needed a documentation query that took longer than usual to resolve. Here's what I did to flag them early.' Common mistake: hoping it goes unnoticed, or waiting for the manager to bring it up. Fix: report misses proactively with the real cause, and show what you did in the moment. Say this in the interview: report proactively, name the real cause, show the action already taken.",
    lookFor: [
      "reports the miss proactively rather than waiting to be asked",
      "names the real cause rather than a vague excuse",
      "shows a concrete action already taken in response",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },
  {
    id: "home-health-coder-mgr-004",
    role: "home-health-coder",
    topic: "managerial-round",
    level: "senior",
    question: "How would you train a new coder who keeps making the same specificity mistake, after already explaining the rule once?",
    answer:
      "Figure out if it's a knowledge gap or a workflow gap before re-explaining the same rule again. Example: say they understand the rule but forget to apply it under pressure. Then add a checklist step, instead of just repeating the lecture. Common mistake: assuming a repeated mistake always means the explanation needs to be louder or longer. Fix: diagnose which kind of gap it really is, then apply the matching fix for that gap. Say this in the interview: diagnose the real gap type first, then apply the matching fix, not a repeat lecture.",
    lookFor: [
      "distinguishes a knowledge gap from a workflow gap before choosing a fix",
      "proposes a structural fix (checklist) for a workflow gap, not just re-explaining",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },
  {
    id: "home-health-coder-mgr-005",
    role: "home-health-coder",
    topic: "managerial-round",
    level: "senior",
    question: "A referral source keeps sending incomplete documentation, and it's affecting your whole team's TAT. How do you escalate this?",
    answer:
      "Bring the pattern with real, specific examples, not a general complaint about one referral source. Example: '6 of 10 referrals from this source, over the last two weeks, were missing the face-to-face encounter note'. Bring the real list along with that number. Common mistake: escalating with a vague impression instead of counted, specific instances from real charts. Fix: track the real pattern first, then escalate it with numbers and examples attached. Say this in the interview: bring counted, specific examples, not a general impression of the problem.",
    lookFor: [
      "escalates with specific, counted examples rather than a vague complaint",
      "tracks the real pattern before raising it, not just a one-off impression",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },
  {
    id: "home-health-coder-mgr-006",
    role: "home-health-coder",
    topic: "managerial-round",
    level: "senior",
    question: "How would you handle a documentation issue that affects multiple already-submitted claims, not just one chart?",
    answer:
      "Treat it as a pattern needing a systemic fix, not a chart-by-chart correction done quietly one at a time. Example: 'I'd identify every affected claim first.' Then flag the pattern to your manager and compliance, and work through corrections together, not alone. Common mistake: quietly fixing charts one by one without ever naming the broader pattern to anyone. Fix: surface the pattern immediately, then correct systematically with the right people involved. Say this in the interview: name the pattern immediately, involve the right people, then correct systematically from there.",
    lookFor: [
      "treats a multi-claim issue as a pattern needing a systemic response",
      "surfaces the pattern to the right people rather than quietly self-correcting",
      "proposes a systematic correction process, not ad hoc fixes",
    ],
    lesson: { academy: "healthcare", technology: "home-health-coding", section: "advanced" },
  },
];
