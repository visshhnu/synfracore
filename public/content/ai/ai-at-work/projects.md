# AI at Work — Projects

Three practical tasks to actually build the habits from this guide, not just read about them. Each one has acceptance checks — if you can tick every box honestly, you've done it properly.

## Project 1: Build a Monthly MIS Summary With AI, Then Verify Every Number

**The task:** Take a real (or realistic practice) monthly dataset — sales, attendance, or any numbers you track regularly. Use an AI tool, with a full Role + Task + Context + Format prompt, to draft a one-paragraph summary of the month's performance. Then verify every single number in that summary against the source data by hand, before treating the summary as finished.

**Acceptance checks:**
- [ ] The prompt used included a Role, a Task, real Context (the actual numbers), and a Format instruction.
- [ ] Every number in the AI's draft summary was checked against the source data — not just the total, every individual figure mentioned.
- [ ] At least one number was corrected, rounded differently, or clarified based on that check (if nothing needed fixing, re-check more carefully — it's rare for a first AI draft to need zero corrections).
- [ ] The final summary is one you'd be comfortable sending to a manager under your own name.

## Project 2: Create a Masked Dataset Before Asking AI for Analysis

**The task:** Take a small dataset containing anything that would count as personal, client, or confidential data in real use (use made-up or practice data if you don't have real data to work with — names, phone numbers, account numbers, or similar). Mask or anonymise it properly, then ask an AI tool to analyse or summarise the masked version.

**Acceptance checks:**
- [ ] The original dataset is identified and every personal/confidential field in it is listed explicitly (names, phone numbers, account numbers, etc.).
- [ ] A masked version was created where every one of those fields is replaced or removed (e.g. "Customer A" instead of a real name), not just partially redacted.
- [ ] The AI tool only ever saw the masked version, never the original.
- [ ] The masked version still gave the AI enough information to produce a useful analysis — if it didn't, the masking kept too much out, and the balance needs adjusting.

## Project 3: Write a Role-Specific Prompt Library

**The task:** Build a personal library of 8-10 prompts you'll actually reuse for your own job, following the Role + Task + Context + Format structure from the Fundamentals page. Base at least 2 on the ready prompts from your role's playbook in the Intermediate page, and write at least 6 entirely your own.

**Acceptance checks:**
- [ ] The library has at least 8 prompts, each with Role, Task, Context, and Format clearly filled in.
- [ ] At least 2 are adapted from your role's Intermediate playbook (not copied word-for-word — adjusted to your actual tasks).
- [ ] At least 6 are original, written for tasks you actually do at work.
- [ ] Each prompt has been tested at least once with a real AI tool, and the output was good enough to be a useful starting draft.
- [ ] None of the prompts include real confidential, personal, or client data — only masked or placeholder examples.

**Memory line:** A finished project here isn't a perfect AI output — it's proof you built the habit of checking, masking, and owning the result, every time.
