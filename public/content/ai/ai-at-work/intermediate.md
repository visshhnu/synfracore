# AI at Work — Intermediate: Role Playbooks

Each playbook below gives 3 do's, 3 don'ts, 2 ready-to-use prompts, and one worked example for a specific role. Pick the one that matches your job, or skim the ones closest to it — the underlying habits repeat across every role.

## MIS / Excel & Sheets

**Do:**
1. Use AI to draft a formula or a cleaning step, then test it on 3 known rows before running it on the full sheet.
2. Ask the AI to explain a formula it gave you, in plain words, before you use it — if the explanation doesn't match what you need, the formula probably doesn't either.
3. Use AI to write the first draft of a monthly summary, then personally verify every number against the source data before sending it.

**Don't:**
1. Don't paste real customer names, account numbers, or salary figures into an unapproved AI tool to "clean up" a report faster.
2. Don't trust a formula just because it ran without an error message — a formula can run cleanly and still return the wrong number (see the Fundamentals page's 3-row test).
3. Don't let AI pick which numbers to highlight in a summary without checking that it didn't quietly drop an uncomfortable one.

**Ready prompt 1 — cleaning:**
```
Role: You are a data-cleaning assistant for a monthly sales report.
Task: Suggest a formula to standardise this column of dates, which
has three different formats mixed together: DD/MM/YYYY, DD-MM-YY,
and "15 Jan 2026".
Context: The column is named OrderDate, starts at row 2, goes to row 500.
Format: Give the formula, then explain in 2 sentences why it handles
all three formats.
```

**Ready prompt 2 — summary draft:**
```
Role: You are an MIS executive drafting a monthly summary for a
regional sales manager.
Task: Write a 150-word summary of this month's sales performance.
Context: Total sales ₹42.3L vs. target ₹45L. Region North missed
target by 12%; Region South exceeded it by 8%.
Format: One short paragraph, plain language, no jargon, end with one
clear action item.
```

**Worked example:** An AI tool is asked to write a SUMIFS formula totaling sales for "Region = North" and "Month = Jan." It returns `=SUMIFS(Sales, Region, "North", Month, "Jan")`. Before trusting this on the full sheet, test it on 3 rows: one clear North-Jan row (should be included), one South-Jan row (should be excluded), and one North-Feb row (should also be excluded). The 3-row test can expose two real problems here, neither of which is capitalization — SUMIFS matches text case-insensitively, so "north" vs. "North" was never actually a risk. The first real problem: if the Region column has a trailing space from an export ("North "), SUMIFS' exact-text match against "North" silently excludes that row, so the North-Jan test row comes back excluded when it should be included. The second: if the Month column actually holds real dates (not the text "Jan"), the criterion "Jan" matches nothing at all — the full-sheet total comes back as 0, which is itself the tell that something is wrong. **The fix:** wrap the comparison values in `TRIM()` to catch stray spaces (`=SUMIFS(Sales, TRIM(Region), "North", Month, "Jan")` won't work directly inside SUMIFS, so trim the source column itself, or match against a helper column that already has `=TRIM(Region)` in it), and add a helper column with `=TEXT(Date, "mmm")` next to the real date column so "Jan" has an actual text value to match against.

## Medical Coding

**Do:**
1. Use AI tools for general study help — explaining a guideline in plain words, generating practice scenarios, or quizzing yourself on conventions.
2. Always compare an AI or CAC (computer-assisted coding) suggestion against the actual documentation and the current ICD-10-CM guidelines yourself before accepting it.
3. Document your own specific clinical or guideline-based reasoning whenever you override an AI-suggested code — not just "disagreed with the tool."

**Don't:**
1. Don't paste real chart content or patient health information (PHI) into a general-purpose AI tool. Chart content is PHI, and an everyday public AI tool doesn't sit inside your employer's HIPAA business-associate agreements the way your real coding and EMR systems do. Removing a name isn't de-identification — only data de-identified through your company's approved process is safe to use.
2. Don't accept any AI or CAC code suggestion without checking it against the documentation yourself — you are still responsible for every code, the same as if you'd looked it up by hand.
3. Don't use an unapproved AI tool for PHI "just this once to save time" — a genuine privacy or compliance problem costs far more than the few minutes saved.

**Ready prompt 1 — study help (no real chart data):**
```
Role: You are a medical coding instructor.
Task: Explain, in plain words, the difference between Excludes1 and
Excludes2 notes in ICD-10-CM.
Format: Under 100 words, then give one made-up example scenario for each.
```

**Ready prompt 2 — practice scenario:**
```
Role: You are generating practice material for a home health coding student.
Task: Write a short, fictional, de-identified chart scenario (no real
patient data) involving a patient with hypertension and diabetes, for
sequencing practice.
Format: 80 words, clearly marked as a fictional practice scenario.
```

**Worked example:** A chart lists Type 2 diabetes and chronic kidney disease (CKD). By default, ICD-10-CM presumes these are linked — per Guideline I.A.15, "with" in the Alphabetic Index links diabetes and CKD even if the provider never writes "caused by," so the combination code E11.22 (plus a CKD-stage code) is normally correct. A CAC tool, pattern-matching on exactly that common case, suggests E11.22. But this specific chart's documentation states the CKD is due to the patient's longstanding hypertension, not the diabetes — an explicit statement that overrides the usual presumption. E11.22 is wrong here. A coder who checks the documentation (not just the tool's suggestion) catches this, and codes the diabetes and the hypertensive CKD separately, citing the exact chart line that states the real cause — exactly the kind of specific justification an audit would expect, whether or not AI was involved in the first suggestion.

## HR & Recruitment

**Do:**
1. Use AI to draft job descriptions and first-round interview questions, then review for tone and accuracy before posting.
2. Ask AI to check a draft JD or interview question set for language that might unintentionally exclude a group of candidates, then review its suggestions yourself.
3. Use AI to speed up routine, repetitive drafting (offer letter templates, standard rejection emails) so you have more time for the parts that need real judgment.

**Don't:**
1. Don't paste a real candidate's resume, personal details, or interview notes into an unapproved AI tool.
2. Don't let AI make or suggest a hiring decision about a specific person — it has no visibility into interview performance, references, or team fit.
3. Don't assume an AI's "bias check" on a JD is complete — treat it as one extra pass, not a replacement for your own judgment.

**Ready prompt 1 — JD draft:**
```
Role: You are an HR executive at a mid-size logistics company.
Task: Draft a job description for a Warehouse Operations Supervisor.
Context: 3-5 years experience, manages a team of 12, based in Pune.
Format: Under 200 words, plain language, no gendered or exclusionary phrasing.
```

**Ready prompt 2 — interview questions:**
```
Role: You are preparing for a first-round interview.
Task: Write 5 interview questions for a Customer Support Team Lead role.
Context: Focus on conflict resolution and team coaching, not technical skill.
Format: Numbered list, one question per line, no candidate-identifying content needed.
```

**Worked example:** An AI-drafted JD for a "Sales Executive" role includes the phrase "must be able to work long hours without complaint." Asked to review it for bias, the AI flags that this phrasing can discourage candidates with caregiving responsibilities from applying, and suggests rephrasing around actual role requirements (specific working hours, on-call expectations) instead. The HR executive reviews the suggestion, agrees it's clearer and fairer, and uses the revised wording — a case where the review step genuinely improved the draft.

## Customer Support / BPO

**Do:**
1. Use AI to draft a reply to a customer complaint, then personally adjust the tone before sending.
2. Use AI to summarise a long customer chat history before escalating it to a supervisor.
3. Keep a short mental checklist of your company's specific no-promise rules (refund timelines, compensation amounts) and check every AI-drafted reply against it before sending.

**Don't:**
1. Don't paste a customer's real name, phone number, order details, or payment information into an unapproved AI tool to draft a reply.
2. Don't let an AI-drafted reply promise something your company hasn't authorized (a specific refund amount, a guaranteed delivery date) without checking it's accurate first.
3. Don't send an AI-drafted reply without reading it fully — an otherwise-good draft can contain one wrong detail that changes its meaning.

**Ready prompt 1 — reply draft (masked data):**
```
Role: You are a customer support executive for an e-commerce company.
Task: Draft a reply to a customer whose order arrived damaged.
Context: Order type: electronics. Customer wants a replacement, not a
refund. Replacement ships within standard policy timelines.
Format: Under 100 words, apologetic, clear next step, no specific dates
unless your policy confirms them.
```

**Ready prompt 2 — chat summary for escalation:**
```
Role: You are summarising a customer chat for your supervisor.
Task: Summarise this chat into 3 bullet points: the issue, what's
been tried, and why it needs escalation.
Format: 3 bullets, under 60 words total, no customer name or contact details.
```

**Worked example:** An AI-drafted reply to a delayed-delivery complaint includes the line "we'll refund 20% of your order as compensation." The support executive checks this against their company's actual policy and finds there is no automatic 20% compensation rule — the AI invented a specific, plausible-sounding number with no real basis. The executive removes that line before sending, replacing it with the company's actual escalation process.

## Teachers & Students

**Do:**
1. Use AI to generate extra practice questions or alternate explanations of a concept you're stuck on.
2. Ask AI to explain a concept two different ways if the first explanation doesn't click.
3. Always fact-check anything AI tells you about a specific exam's current format, syllabus, or recent current-affairs content against an official source.

**Don't:**
1. Don't submit AI-written answers as your own work for a graded assignment or exam — that's not studying, and most institutions treat it as academic dishonesty.
2. Don't trust an AI's claim about "the latest" exam pattern, cutoff, or syllabus change without checking the official notification — AI training data has a cutoff date and genuinely doesn't know what changed after it.
3. Don't let AI replace actually practicing a skill (solving the problem yourself, writing the essay yourself) — understanding the explanation is not the same as being able to do it under exam conditions.

**Ready prompt 1 — alternate explanation:**
```
Role: You are a patient tutor.
Task: Explain how photosynthesis works, using a kitchen-cooking analogy.
Format: Under 120 words, no jargon, end with one question to check I understood.
```

**Ready prompt 2 — practice questions:**
```
Role: You are generating practice questions for Class 10 science.
Task: Write 5 short-answer questions on the chapter "Chemical Reactions and Equations."
Format: Numbered list, increasing difficulty, no answers included yet.
```

**Worked example:** A student asks an AI tool what topics are in "this year's" board exam syllabus. The AI gives a confident, detailed answer — based on its training data, not the current official syllabus notification, which may have changed since. The student checks the actual board's official website and finds one topic the AI listed was removed for the current year. The lesson: for anything tied to a specific current year, the official source always wins over AI, no exception.

## Govt-Exam Aspirants

**Do:**
1. Use AI to explain a concept (a polity topic, a quant method) in simpler terms when a textbook explanation isn't clicking.
2. Use AI to generate extra practice questions on a topic you've already studied from an official source.
3. Cross-check any current-affairs fact an AI gives you against an official or recognized current source (a government release, a reputable news source) before relying on it.

**Don't:**
1. Don't rely on AI for current affairs or recent government scheme details without checking an official or current source — AI's training data has a cutoff date, so "recent" news is exactly where it's most likely to be outdated or simply wrong.
2. Don't treat an AI's practice-question difficulty or style as a guarantee of the real exam's actual pattern — always cross-check against the exam's own official sample papers.
3. Don't skip reading the full official notification for your exam because an AI summarised it — a summary can miss a specific eligibility detail or date that matters to you individually.

**Ready prompt 1 — concept explanation:**
```
Role: You are a GK/polity tutor.
Task: Explain the difference between a Money Bill and a Finance Bill
in the Indian Parliament.
Format: Under 100 words, plain language, one real example of each.
```

**Ready prompt 2 — practice set:**
```
Role: You are generating quant practice questions.
Task: Write 5 practice questions on percentages, increasing in difficulty.
Format: Numbered list, no answers included yet, suitable for a
competitive-exam aspirant.
```

**Worked example:** An aspirant asks an AI tool for "the current repo rate." The AI gives a specific number with confidence — but that number reflects whenever its training data was last updated, not necessarily the rate today. The aspirant checks the central bank's own current announcement and finds the real current rate differs. For any fact that changes over time (rates, scheme names, current office-holders), the official current source always wins over an AI's answer.

## Sales & Marketing

**Do:**
1. Use AI to draft a first version of a sales email, product description, or social post, then edit for accuracy and your company's actual voice.
2. Ask AI for several variations of a pitch or headline, then pick and refine the best one yourself.
3. Fact-check every specific claim (a feature, a comparison, a statistic) an AI draft makes against what your product or service actually does.

**Don't:**
1. Don't let AI invent a customer testimonial, review, or statistic that doesn't exist — treat any specific-sounding number or quote in an AI draft as unverified until you confirm it against a real source.
2. Don't let an AI-drafted claim about your product go out without checking it's actually true — a confident, well-written false claim is still false, and still your company's legal and reputational problem.
3. Don't paste a real client's contract terms, pricing, or confidential deal details into an unapproved AI tool to draft a case study or pitch.

**Ready prompt 1 — email draft:**
```
Role: You are a sales executive at a B2B SaaS company.
Task: Draft a follow-up email to a prospect who attended a demo
last week but hasn't replied since.
Context: The demo covered the reporting dashboard feature specifically.
Format: Under 100 words, one clear call to action, no invented claims
about the product.
```

**Ready prompt 2 — headline variations:**
```
Role: You are a marketing copywriter.
Task: Write 5 headline variations for a social post announcing a
new feature: faster report exports.
Format: Each under 12 words, no exaggerated or unverifiable claims
("world's fastest," "#1 in India") unless they're actually true and approved.
```

**Worked example:** An AI draft for a product page claims the tool is "trusted by over 10,000 businesses." Nobody on the team can confirm this number is real — it reads as a plausible but invented statistic. The marketer either removes the claim or replaces it with a number the company can actually verify and stand behind. A specific-sounding number is not the same as a true one.

**Memory line across every role:** Draft fast with AI. Check slow and carefully yourself. The second part is the actual job.
