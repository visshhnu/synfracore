import sys
sys.path.insert(0, '/home/claude/prep/build')
from h import qa

SDOH = """
<p><b>SDOH = Social Determinants of Health</b>: the patient's life <i>outside</i> the body (money, home, food, transport, family support, reading ability, loneliness) that affects their health and care. ICD-10-CM has <b>Z codes Z55–Z65</b> for these problems. In home health they matter because they change the care plan: a patient who lives alone and can't read the medicine label needs a different plan from one with a full-time caregiver.</p>
<h3>Remember the Z55–Z65 ladder</h3>
<div class="scroll"><table class="t"><tr><th>Category</th><th>Theme</th><th>Memory hook</th><th>Common home health codes</th></tr>
<tr><td>Z55</td><td>Education and literacy</td><td>55 = <b>school</b></td><td>Z55.6 health literacy problems, Z55.0 illiteracy</td></tr>
<tr><td>Z56</td><td>Employment</td><td>56 = <b>job</b></td><td>Z56.0 unemployment</td></tr>
<tr><td>Z57</td><td>Occupational exposure</td><td>57 = job <b>hazards</b></td><td>rare in home health</td></tr>
<tr><td>Z58</td><td>Physical environment</td><td>58 = <b>water / air</b></td><td>Z58.6 inadequate drinking water</td></tr>
<tr><td>Z59</td><td>Housing and money</td><td>59 = <b>home, food, transport, money</b> (the biggest one)</td><td>Z59.82 transportation insecurity, Z59.41 food insecurity, Z59.86 financial insecurity, Z59.0- homelessness, Z59.1 inadequate housing</td></tr>
<tr><td>Z60</td><td>Social environment</td><td>60 = <b>alone / society</b></td><td>Z60.2 living alone</td></tr>
<tr><td>Z62–Z63</td><td>Upbringing; family / support group</td><td>63 = <b>family</b></td><td>Z63.6 dependent relative needing care at home</td></tr>
<tr><td>Z64–Z65</td><td>Other psychosocial</td><td>the rest</td><td>—</td></tr></table></div>
<p>Close cousins outside Z55–Z65 that home health uses a lot: <b>Z74.2</b> need for assistance at home and no household member able to help, and <b>Z91.120</b> intentional underdosing of medication due to financial hardship.</p>
<h3>How it works in a chart (4 steps)</h3>
<ol><li><b>Find it:</b> OASIS answers and clinician notes. SDOH codes may be based on documentation by clinicians other than the physician (RN, therapist, social worker) and on the patient's own report (Guideline I.B.14).</li>
<li><b>Check it is a problem:</b> "lives alone, daughter visits daily" may not be a problem; "lives alone, no help available" is.</li>
<li><b>Pick the most specific code</b> from the Index (search "Problem, related to…", "Insecurity", "Living alone").</li>
<li><b>Sequence them last</b>: SDOH codes are additional codes; they are not used as the primary diagnosis.</li></ol>
<h3>OASIS item → SDOH code</h3>
<div class="scroll"><table class="t"><tr><th>OASIS item</th><th>Answer that suggests a problem</th><th>Possible code (if documented)</th></tr>
<tr><td>B1300 Health literacy – how often needs help reading material from the doctor or pharmacy</td><td>Sometimes / often / always</td><td>Z55.6</td></tr>
<tr><td>A1255 Transportation – in the past 12 months, has lack of reliable transportation kept the patient from medical appointments</td><td>Yes</td><td>Z59.82</td></tr>
<tr><td>M1100 Living situation – lives alone</td><td>Lives alone (especially with little or no assistance)</td><td>Z60.2; if no one can help, also consider Z74.2</td></tr>
<tr><td>D0700 Social isolation – how often feels lonely or isolated</td><td>Often / always</td><td>No single "loneliness" code: code what is documented (e.g. Z60.2 living alone) and follow agency policy. <b>Don't use Z60.4</b> – that is social exclusion and rejection.</td></tr></table></div>
<h3>Tips and mistakes</h3>
<ul><li><b>Mistake:</b> coding SDOH from an assumption ("elderly, so probably lonely"). <b>Fix:</b> only from an answer or a note.</li>
<li><b>Mistake:</b> picking a code by its sound (Z60.4 for isolation). <b>Fix:</b> always confirm the title in the Tabular list.</li>
<li><b>Mistake:</b> forgetting SDOH completely. <b>Fix:</b> after coding the diseases, scan B1300, A1255, M1100 and D0700 every time – a 20-second habit.</li>
<li><b>Tip:</b> one-line memory – "<b>School 55, Home-and-money 59, Alone 60, Family 63</b>".</li></ul>
"""

OITEMS = [
dict(id="OI01", level="Basic", title="How to read any OASIS item",
body="""<ul><li><b>Item number</b> = section letter + number (M1021, GG0130, N0415). The letter tells you the topic.</li>
<li><b>Time point</b>: each item is collected only at certain time points (SOC, ROC, follow-up, transfer, discharge). The item set marks which.</li>
<li><b>Look-back period</b>: e.g. ADL items describe ability on the day of assessment; M1033 looks at history; N0415 is current medications.</li>
<li><b>Who answers</b>: the assessing clinician (RN/PT/OT/SLP). The coder reads, compares and reports – never changes clinician answers.</li>
<li><b>Two directions to remember:</b> in <b>M1800–M1860, lower number = more independent</b> (0 = independent). In <b>GG, higher number = more independent</b> (06 = independent). Mixing these two up is the most common review mistake.</li></ul>""",
mist="Reading GG 01 as 'good'. In GG, 01 means dependent (helper does all)."),
dict(id="OI02", level="Basic", title="Section M – diagnosis items (M1021, M1023, M1028)",
body="""<ul><li><b>M1021</b> primary diagnosis – the condition chiefly responsible for home health services (focus of care).</li>
<li><b>M1023</b> other diagnoses – up to five more in OASIS, in order of how much they affect care.</li>
<li><b>M1028</b> active diagnoses: 1 PVD or PAD, 2 diabetes mellitus, 3 none.</li></ul>
<p><b>Link to coding:</b> M1021/M1023 must match the codes and the POC Locators 11 and 13. M1028 must match the coded diagnoses.</p>""",
mist="M1028 'diabetes' ticked but no diabetes code (or the reverse). Fix: report to clinician; code only what the physician documents (E11.- + Z79.4/Z79.84 if on medicines)."),
dict(id="OI03", level="Intermediate", title="Section M – ADL items used by PDGM (M1800–M1860)",
body="""<ul><li>M1800 grooming, M1810 dress upper body, M1820 dress lower body, M1830 bathing, M1840 toilet transferring, M1850 transferring, M1860 ambulation/locomotion.</li>
<li>Scored on <b>ability</b> to do the task safely, not willingness and not what the patient actually did that day.</li>
<li>These, with M1033, give the <b>PDGM functional impairment level</b> (low / medium / high).</li></ul>
<p><b>Link to coding:</b> a high-impairment answer should be supported by a diagnosis that explains it (stroke, fracture, weakness of a documented cause).</p>""",
mist="M1860 = 0 (independent, no device) while PT notes say 'walker with contact guard'. Fix: send a finding to the assessing clinician; this affects payment and must be corrected only by them."),
dict(id="OI04", level="Intermediate", title="M1033 Risk for hospitalization",
body="""<p>Mark all that apply: 1 history of falls, 2 unintentional weight loss, 3 multiple hospitalizations, 4 multiple emergency visits, 5 decline in mental, emotional or behavioral status, 6 difficulty following medical instructions, 7 taking five or more medications, 8 currently reports exhaustion, 9 other risk, 10 none of the above.</p>
<p>In PDGM, M1033 adds points when <b>four or more</b> of the counted responses are marked (responses 8, 9 and 10 are not counted). Exact points change yearly in the CMS rule.</p>
<p><b>Link to coding:</b> box 1 checked → Z91.81 history of falling if documented; box 7 should match the medication list count.</p>""",
mist="Box 7 (5+ medications) not marked while the med list has 9 drugs. Fix: report to clinician."),
dict(id="OI05", level="Intermediate", title="Section M – skin and wound items",
body="""<ul><li>M1311 number of pressure ulcers/injuries at each stage; M1324 stage of the most problematic one.</li>
<li>M1330–M1334 stasis ulcers; M1340/M1342 surgical wounds.</li></ul>
<p><b>Link to coding:</b> pressure ulcers → L89.- by site and stage, matching M1311; stasis ulcer → venous code + L97.-; surgical wound → aftercare/complication codes as documented.</p>""",
mist="M1311 shows one stage 2 ulcer but the wound note and code say stage 3. Fix: report the mismatch; code the stage the provider/wound documentation supports, and get the OASIS corrected by the clinician."),
dict(id="OI06", level="Intermediate", title="Section GG – functional abilities (GG0130, GG0170)",
body="""<p><b>Scale:</b> 06 independent · 05 setup or clean-up only · 04 supervision, cueing or touching · 03 helper does less than half · 02 helper does more than half · 01 dependent (helper does all, or two helpers). Not attempted: 07 refused · 09 not applicable (not done before illness) · 10 environment limits · 88 medical or safety concern.</p>
<p><b>GG0130 self-care:</b> eating, oral hygiene, toileting hygiene, shower/bathe, upper body dressing, lower body dressing, footwear. <b>GG0170 mobility:</b> rolling, sit-lie, lie-sit, sit to stand, bed/chair transfer, toilet transfer, car transfer, walking 10/50/150 feet, uneven surfaces, 1/4/12 steps, picking up an object, wheelchair.</p>
<p>GG items are <b>quality</b> items (not in the PDGM functional score), but reviewers check that GG and M items tell the same story.</p>""",
mist="GG0170 walk 50 feet = 06 (independent) while M1860 = 3 (needs a device and help). Fix: report the conflict; one of them is wrong."),
dict(id="OI07", level="Basic", title="Section N – N0415 high-risk drug classes",
body="""<p>Two columns: <b>1 is taking</b> and <b>2 indication noted</b>. Classes: A antipsychotic, E anticoagulant, F antibiotic, H opioid, I antiplatelet, J hypoglycemic (including insulin), Z none.</p>
<p><b>Link to coding:</b> anticoagulant → Z79.01; antiplatelet → Z79.02; insulin → Z79.4; oral hypoglycemic → Z79.84; long-term antibiotic → Z79.2; opioid → Z79.891 – only when documented and relevant. Each drug should have a diagnosis that explains it (indication).</p>""",
mist="N0415 shows anticoagulant 'is taking' but no condition explains it (e.g. atrial fibrillation not coded) and no Z79.01. Fix: check the referral for the indication; code it if documented, otherwise query."),
dict(id="OI08", level="Basic", title="Section O – O0110 special treatments",
body="""<p>Cancer treatments (chemotherapy IV/oral/other, radiation); respiratory (oxygen, suctioning, tracheostomy care, invasive ventilator, non-invasive BiPAP/CPAP); other (IV medications, vasoactive drugs, antibiotics, anticoagulation, transfusions, dialysis, IV access); none.</p>
<p><b>Link to coding and POC:</b> oxygen → Z99.81 + oxygen DME in Locator 14; dialysis → Z99.2 with N18.6; tracheostomy → Z93.0; IV antibiotics → the infection code, and orders in Locator 21.</p>""",
mist="O0110 oxygen ticked, no Z99.81 and no oxygen on the POC. Fix: add Z99.81 if documented; report the POC gap."),
dict(id="OI09", level="Basic", title="Section K – K0520 nutritional approaches",
body="""<p>A parenteral/IV feeding, B feeding tube, C mechanically altered diet, D therapeutic diet, Z none. Collected 'on admission' at SOC/ROC, and for the last 7 days and at discharge.</p>
<p><b>Link to coding and POC:</b> feeding tube → gastrostomy status Z93.1 (or the device documented) and dysphagia codes; mechanically altered diet → dysphagia (e.g. R13.1-, I69.391 after stroke); therapeutic diet → POC Locator 16 must name it (diabetic, renal, low sodium).</p>""",
mist="K0520 'mechanically altered' but POC Locator 16 says 'regular diet'. Fix: report so the clinician corrects one of them."),
dict(id="OI10", level="Intermediate", title="Sections B, C, D, J – quick links to coding",
body="""<ul><li><b>B</b> hearing, vision, B1300 health literacy → Z55.6.</li>
<li><b>C</b> BIMS (C0200–C0500) and C1310 delirium → cognition must agree with dementia/cognitive diagnoses, but <b>never code dementia from a BIMS score</b> – it needs a provider diagnosis.</li>
<li><b>D</b> PHQ (D0150/D0160) and D0700 social isolation → a high PHQ score is not a depression diagnosis; query or leave it to the provider.</li>
<li><b>J</b> pain (J0510–J0530), falls (J1800/J1900) → falls history Z91.81 when documented.</li></ul>""",
mist="Coding F32.A depression because PHQ-9 is high. Fix: only code depression documented by a physician/allowed practitioner."),
]

OPQA = [
qa("Basic","What is OASIS and who completes it?","The Outcome and Assessment Information Set, the standard comprehensive assessment for adult skilled home health patients. The assessing clinician (RN, or PT/OT/SLP when allowed) completes it. Coders and reviewers read it, check it and send findings; they do not change clinical answers."),
qa("Basic","Name the OASIS time points.","Start of Care, Resumption of Care, Recertification (days 56–60), Other follow-up, Transfer to an inpatient facility, Death at home and Discharge."),
qa("Basic","What is the current OASIS version?","OASIS-E2, effective 1 April 2026."),
qa("Basic","What is the difference between GG and M1800–M1860 scoring?","GG uses 06 (independent) down to 01 (dependent): higher = more independent. M1800–M1860 use 0 = independent and higher numbers = more help: lower = more independent."),
qa("Basic","What is M1028?","Active diagnoses check box: PVD/PAD, diabetes, or none. Must agree with the coded diagnoses."),
qa("Basic","What is N0415?","High-risk drug classes (antipsychotic, anticoagulant, antibiotic, opioid, antiplatelet, hypoglycemic including insulin) with two columns: is taking, and indication noted."),
qa("Intermediate","Which OASIS items affect PDGM payment?","The functional items M1800, M1810, M1820, M1830, M1840, M1850, M1860 and M1033 (functional impairment level). The primary and secondary diagnoses (M1021/M1023 and the claim codes) decide the clinical group and comorbidity adjustment."),
qa("Intermediate","How does M1033 count in PDGM?","Points are added when four or more of the counted risk responses are marked; responses 8 (exhaustion), 9 (other) and 10 (none) are not counted."),
qa("Intermediate","What is PDGM?","Patient-Driven Groupings Model, Medicare's home health payment model since 2020. 30-day periods; five factors: admission source, timing, clinical group, functional impairment level and comorbidity adjustment."),
qa("Intermediate","What are early and late periods, and community vs institutional?","Early = the first 30-day period of a sequence; late = later periods. Institutional = acute or post-acute stay in the 14 days before the period; otherwise community."),
qa("Intermediate","What is the comorbidity adjustment?","Extra payment based on secondary diagnoses: none, low (one qualifying comorbidity subgroup) or high (two subgroups that interact). The lists are updated each year by CMS."),
qa("Intermediate","What is LUPA?","Low-Utilization Payment Adjustment: if a 30-day period has fewer visits than the threshold for its payment group, the agency is paid per visit instead of the full period amount."),
qa("Intermediate","What happens if the primary diagnosis is a symptom code?","Most symptom codes are not assigned to a PDGM clinical group, so the claim is returned to the provider. Code the underlying condition or query."),
qa("Intermediate","Name the PDGM clinical groups.","Musculoskeletal rehab, neuro rehab, wounds, behavioral health, complex nursing interventions, and MMTA groups (surgical aftercare, cardiac and circulatory, endocrine, gastrointestinal/genitourinary, infectious disease/neoplasms/blood-forming, respiratory, other) – 12 groups in total."),
qa("Intermediate","OASIS says the patient takes an anticoagulant. What do you check?","That the referral or physician notes document the reason (e.g. atrial fibrillation, DVT), that the condition is coded, Z79.01 if documented and relevant, and that the POC has bleeding precautions."),
qa("Intermediate","O0110 shows oxygen. What should you see elsewhere?","Z99.81 dependence on supplemental oxygen, a respiratory diagnosis that explains it, oxygen in POC Locator 14 (DME) and an order with flow rate in Locator 21, plus oxygen safety in Locator 15."),
qa("Advanced","Can a coder change OASIS answers?","No. The coder reports the inconsistency with evidence; the assessing clinician reviews and corrects the assessment through the agency's correction process."),
qa("Advanced","Can you code dementia from a low BIMS score or depression from PHQ-9?","No. Assessment scores support the clinical picture but are not diagnoses. Code only what a physician or allowed practitioner documents; otherwise query."),
qa("Advanced","How do you check OASIS consistency quickly?","Use a fixed order: diagnoses vs M1028 → medicines vs N0415 and Z79 codes → O0110 vs status codes and POC → K0520 vs diet and dysphagia → skin items vs wound codes → M1800–M1860 vs GG vs therapy notes → M1033 vs history and med count → SDOH items."),
qa("Advanced","What changed in OASIS-E2?","A1255 Transportation replaced A1250; hearing, vision and language added at ROC; A0810 Sex replaced M0069 Gender at SOC; O0350 COVID-19 vaccination removed; J1900 falls responses updated."),
qa("Scenario","The RN refuses to change M1860 after your finding. What do you do?","Re-check your evidence; if the PT note clearly conflicts, escalate through the agency process (QA lead / clinical manager) with the documents. Never change it yourself."),
qa("Scenario","Explain your OASIS review process in an interview.","\"I read the referral, discharge summary and visit notes first, code the chart, then review OASIS in a fixed order – diagnoses and M1028, meds and N0415, special treatments, nutrition, wounds, ADLs against GG and therapy notes, M1033 and SDOH items. I write each finding with the item, what it shows, what the notes say and the question for the clinician.\""),
]

QUIZ2 = [
("OASIS","In GG0130, code 01 means:",["Independent","Setup only","Dependent – helper does all","Not attempted"],2,"Higher GG numbers = more independent."),
("OASIS","In M1860, response 0 means:",["Totally dependent","Independent","Chairfast","Bedfast"],1,"Lower M-ADL numbers = more independent."),
("OASIS","N0415 has which two columns?",["Prescribed / refused","Is taking / indication noted","Oral / IV","Current / past"],1,"From the OASIS-E2 item set."),
("OASIS","M1033 responses not counted in PDGM:",["1, 2, 3","4, 5, 6","8, 9, 10","1 and 7"],2,"Exhaustion, other and none are excluded."),
("OASIS","K0520 'mechanically altered diet' but POC says regular diet. You:",["Change the POC","Report the conflict to the clinician","Ignore it","Code R63.8"],1,"Reviewer reports; clinician corrects."),
("SDOH","B1300 'often needs help reading' supports:",["Z60.2","Z55.6","Z59.82","Z63.6"],1,"Problems related to health literacy."),
("SDOH","A1255 'Yes – lack of transport kept patient from appointments':",["Z59.82","Z75.3","Z60.2","Z59.86"],0,"Transportation insecurity."),
("SDOH","Z60.4 means:",["Living alone","Social exclusion and rejection","Loneliness","Transportation"],1,"Not a loneliness code – a common mistake."),
("SDOH","SDOH codes may be based on:",["Physician notes only","Notes from other clinicians and patient self-report","Billing data","Family guesses"],1,"Guideline I.B.14."),
("PDGM","Five PDGM factors include all EXCEPT:",["Admission source","Timing","Patient's income","Functional impairment level"],2,"Plus clinical group and comorbidity adjustment."),
]
