import sys
sys.path.insert(0, '/home/claude/prep/build')
from h import qa

WORKFLOW = """
<p>This guide is for a home health coder / OASIS and Plan of Care (POC) reviewer working for US home health agencies from India. It is practical: first how the work flows, then what to check in OASIS and the POC, the coding rules that come up every day, <b>10 practice charts with answer keys</b>, interview questions and a scored mock test.</p>
<h3>How one chart moves through a coding team</h3>
<div class="scroll"><table class="t"><tr><th>Step</th><th>Who</th><th>What happens</th></tr>
<tr><td>1. Referral</td><td>Agency intake</td><td>Referral packet arrives: physician order, discharge summary, H&amp;P, medication list, face-to-face (F2F) note.</td></tr>
<tr><td>2. SOC visit</td><td>RN or therapist (US)</td><td>Start-of-care visit; clinician completes the comprehensive assessment and OASIS.</td></tr>
<tr><td>3. Coding</td><td><b>Coder</b></td><td>Reads all documents, assigns and sequences ICD-10-CM codes (M1021 primary, M1023 others), lists codes for the POC.</td></tr>
<tr><td>4. OASIS review</td><td><b>Coder / OASIS reviewer</b></td><td>Checks OASIS answers agree with each other and with the notes; sends findings to the clinician. Only the clinician changes assessment answers.</td></tr>
<tr><td>5. POC review</td><td><b>Coder / POC reviewer</b></td><td>Checks the CMS-485 Plan of Care against OASIS, orders and medications.</td></tr>
<tr><td>6. Query</td><td>Coder → clinician / physician</td><td>If documentation conflicts or is unclear, raise a compliant (non-leading) query and wait.</td></tr>
<tr><td>7. QA</td><td>QA reviewer</td><td>Audits a sample or all charts; returns errors with reasons.</td></tr>
<tr><td>8. Lock / bill</td><td>Agency</td><td>Corrections done, POC signed, claim goes out. PDGM payment uses the codes and OASIS functional items.</td></tr></table></div>
<h3>Numbers that run the job (what QA and managers track)</h3>
<ul><li><b>Accuracy %</b> – usually measured per code or per chart (primary diagnosis errors weigh most).</li>
<li><b>Productivity</b> – charts per day by type (SOC/ROC/Recert take longer than visit coding).</li>
<li><b>TAT</b> – hours from chart assignment to completion; agencies often want SOC charts within 24–48 hours.</li>
<li><b>Query rate and return rate</b> – how often charts go back.</li></ul>
<p class="small">Practice charts below are fictional. Rule references point to the ICD-10-CM Official Guidelines (FY 2027), the CMS OASIS-E2 Guidance Manual (effective 1 April 2026) and 42 CFR Part 484. Always confirm against the current books at work.</p>
"""

OASIS = """
<h3>OASIS in one page</h3>
<p>OASIS (Outcome and Assessment Information Set) is the standard assessment Medicare-certified home health agencies collect on adult skilled patients. The current version is <b>OASIS-E2, effective 1 April 2026</b>. The version used depends on M0090 (date the assessment was completed).</p>
<div class="scroll"><table class="t"><tr><th>Time point (M0100)</th><th>When (42 CFR 484.55)</th></tr>
<tr><td>Start of Care (SOC)</td><td>Initial assessment visit within 48 hours of referral or return home, or on the ordered SOC date; comprehensive assessment no later than 5 calendar days after SOC.</td></tr>
<tr><td>Resumption of Care (ROC)</td><td>Within 48 hours of return home after an inpatient stay of 24 hours or more (not for diagnostic tests only), or on the ordered ROC date.</td></tr>
<tr><td>Recertification (follow-up)</td><td>Last 5 days of every 60 days from SOC (days 56–60).</td></tr>
<tr><td>Other follow-up</td><td>Major decline or improvement in condition.</td></tr>
<tr><td>Transfer / Death at home / Discharge</td><td>At the event (transfer to inpatient facility, death, discharge).</td></tr></table></div>
<h3>Sections a coder must know</h3>
<div class="scroll"><table class="t"><tr><th>Section</th><th>Examples</th><th>Why the coder cares</th></tr>
<tr><td>A – Administrative</td><td>M0100 reason for assessment, A1110 language, A1255 transportation (new in E2)</td><td>Right time point; SDOH items</td></tr>
<tr><td>B – Hearing, speech, vision</td><td>B0200, B1000, B1300 health literacy</td><td>B1300 can support Z55.6</td></tr>
<tr><td>C – Cognitive patterns</td><td>C0100–C0500 BIMS, C1310 delirium</td><td>Must agree with dementia / cognitive diagnoses</td></tr>
<tr><td>D – Mood</td><td>D0150 PHQ, D0700 social isolation</td><td>Depression codes need a provider diagnosis, not just a PHQ score</td></tr>
<tr><td>GG – Functional abilities</td><td>GG0130 self-care, GG0170 mobility</td><td>Quality measures; must be consistent with M1800–M1860</td></tr>
<tr><td>J – Health conditions</td><td>J0510–J0530 pain, J1800/J1900 falls, M1400 dyspnea</td><td>Falls → Z91.81 history of falling when documented</td></tr>
<tr><td>K – Swallowing / nutrition</td><td>K0520 nutritional approaches (tube feeding, therapeutic diet)</td><td>Must match dysphagia codes and POC diet orders</td></tr>
<tr><td>M – Diagnoses, skin, ADLs</td><td>M1021 primary, M1023 other diagnoses, M1028 active diagnoses (PVD/PAD, diabetes), M1033 risk of hospitalization, M1311 pressure ulcers, M1800–M1860 ADLs</td><td>The coder's main section; PDGM functional score uses M1800–M1860 + M1033</td></tr>
<tr><td>N – Medications</td><td>N0415 high-risk drug classes</td><td>Anticoagulant / insulin / hypoglycemic → Z79.- codes must match</td></tr>
<tr><td>O – Special treatments</td><td>O0110 (oxygen, IV, dialysis, wound care…)</td><td>Oxygen → Z99.81; dialysis → Z99.2; must agree with POC orders</td></tr></table></div>
<h3>What changed in OASIS-E2 (1 April 2026)</h3>
<ul><li>A1250 Transportation removed; <b>A1255 Transportation</b> added (SOC/ROC).</li>
<li>B0200 Hearing, B1000 Vision and A1110 Language added at ROC.</li>
<li>M0069 Gender replaced by <b>A0810 Sex</b> at SOC.</li>
<li>O0350 COVID-19 vaccination removed.</li>
<li>J1900 Number of falls response wording updated.</li></ul>
<h3>PDGM in one page</h3>
<ul><li>Payment unit: <b>30-day period</b>; certification period still 60 days.</li>
<li>Five factors: admission source (community / institutional), timing (early = first 30-day period, late = later), <b>clinical group</b> from the primary diagnosis (12 groups such as MMTA, Neuro rehab, Wounds, Musculoskeletal rehab), <b>functional impairment level</b> (low/medium/high from M1800–M1860 and M1033 points), and <b>comorbidity adjustment</b> (none/low/high from secondary diagnoses).</li>
<li>Some codes are <b>not acceptable as primary</b> (most symptom R-codes, manifestation codes, many Z codes): the claim is returned. Points and thresholds are updated every year in the CMS final rule – don't memorise numbers, know the logic.</li>
<li>LUPA: if visits in a 30-day period are below the threshold for its group, the agency is paid per visit instead.</li></ul>
<h3>Golden rules for OASIS review</h3>
<ol><li>The coder <b>never changes the clinician's assessment answers</b>. Send the finding; the assessing clinician decides and corrects.</li>
<li>Check consistency, not just completeness: diagnosis ↔ meds ↔ M1028 ↔ N0415 ↔ O0110 ↔ wound items ↔ POC.</li>
<li>ADL items (M1800–M1860) describe <b>ability</b> on the day of assessment, not willingness or what the patient did.</li>
<li>Write the finding so a nurse can act on it in 30 seconds: item, what it says, what the notes say, question.</li></ol>
"""

POC = """
<h3>Plan of Care (CMS-485) – what it must contain</h3>
<p>42 CFR 484.60(a)(2) says the individualized plan of care must include: all pertinent diagnoses; mental, psychosocial and cognitive status; types of services, supplies and equipment; frequency and duration of visits; prognosis; rehabilitation potential; functional limitations; activities permitted; nutritional requirements; all medications and treatments; safety measures; hospitalization-risk interventions; patient and caregiver education; measurable outcomes and goals; information related to advance directives; and any other items the HHA or physician includes. All orders, including verbal orders, must be in the plan of care.</p>
<h3>The CMS-485 boxes a reviewer checks (Locators 10–22)</h3>
<div class="scroll"><table class="t"><tr><th>Locator</th><th>Content</th><th>Typical error</th></tr>
<tr><td>10</td><td>Medications: dose, frequency, route (N = new, C = changed)</td><td>Drug on the discharge list missing; no route; PRN without reason</td></tr>
<tr><td>11</td><td>Principal diagnosis (ICD-10-CM)</td><td>Different from OASIS M1021</td></tr>
<tr><td>12</td><td>Surgical procedure</td><td>Joint replacement / ORIF not listed</td></tr>
<tr><td>13</td><td>Other pertinent diagnoses</td><td>Order differs from M1023; diagnoses with no treatment or impact listed</td></tr>
<tr><td>14</td><td>DME and supplies</td><td>OASIS says walker, POC has none; oxygen not listed</td></tr>
<tr><td>15</td><td>Safety measures</td><td>Fall precautions missing for a fall-risk patient; anticoagulant bleeding precautions missing</td></tr>
<tr><td>16</td><td>Nutritional requirements</td><td>Diabetic / renal / fluid restriction not stated</td></tr>
<tr><td>17</td><td>Allergies</td><td>Blank instead of "NKDA"; allergy on referral missing</td></tr>
<tr><td>18A / 18B</td><td>Functional limitations / activities permitted</td><td>Do not match OASIS ADLs (e.g. "independent" but OASIS needs assistance)</td></tr>
<tr><td>19</td><td>Mental status</td><td>"Oriented" when OASIS cognition shows impairment</td></tr>
<tr><td>20</td><td>Prognosis</td><td>Blank</td></tr>
<tr><td>21</td><td>Orders for disciplines and treatments</td><td>Frequency without duration (e.g. "SN 2x/week" – for how many weeks?); wound care without product/frequency</td></tr>
<tr><td>22</td><td>Goals, rehab potential, discharge plans</td><td>Goals not measurable ("patient will improve")</td></tr></table></div>
<p class="small">Other boxes: 1–9 patient and agency details, SOC date (2) and certification period (3); 23 nurse's signature and date of verbal SOC; 24 physician name and address; 25 date the HHA received the signed POT; 26 certification statement; 27 physician signature and date. Check the box numbering against your agency's current form.</p>
<h3>Dates a reviewer checks</h3>
<ul><li><b>Certification period</b> = 60 days starting on the SOC date (SOC 10 Jan → period ends 10 Mar in a non-leap year).</li>
<li><b>Face-to-face encounter</b> must be within 90 days before or 30 days after the SOC, related to the main reason for home care, by an allowed physician or practitioner.</li>
<li><b>Homebound status</b> and need for skilled service must be documented to certify Medicare home health.</li>
<li>Orders signed and dated before the claim is billed; verbal orders recorded in the POC.</li></ul>
<h3>Write a POC finding like this</h3>
<div class="note">Locator 14: OASIS M1860 and the PT evaluation state the patient uses a front-wheeled walker; DME on the POC shows "None". Please review and update Locator 14 if the walker is in use.</div>
"""

RULES = """
<h3>The 15 coding rules that cause most QA errors</h3>
<ol>
<li><b>Primary diagnosis = focus of care</b>: the condition chiefly responsible for the home health services in this plan of care (OASIS manual M1021 guidance) – not automatically the hospital's principal diagnosis.</li>
<li><b>Acute vs aftercare</b>: injuries in aftercare use the injury code with 7th character <b>D</b> (subsequent encounter) – not Z47.89 aftercare codes (ICD-10-CM I.C.19.a / I.C.21.c.7).</li>
<li><b>Joint replacement</b>: elective replacement for arthritis → Z47.1 + Z96.6-. Replacement done because of a fracture → fracture code with D + Z96.6-, not Z47.1.</li>
<li><b>Hypertension presumed links</b>: hypertension + heart failure → I11.0; hypertension + CKD → I12.-; all three → I13.-; add codes for HF type (I50.-) and CKD stage (N18.-) (I.C.9.a).</li>
<li><b>Diabetes "with"</b>: conditions listed under "with" in the Index (e.g. CKD) are presumed linked unless the provider says otherwise (I.A.15) → E11.22 + N18.-.</li>
<li><b>Insulin / oral drugs</b>: Z79.4 insulin; Z79.84 oral hypoglycemics; if both are used, assign both (I.C.4.a.3). Temporary insulin to bring sugar under control is still Z79.4.</li>
<li><b>Pressure ulcers are not diabetic ulcers</b>: pressure ulcer → L89.- (site + stage); do not use E11.622 for a pressure ulcer. Code the stage as documented, including a healing ulcer's documented stage (I.C.12.a).</li>
<li><b>Ulcer severity</b>: venous / diabetic chronic ulcers need an L97.- code for site and depth (tabular "use additional code").</li>
<li><b>Stroke after discharge</b> = sequela (I69.-), not acute I63.- (I.C.9.d). No residual deficit → Z86.73.</li>
<li><b>Dominant side</b>: if the side is documented but not dominance → right side = dominant, left side = non-dominant, ambidextrous = dominant (I.C.6.a default).</li>
<li><b>Etiology / manifestation</b>: manifestation codes (italic "in diseases classified elsewhere") are never primary (I.A.13).</li>
<li><b>Uncertain diagnoses</b> ("probable", "rule out") are not coded in home health; code the documented signs/symptoms or query (Section IV.H outpatient rule).</li>
<li><b>Status and dependency codes</b> that affect care: oxygen Z99.81, anticoagulant Z79.01, dialysis Z99.2, history of falling Z91.81 – when documented and relevant.</li>
<li><b>SDOH Z codes</b> may come from documentation by clinicians other than the provider, and from patient self-report (I.B.14).</li>
<li><b>Never code from OASIS alone, a lab value, or an EF number</b>: the diagnosis must be documented by a physician / allowed practitioner. If it isn't, query.</li></ol>
<h3>Compliant query – the format</h3>
<ul><li>Non-leading: show the facts, don't suggest the answer or mention payment.</li>
<li>Quote the conflicting documentation with dates and authors.</li>
<li>Multiple choice is allowed when it includes clinically reasonable options plus "other" and "unable to determine".</li></ul>
"""

# ------------------------------------------------------------------ CASES
# codes: list of (seq_label, code, why)
CASES = [
dict(id="C01", level="Basic", title="Heart failure teaching – hypertension, HF and CKD",
chart="""<b>Referral (Dr. A, 02 Mar):</b> 78-year-old female. Skilled nursing for CHF management and teaching after hospital stay. Diagnoses: hypertension, chronic diastolic heart failure, CKD stage 3a.<br>
<b>Discharge summary:</b> "Chronic diastolic CHF, compensated. HTN. CKD 3a, baseline creatinine 1.4." Meds: furosemide 40 mg daily, amlodipine 5 mg daily, metoprolol succinate 25 mg daily.<br>
<b>OASIS (RN):</b> M1021: I11.0. M1023: N18.31, I50.32. M1033: 3 boxes. Weight teaching, daily weights.<br>
<b>POC 485:</b> Locator 11: I50.32. Locator 13: I10, N18.31. Locator 16: "Regular diet".""",
task="Assign and sequence the codes. Then list the OASIS and POC findings.",
codes=[("Primary (M1021)","I13.0","Hypertension + heart failure + CKD are presumed related → combination code I13.0 (I.C.9.a.3). Heart failure is the focus of care, and I13.0 is sequenced first."),
       ("Other (M1023)","I50.32","Use additional code for type of heart failure."),
       ("Other (M1023)","N18.31","Use additional code for CKD stage (3a).")],
findings=["OASIS: I11.0 is wrong because CKD is also present → should be I13.0. Send to RN with the reason; the codes in M1021/M1023 must match the coding.",
"POC Locator 11: I50.32 as principal is out of order – the combination code I13.0 must come first.",
"POC Locator 13: I10 cannot be coded with I13.0 (hypertension is already included).",
"POC Locator 16: 'Regular diet' – a heart failure / CKD patient usually has a sodium or fluid restriction ordered; ask the clinician to confirm the diet order (do not assume)."],
score="Primary I13.0 = 40 points; I50.32 and N18.31 = 30 each. Coding I11.0 + I50.32 + N18.31 is a primary error."),
dict(id="C02", level="Basic", title="Diabetes with CKD on insulin and metformin",
chart="""<b>Referral:</b> 71-year-old male, SN for diabetic management, insulin teaching (new to insulin), CKD stage 3b.<br>
<b>Physician note:</b> "Type 2 DM with diabetic nephropathy, CKD 3b. Start glargine 12 units HS. Continue metformin 500 mg BID." <br>
<b>OASIS:</b> M1028 diabetes checked. N0415 hypoglycemic: taking. M1021: E11.9. M1023: N18.32, Z79.4.<br>
<b>POC:</b> Meds list glargine only.""",
task="Code and sequence; list OASIS and POC findings.",
codes=[("Primary","E11.22","Diabetes 'with' CKD is presumed linked (I.A.15); here it is also documented as diabetic nephropathy. Focus is diabetic management / insulin teaching."),
       ("Other","N18.32","Use additional code for CKD stage 3b."),
       ("Other","Z79.4","Long-term insulin."),
       ("Other","Z79.84","Oral hypoglycemic (metformin) also used → assign both Z79.4 and Z79.84 (I.C.4.a.3).")],
findings=["OASIS M1021 E11.9 ('without complications') conflicts with documented diabetic CKD → E11.22.",
"POC Locator 10: metformin 500 mg BID missing from the medication list.",
"Check POC Locator 16 has a diabetic (and renal, if ordered) diet."],
score="Missing Z79.84 is a common QA error when the patient takes both."),
dict(id="C03", level="Intermediate", title="Hip fracture with hemiarthroplasty – aftercare trap",
chart="""<b>Discharge summary:</b> 82-year-old female fell at home. "Displaced fracture of right femoral neck, midcervical; right hip hemiarthroplasty 04 Feb." <br>
<b>Referral:</b> PT/OT and SN for aftercare of right hip fracture, gait training, fall prevention. History of two falls in 6 months.<br>
<b>OASIS:</b> M1021: Z47.1. M1023: Z96.641. J1800: yes (falls). M1860: 2 (walker).<br>
<b>POC:</b> Locator 12: blank. Locator 14: walker. Locator 15: "fall precautions".""",
task="Code and sequence; list findings.",
codes=[("Primary","S72.031D","Aftercare of an injury uses the injury code with 7th character D (I.C.21.c.7). Z47.1 is for elective joint replacement, not a fracture."),
       ("Other","Z96.641","Presence of right artificial hip joint."),
       ("Other","Z91.81","History of falling – documented and relevant to fall prevention."),
       ("Optional external cause","W19.XXXD","External cause codes are optional for home health unless the agency requires them; if used, 7th character D.")],
findings=["OASIS M1021 Z47.1 is a primary-diagnosis error → S72.031D.",
"POC Locator 12: surgical procedure (right hip hemiarthroplasty with date) missing.",
"Consistent: walker in OASIS and Locator 14; fall precautions present."],
score="Primary wrong = biggest deduction. W19.XXXD is extra credit only if the agency codes external causes."),
dict(id="C04", level="Intermediate", title="Venous stasis ulcer of the right calf",
chart="""<b>Physician note:</b> "Chronic venous hypertension, right leg, with venous stasis ulcer of right posterior calf; fat layer exposed. Compression wraps 2x/week."<br>
<b>OASIS:</b> M1021: L97.212. M1023: I87.311. M1330 stasis ulcer: yes, 1 observable.<br>
<b>POC:</b> Locator 21: "SN 2x/wk for wound care" (no duration, no product).""",
task="Code and sequence; list findings.",
codes=[("Primary","I87.311","Chronic venous hypertension with ulcer of right lower extremity – the etiology code comes first; the tabular note says use an additional code for the ulcer."),
       ("Other","L97.212","Non-pressure chronic ulcer of right calf with fat layer exposed (site + depth).")],
findings=["OASIS order reversed: I87.311 must be primary, L97.212 second.",
"POC Locator 21: frequency without duration (e.g. '2x/wk x 4 wk') and no wound-care products / steps."],
score="Reversed sequence = sequencing error (half credit on the primary)."),
dict(id="C05", level="Basic", title="COPD exacerbation on home oxygen",
chart="""<b>Discharge summary:</b> "COPD with acute exacerbation, improving; discharged on 2 L oxygen continuous. Former smoker, quit 2015."<br>
<b>Referral:</b> SN for respiratory assessment, inhaler and oxygen teaching.<br>
<b>OASIS:</b> M1021: J44.1. O0110: oxygen – continuous. M1400 dyspnea: 3.<br>
<b>POC:</b> Locator 14: nebulizer. Locator 15: oxygen safety.""",
task="Code and sequence; list findings.",
codes=[("Primary","J44.1","COPD with (acute) exacerbation, as documented by the physician (I.C.10.a)."),
       ("Other","Z99.81","Dependence on supplemental oxygen."),
       ("Other","Z87.891","Personal history of nicotine dependence.")],
findings=["POC Locator 14: oxygen concentrator / tubing missing while O0110 shows continuous oxygen.",
"Check Locator 21 has an oxygen order with flow rate (2 L) and route."],
score="Z99.81 is the most-missed code on respiratory charts."),
dict(id="C06", level="Intermediate", title="Stroke with right hemiplegia and dysphagia",
chart="""<b>Discharge summary (rehab facility):</b> "Left MCA infarct 6 weeks ago. Residual right hemiparesis and oropharyngeal dysphagia. Patient is left-handed."<br>
<b>Referral:</b> PT/OT/SLP and SN.<br>
<b>OASIS:</b> M1021: I63.512. K0520: mechanically altered diet. <br>
<b>POC:</b> Locator 16: regular diet.""",
task="Code and sequence; list findings.",
codes=[("Primary","I69.353","Hemiparesis following cerebral infarction affecting right NON-dominant side – the patient is left-handed, so the right side is non-dominant (dominance documented, no default needed)."),
       ("Other","I69.391","Dysphagia following cerebral infarction."),
       ("Other","R13.12","Use additional code for the type of dysphagia (oropharyngeal phase).")],
findings=["OASIS M1021 I63.512 is an acute stroke code – after discharge, residual deficits are sequelae (I69.-).",
"POC Locator 16 'regular diet' conflicts with K0520 mechanically altered diet – ask the clinician to correct one of them.",
"If the patient were right-handed or dominance was not stated, right side → I69.351 (default dominant)."],
score="I63 in home health and wrong dominance are both frequent QA errors."),
dict(id="C07", level="Intermediate", title="Sacral pressure ulcer in a diabetic patient",
chart="""<b>Wound note (RN):</b> "Sacral pressure injury, stage 3, 3 x 2 x 0.4 cm, healing, granulation 80%."<br>
<b>Physician:</b> "Type 2 diabetes, diet controlled. Stage 3 sacral pressure ulcer."<br>
<b>OASIS:</b> M1311: stage 3 = 1. M1021: E11.622. M1023: L89.153.<br>
<b>POC:</b> Locator 21: wound care with product and frequency; Locator 16: diabetic diet.""",
task="Code and sequence; list findings.",
codes=[("Primary","L89.153","Pressure ulcer of sacral region, stage 3 – wound care is the focus. Healing ulcer: code the documented stage (I.C.12.a)."),
       ("Other","E11.9","Diabetes without documented complication. A pressure ulcer is not a diabetic skin ulcer.")],
findings=["OASIS M1021 E11.622 wrongly links a pressure ulcer to diabetes → L89.153 primary, E11.9 secondary.",
"Consistent: M1311 stage 3 count matches the wound note and code."],
score="E11.622 for pressure ulcers is a classic interview question."),
dict(id="C08", level="Advanced", title="OASIS consistency review – diagnosis vs meds vs ADLs",
chart="""<b>OASIS (RN):</b> M1021: M17.11. M1023: I10. M1028: diabetes checked. N0415: anticoagulant – taking. M1860: 0 (walks independently, no device). J1800 falls: yes.<br>
<b>Referral:</b> Aftercare right total knee replacement (elective, osteoarthritis) 10 days ago. Meds: apixaban 2.5 mg BID (DVT prevention 30 days), metformin 500 mg daily, lisinopril.<br>
<b>PT evaluation same day:</b> "Ambulates 50 ft with front-wheeled walker, contact guard assist."<br>
<b>Physician history:</b> Type 2 diabetes, hypertension.""",
task="Code the chart, and write every OASIS finding you would send to the RN.",
codes=[("Primary","Z47.1","Aftercare following elective joint replacement (osteoarthritis, not a fracture)."),
       ("Other","Z96.651","Presence of right artificial knee joint."),
       ("Other","E11.9","Type 2 diabetes documented by the physician; on metformin."),
       ("Other","Z79.84","Long-term oral hypoglycemic."),
       ("Other","I10","Hypertension."),
       ("Other","Z79.01","Anticoagulant use – include when documented and relevant; some agencies omit short-term prophylaxis, follow agency policy."),
       ("Other","Z91.81","History of falling – J1800 yes and documented.")],
findings=["M1021 M17.11 (osteoarthritis of the knee) is wrong after a total knee replacement – the knee is replaced; aftercare Z47.1 + Z96.651.",
"M1028 diabetes checked but no diabetes code in M1023 → add E11.9 / Z79.84.",
"M1860 = 0 (independent, no device) conflicts with the PT note (walker, contact guard) – ask the RN to review; this item affects the PDGM functional score.",
"Coder sends findings; only the RN changes M1860."],
score="This is the type of review an 'extended OASIS review' job tests."),
dict(id="C09", level="Advanced", title="Query case – conflicting heart failure type",
chart="""<b>H&amp;P (Dr. B, 10 Jan):</b> "Heart failure with preserved EF."<br>
<b>Discharge summary (Dr. C, 14 Jan):</b> "Acute on chronic systolic heart failure, EF 30%."<br>
<b>Referral (Dr. D, certifying):</b> "CHF – SN for HF management."<br>
<b>OASIS:</b> M1021: I50.9.""",
task="What do you do? Write the query.",
codes=[("Until answered","—","Do not choose systolic or diastolic yourself, and do not code from the EF number. Hold the chart (or follow agency policy for a provisional code) and query the certifying physician.")],
findings=["Sample query: 'The H&P dated 10 Jan (Dr. B) documents heart failure with preserved EF. The discharge summary dated 14 Jan (Dr. C) documents acute on chronic systolic heart failure, EF 30%. Please clarify the type and acuity of heart failure being treated in home health: ☐ chronic systolic ☐ acute on chronic systolic ☐ chronic diastolic ☐ other (please specify) ☐ unable to determine.'",
"Do not mention payment, do not lead, include 'other' and 'unable to determine'."],
score="Scored on the action (query), the facts quoted and a non-leading format."),
dict(id="C10", level="Advanced", title="Plan of Care audit – find 8 errors",
chart="""<b>SOC:</b> 10 Jan 2027. <b>Certification period on POC:</b> 10 Jan – 15 Mar 2027. <b>F2F encounter:</b> 02 Sep 2026.<br>
<b>OASIS:</b> M1021 I13.0, M1023 I50.32, N18.31; O0110 oxygen; C BIMS score 9 (moderately impaired); M1860 = 3 (walker); allergies on referral: penicillin.<br>
<b>POC:</b> Loc 10: furosemide 40 mg (no route/frequency). Loc 11: I13.0. Loc 13: I50.32, N18.31, I10. Loc 14: walker. Loc 15: blank. Loc 17: NKDA. Loc 19: "Oriented x3". Loc 21: "SN 1-2x/wk, PT eval". Loc 22: "Patient will feel better".""",
task="List every error and the fix.",
codes=[],
findings=["Certification period should end 10 Mar 2027 (60 days), not 15 Mar.",
"F2F 02 Sep 2026 is more than 90 days before SOC – not valid; a new F2F is needed.",
"Loc 10: furosemide needs route and frequency.",
"Loc 13: I10 with I13.0 is redundant.",
"Loc 14: oxygen equipment missing (O0110 oxygen).",
"Loc 15: safety measures blank – at least fall precautions (walker, M1860 = 3) and oxygen safety.",
"Loc 17: NKDA conflicts with penicillin allergy on referral.",
"Loc 19: 'Oriented x3' conflicts with BIMS 9.",
"Loc 21: 'SN 1-2x/wk' – frequency range without duration; PT eval only, no PT frequency after eval.",
"Loc 22: goal not measurable – e.g. 'Patient will report daily weights and weight gain >2 lb/day to RN within 3 weeks'."],
score="10 findings listed – 8 or more = pass."),
]

QA = [
qa("Basic","What is home health coding and how is it different from inpatient coding?","Home health coding assigns ICD-10-CM diagnosis codes for patients receiving skilled care at home under a home health plan of care. Differences: the primary diagnosis is the focus of care for home health (not the hospital's principal diagnosis); home health follows outpatient rules for uncertain diagnoses (not coded); there are no ICD-10-PCS procedure codes; codes must agree with OASIS and the POC; and codes drive PDGM payment."),
qa("Basic","What is OASIS and when is it collected?","The Outcome and Assessment Information Set – the standard assessment for adult skilled Medicare/Medicaid (and all-payer) home health patients. Time points: SOC, ROC, recertification (days 56–60), other follow-up, transfer, death at home and discharge. Current version OASIS-E2, effective 1 April 2026."),
qa("Basic","What are M1021, M1023 and M1028?","M1021 = primary diagnosis; M1023 = other diagnoses (up to five in OASIS); M1028 = active diagnoses check boxes (PVD/PAD, diabetes, none). The codes must match the coding and the POC."),
qa("Basic","Which OASIS items affect PDGM functional level?","M1800 grooming, M1810 dress upper body, M1820 dress lower body, M1830 bathing, M1840 toilet transferring, M1850 transferring, M1860 ambulation and M1033 risk of hospitalization. GG items are quality items, not part of the PDGM functional score."),
qa("Basic","What is the CMS-485?","The Home Health Certification and Plan of Care form: patient and agency details, certification period, medications, diagnoses, DME, safety, nutrition, allergies, functional limitations, activities permitted, mental status, prognosis, orders, goals and physician signature."),
qa("Basic","How do you decide the primary diagnosis in home health?","The condition chiefly responsible for the home health services in the current plan of care (focus of care), supported by documentation and acceptable as a PDGM primary. It may differ from the hospital's principal diagnosis."),
qa("Intermediate","Why can't you use Z47.89 for a hip fracture after surgery?","Aftercare Z codes are not used for injuries. Aftercare of an injury uses the injury code with 7th character D (subsequent encounter for routine healing), e.g. S72.031D, plus Z96.641 if the hip was replaced."),
qa("Intermediate","A patient has hypertension, heart failure and CKD stage 4. How do you code it?","I13.0 (hypertensive heart and CKD with heart failure and stage 1–4 CKD) + I50.- for the HF type + N18.4. The relationship is presumed unless the provider documents another cause."),
qa("Intermediate","Diabetic patient on insulin and metformin – which Z codes?","Both Z79.4 (insulin) and Z79.84 (oral hypoglycemic). If only insulin, Z79.4; if only oral, Z79.84."),
qa("Intermediate","Can you code a pressure ulcer as a diabetic ulcer?","No. Pressure ulcers are coded with L89.- by site and stage. Diabetic ulcers (E11.621/E11.622 + L97/L98) are a different condition."),
qa("Intermediate","The OASIS says the patient walks independently, but the PT note says walker with assistance. What do you do?","Don't change the OASIS. Send a finding to the assessing clinician: item, what it shows, what the PT note says, and a request to review. M1860 affects the PDGM functional score, so it matters for payment and compliance."),
qa("Intermediate","What is a compliant physician query?","A written question that presents the clinical facts from the record, is not leading, doesn't mention payment, and lets the provider choose any answer – multiple choice must include clinically reasonable options plus 'other' and 'unable to determine'."),
qa("Intermediate","What are SDOH Z codes and where can they come from?","Z55–Z65 codes for social determinants of health, e.g. Z55.6 health literacy problems, Z60.2 living alone. They may be assigned from documentation by clinicians other than the provider and from patient self-report (guideline I.B.14)."),
qa("Intermediate","What changed in OASIS-E2?","A1255 Transportation replaced A1250; hearing, vision and language items added at ROC; A0810 Sex replaced M0069 Gender at SOC; O0350 COVID-19 vaccination removed; J1900 falls responses updated."),
qa("Advanced","What makes a code unacceptable as a PDGM primary diagnosis?","Codes CMS has not assigned to a clinical group – most symptom (R) codes, manifestation codes, many Z codes and some non-specific codes. The claim is returned to the provider, so the coder must pick a supported, specific primary or query."),
qa("Advanced","How is PDGM payment built?","30-day period; admission source (community/institutional), timing (early/late), clinical group from the primary diagnosis, functional impairment level from OASIS functional items, and comorbidity adjustment from secondary diagnoses. LUPA applies if visits fall below the threshold."),
qa("Advanced","What are the face-to-face and certification-period rules?","F2F encounter within 90 days before or 30 days after SOC, related to the primary reason for home care, by an allowed physician or practitioner. Certification period is 60 days from SOC; recertification assessment in days 56–60."),
qa("Advanced","How do you keep 95%+ accuracy at good productivity?","Read the whole referral first; use a checklist per chart type; check the Index then the Tabular every time; keep a personal error log from QA returns; use encoder edits; query early instead of guessing; review OASIS/POC consistency at the end."),
qa("Scenario","QA returned your chart saying primary diagnosis is wrong, but you think you are right. What do you do?","Re-read the documentation and the guideline. If you are still right, reply respectfully with the documentation and the guideline section. If QA is right, correct it and add the point to your error log. Never argue without references."),
qa("Scenario","Tell me about yourself (example for a 3-year home health coder).","Sample candidate (fictional): 3 years in US home health coding at two fictional SynfraCore companies.<br>\"I'm a certified home health coder with about 3 years of experience in US home health coding. At SynfraCore Coding Services Pvt Ltd I code home health charts, review OASIS and Plans of Care, assign SDOH Z codes and handle QA returns and queries. Before that, at SynfraCore Health Partners Pvt Ltd, I coded from referral packets, discharge summaries and H&Ps. I'm strong in sequencing by focus of care and in OASIS–POC consistency.\" Adapt it: name + experience → companies → coding/OASIS/POC/SDOH → certification → notice period and goal."),
qa("Scenario","Why did you leave / why the gap?","Answer briefly and honestly (project ended, certification, family reason), then move to what you did to stay current (e.g. &lt;your certification and month/year&gt;, OASIS-E2 updates)."),
qa("Scenario","HR questions to prepare","Current CTC &lt;your current CTC&gt;, take-home &lt;your take-home&gt; and expected CTC &lt;your expected CTC&gt;, with a reason; notice period &lt;your notice period&gt;; night shift / US shift comfort; productivity and accuracy targets you met; which EMR/encoder you used; willingness to take a coding test."),
]

QUIZ = [
("OASIS","Current OASIS version (from 1 April 2026):",["OASIS-E","OASIS-E1","OASIS-E2","OASIS-D1"],2,"OASIS-E2 is effective 1 April 2026."),
("OASIS","Recertification assessment window:",["Days 1–5","Days 30–35","Days 56–60","Day 60 only"],2,"Last 5 days of every 60-day period."),
("OASIS","ROC assessment must be done within:",["24 hours","48 hours of return home","5 days","7 days"],1,"42 CFR 484.55(d)(2)."),
("OASIS","SOC comprehensive assessment must be completed no later than:",["2 days after SOC","5 calendar days after SOC","14 days","30 days"],1,"42 CFR 484.55(b)(1)."),
("OASIS","Which items set the PDGM functional level?",["GG0130 and GG0170","M1800–M1860 and M1033","C0500 BIMS","J1800 and J1900"],1,"GG items are not in the PDGM functional score."),
("OASIS","A coder finds M1860 conflicts with the PT note. Correct action:",["Change M1860","Send a finding to the assessing clinician","Ignore it","Change the PT note"],1,"Only the clinician changes assessment answers."),
("OASIS","Which item replaced A1250 in OASIS-E2?",["A1110","A1255","A0810","B1300"],1,"A1255 Transportation."),
("OASIS","B1300 health literacy can support which code?",["Z55.6","Z60.2","Z91.81","Z99.81"],0,"Problems related to health literacy."),
("POC","Certification period for SOC 10 Jan 2027 ends:",["9 Mar 2027","10 Mar 2027","15 Mar 2027","10 Feb 2027"],1,"60 days counting the SOC date as day 1."),
("POC","Valid F2F timing:",["Within 30 days before SOC","Within 90 days before or 30 days after SOC","Any time in the last year","Only after SOC"],1,"Home health F2F rule."),
("POC","Allergy on referral but POC says NKDA. This is:",["Fine","A POC error to correct","A coding error","An OASIS error only"],1,"Locator 17 must match."),
("POC","'SN 2x/week' alone in Locator 21 is incomplete because:",["No discipline","No duration","No diagnosis","No signature"],1,"Orders need frequency AND duration."),
("POC","Which must the plan of care include (484.60)?",["Patient's income","All pertinent diagnoses","Hospital room number","Insurance balance"],1,"Plus mental status, services, frequency, prognosis, goals etc."),
("Coding","Primary diagnosis in home health is:",["Always the hospital principal diagnosis","The focus of care for home health services","The most expensive code","The first code on the referral"],1,"Focus of care."),
("Coding","Aftercare for right femoral neck fracture after hemiarthroplasty:",["Z47.1 + Z96.641","S72.031D + Z96.641","Z47.89","S72.031A"],1,"Injury code with D; Z47.1 is for elective replacement."),
("Coding","HTN + chronic diastolic HF + CKD 3a:",["I10, I50.32, N18.31","I11.0, I50.32, N18.31","I13.0, I50.32, N18.31","I50.32, I12.9"],2,"Combination code I13.0 + type + stage."),
("Coding","Type 2 DM on insulin and metformin:",["Z79.4 only","Z79.84 only","Z79.4 and Z79.84","No Z code"],2,"Assign both."),
("Coding","Stage 3 sacral pressure ulcer in a diabetic patient:",["E11.622 + L89.153","L89.153 (+ E11.9)","E11.621","L97.- only"],1,"Pressure ulcers are not diabetic ulcers."),
("Coding","Right hemiparesis after stroke, left-handed patient:",["I69.351","I69.353","I69.352","G81.91"],1,"Right side is non-dominant in a left-handed patient → I69.353. (I69.352 = left dominant – a common trap.)"),
("Coding","Right hemiplegia after stroke, dominance not documented:",["I69.351 (default dominant)","I69.353","I69.359","Query only"],0,"Right side defaults to dominant."),
("Coding","Acute stroke code I63.- in home health after discharge is:",["Correct","Wrong – use I69.- sequela","Optional","Used with I69"],1,"Residual deficits = sequelae."),
("Coding","'Probable pneumonia' in home health:",["Code J18.9","Do not code as confirmed; code symptoms or query","Code with Z03","Code both"],1,"Outpatient rule for uncertain diagnoses."),
("Coding","Chronic venous hypertension with right calf ulcer, fat exposed:",["L97.212, I87.311","I87.311, L97.212","I83.019","L89.212"],1,"Etiology first, then ulcer severity."),
("Coding","Home oxygen continuous:",["Z99.11","Z99.81","Z99.89","Z93.0"],1,"Dependence on supplemental oxygen."),
("Coding","Manifestation codes can be primary:",["Yes","No","Only in PDGM","Only with Z codes"],1,"Never first."),
("Coding","SDOH Z codes may be based on:",["Physician documentation only","Other clinicians' documentation and patient self-report too","Billing data","Agency policy only"],1,"Guideline I.B.14."),
("Query","A compliant query:",["Suggests the code that pays more","Presents facts, is non-leading, includes 'other/unable to determine'","Is verbal only","Asks the patient"],1,"Non-leading, documented."),
("Query","Discharge summary says EF 30% but no HF type is documented. You:",["Code systolic HF","Query the physician","Code I50.9 and move on always","Code diastolic"],1,"Don't code from EF numbers."),
("PDGM","PDGM payment period:",["60 days","30 days","90 days","Per visit only"],1,"30-day periods within a 60-day certification."),
("PDGM","Symptom code as primary under PDGM usually results in:",["Higher payment","Claim returned (not acceptable primary)","No effect","LUPA"],1,"Must be an acceptable clinical-group code."),
]

PLAN = [
("Week 1 — Rules + OASIS", ["Read the 15 coding rules; write one example code for each.", "OASIS: learn the time points and the sections table; open the OASIS-E2 manual chapter for M1021/M1023.", "Do cases C01–C05 without looking; score yourself.", "Learn the 8 PDGM functional items by heart."]),
("Week 2 — POC + review cases", ["Learn the 485 locator table and the dates rules (60-day period, F2F).", "Do cases C06–C10; write findings the way a QA reviewer would.", "Prepare 'Tell me about yourself' and two STAR stories (a query you raised, a QA error you fixed).", "Take the mock test twice; revise every wrong answer."]),
]
