# AI at Work — Fundamentals

## The 4 Core Skills

**One-line idea:** Using AI well at work comes down to four skills — asking well, checking the answer, protecting data, and owning the result. Everything else in this guide is a variation on these four.

```conceptgrid
{
  "boxes": [
    { "title": "1. Asking Well", "description": "Give the AI a role, a task, context, a format, and an example", "color": "blue" },
    { "title": "2. Checking the Answer", "description": "AI can sound confident and still be wrong — verify before you use it", "color": "amber" },
    { "title": "3. Protecting Data", "description": "Never paste data your company hasn't approved the tool to see", "color": "purple" },
    { "title": "4. Owning the Result", "description": "Your name is on the work, not the AI's", "color": "green" }
  ]
}
```

## Skill 1: Asking Well

**One-line idea:** A weak question gets a weak, generic answer. A question with five parts — Role, Task, Context, Format, Example — gets an answer you can actually use.

**Everyday comparison:** Asking an AI tool "write me an email" is like asking a new colleague to "handle the client" with no other detail. Asking with Role + Task + Context + Format + Example is like handing that colleague a clear brief: who they're writing as, what the email needs to say, what's happened so far, how long it should be, and one example of the tone you want.

**Weak prompt:**
```
Write an email to a customer about a delay.
```
**Weak output:** A generic, over-apologetic email with no real details — it could be about any delay, for any company, to any customer.

**Strong prompt:**
```
Role: You are a customer support executive at an online furniture store.
Task: Write an email telling a customer their order is delayed.
Context: Order #4521, a sofa, was due 3 days ago. It's delayed because
the courier's regional hub is backed up. New expected delivery: 5 days
from today. The customer has not complained yet — this is a proactive update.
Format: Under 120 words, apologetic but not over-the-top, end with a
concrete next step.
Example of tone: "We know waiting on furniture is frustrating, and we
want to keep you in the loop rather than let you find out at delivery time."
```
**Strong output:** A short, specific email naming the order number, the real reason, and the new delivery date — ready to send with only light editing, instead of a rewrite.

**Common mistake + fix:** Treating the AI tool like a search engine — one short question, first answer used. Fix: build the habit of adding Role, Task, Context, Format, and one Example every time, even for a quick request. It takes 30 extra seconds and usually saves several minutes of rewriting.

**Memory line:** Role + Task + Context + Format + Example. A vague ask gets a vague answer, every time.

## Skill 2: Checking the Answer

**One-line idea:** "Hallucination" is when an AI states something confidently that is wrong, invented, or outdated — and it says it in exactly the same confident tone as something true. Confidence is not proof.

**Everyday comparison:** It's like a GPS app that calmly tells you to turn left onto a road that was closed last month. The voice sounds exactly as sure as when it's right. The tone gives you no warning at all — only checking the actual road does.

**Worked example — a wrong Excel formula:** An MIS executive asks an AI tool for a formula to calculate a 10% bonus for any employee whose monthly sales exceed ₹50,000. The AI returns:
```
=IF(B2>50000, B2*0.1, 0)
```
This looks right. But the sheet's sales column is formatted as text (a common export issue from an older system), not a number. In Excel, a comparison operator like `>` always ranks a text value above every number, no matter what the text actually says — Microsoft's own documented sort order for Excel puts Numbers before Text (see "Learn about sort orders," support.microsoft.com), and comparisons follow that same type ordering. So `B2>50000` evaluates to TRUE for a text-formatted B2 even when the real value is ₹15,000, not just for rows that should genuinely qualify. The multiplication that follows, `B2*0.1`, still works and returns a real number, because Excel does convert text to a number for arithmetic like `*` (see "How Excel converts values in formulas," support.microsoft.com) — it just doesn't do that conversion for the comparison itself. The result: every employee with a text-formatted sales figure gets a bonus, including someone who earned only ₹15,000.

**The 3-row test that catches it:** Before trusting any formula on a full sheet, run it on 3 rows you already know the answer to by hand — one that should clearly qualify, one that should clearly not (like the ₹15,000 case above), and one borderline case at exactly ₹50,000. The ₹15,000 row is the one that exposes this bug: if it gets a bonus it shouldn't, stop and check the column's formatting (text vs. number) before trusting the formula on the rest of the sheet.

**Common mistake + fix:** Running an AI-written formula on the full dataset first and only checking the final total "looks about right." Fix: always test on a handful of known rows first — it takes a minute and catches the exact kind of silent error shown above.

:::simple
**One-line idea:** Numbers, formulas, codes, dates, and names are the five things most worth double-checking, because a wrong one in any of these rarely looks wrong on the surface.

**Try it in 2 minutes:** Ask an AI tool to summarise any short news article and include the date it happened. Check the date it gives against the actual article.

**Answer:** It's common for the stated date to be slightly off, or for the AI to state a plausible-sounding date with no real source for it at all — because summarising isn't the same as fact-checking, even when the output reads smoothly.
:::

**Memory line:** Confident-sounding is not the same as correct. Verify numbers, formulas, codes, dates, and names against the real source every time.

## Skill 3: Protecting Data

**One-line idea:** Never paste personal, client, patient, or confidential data into an AI tool your company hasn't specifically approved for that use — once it's pasted in, you don't control where it goes.

**Everyday comparison:** Pasting confidential data into an unapproved AI tool is like discussing a client's private details loudly in a public café because it was convenient at the time. It might be fine. It might also be overheard by exactly the person it shouldn't reach. You don't get to find out which, after the fact.

**Before (unsafe):**
```
Prompt: "Summarise this customer complaint: Rohan Mehta, phone
9876543210, order #88213, says the refund to his HDFC account
ending 4482 never arrived."
```
**After (masked, safe):**
```
Prompt: "Summarise this customer complaint: Customer A, order #XXXXX,
says a refund to their bank account never arrived."
```
The masked version gives the AI tool everything it actually needs to write a useful summary — the type of complaint and the issue — without sending a real name, phone number, order number, or bank account detail anywhere.

**A note on India's data law (DPDP Act):** India's Digital Personal Data Protection (DPDP) Act was enacted on 11 August 2023. The DPDP Rules, 2025 were notified in November 2025, with obligations phased in — most of them apply from May 2027. (Sources: PIB, "DPDP Rules, 2025 Notified," 17 Nov 2025; AZB & Partners client note, 14 Nov 2025.) What this means day-to-day: personal data — a customer's name, phone number, health details, financial details — has real legal handling requirements in India, and pasting it into a tool your company hasn't cleared can create a compliance problem that's bigger than just a leak. Follow your company's own data policy, and ask your manager or compliance team before pasting anything you're unsure about.

**Common mistake + fix:** Assuming a well-known AI tool is automatically safe for any data because it's popular or widely used at other companies. Fix: check what your specific employer has actually approved — a tool being common doesn't mean your company has cleared it for confidential or personal data.

**Memory line:** If you wouldn't paste it into a public forum, don't paste it into an unapproved AI tool either. Mask or anonymise first, every time.

## Skill 4: Owning the Result

**One-line idea:** You are responsible for everything you submit, send, or ship — whether you typed every word yourself or an AI tool drafted most of it.

**Everyday comparison:** If a junior colleague drafts a report for you and you sign off on it without reading it carefully, the mistake in it is still yours to answer for, not theirs — because you're the one who approved it going out. AI-assisted work works the same way.

**Common mistake + fix:** Treating "the AI got it wrong" as an acceptable explanation to a manager, client, or auditor. Fix: read everything before it goes out, and if your company has a disclosure rule (saying when AI was used to help produce something), follow it — honesty about how you worked is part of owning the result, not a weakness to hide.

**Memory line:** Your name goes on the work. Check it like your name is on it — because it is.
