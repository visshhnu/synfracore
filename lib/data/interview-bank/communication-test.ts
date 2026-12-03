import type { InterviewQuestion } from "./types";

// Original questions for the Communication Test role (IP-7 Part C) — prep
// for the spoken/written English assessment many Indian BPO/KPO employers
// run before or alongside the technical interview (e.g. Versant by
// Pearson, named here only as an example of the category, not described
// or reproduced from). Every format description below is written in our
// own words from general public knowledge of how these assessments work,
// not copied or paraphrased from any vendor's materials, course, or test
// bank. All five retell passages and five email-writing tasks are
// original, fictional scenarios written for this track. No score bands,
// pass marks, or cutoffs are stated anywhere, since those vary by
// employer and assessment vendor.

export const questions: InterviewQuestion[] = [
  // ───────────────────────── test-formats (11: 5 fresher, 4 mid, 2 senior) ─────────────────────────
  {
    id: "communication-test-tf-001",
    role: "communication-test",
    topic: "test-formats",
    level: "fresher",
    question: "What does a 'sentence repeat' task check, and why can't you just memorize common patterns?",
    answer:
      "It checks whether you can hear a full sentence once and reproduce it accurately, not whether you know common sentence shapes. Example: a sentence with an unusual word order still has to come out the same way it was heard, not simplified into a familiar pattern. Common mistake: relaxing because the sentence sounds like ones you've practiced, then missing a small word. Fix: listen for the exact sentence every time, not just its general shape. For the real test: treat every sentence as new, even if the pattern feels familiar.",
    lookFor: [
      "correctly describes sentence repeat as testing accurate reproduction, not pattern recognition",
      "explains why relying on familiar patterns can cause small errors",
      "commits to listening for the exact sentence every time",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "fundamentals" },
  },
  {
    id: "communication-test-tf-002",
    role: "communication-test",
    topic: "test-formats",
    level: "fresher",
    question: "What does a 'sentence build' task (putting jumbled words in order) really check?",
    answer:
      "It checks whether you recognize correct English word order quickly, not just whether you know the individual words. Example: the same five words can form a correct sentence in only one or two real orders. The task checks you find one of them fast. Common mistake: reading each word in isolation instead of hearing how they'd sound together as a sentence. Fix: say the words together under your breath to check the order sounds natural. For the real test: trust how a sentence sounds, not just word-by-word logic.",
    lookFor: [
      "correctly describes sentence build as testing word-order recognition, not vocabulary",
      "explains the risk of reading words in isolation rather than as a sentence",
      "proposes checking the order sounds natural, not just logically possible",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "fundamentals" },
  },
  {
    id: "communication-test-tf-003",
    role: "communication-test",
    topic: "test-formats",
    level: "fresher",
    question: "What does a 'short answer' question in a spoken English assessment check?",
    answer:
      "It checks whether you understood a short prompt well enough to answer it directly, in a few words or one short sentence. Example: a question about a simple fact in a short passage needs a short, direct answer, not a restated summary of the whole passage. Common mistake: answering with too much extra detail, which can make the direct answer harder to find. Fix: answer the specific question asked, briefly, then stop. For the real test: keep short answers truly short, not a mini-essay.",
    lookFor: [
      "correctly describes short answer as testing direct comprehension, not elaboration",
      "explains why over-answering can obscure the real answer",
      "commits to keeping the answer brief and specific",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "fundamentals" },
  },
  {
    id: "communication-test-tf-004",
    role: "communication-test",
    topic: "test-formats",
    level: "fresher",
    question: "What does 'passage retelling' check, and how is it different from reciting the passage back?",
    answer:
      "It checks whether you understood the passage well enough to explain it in your own words, not whether you memorized it. Example: a passage about a schedule change can be retold by naming what changed and why, without repeating its exact sentences. Common mistake: trying to remember and recite exact phrases, which breaks down under time pressure. Fix: focus on the 3-4 main facts, and say them in your own words. For the real test: paraphrasing well matters more than remembering exact wording.",
    lookFor: [
      "correctly distinguishes retelling (own words) from reciting (memorized exact wording)",
      "explains why trying to memorize exact phrases tends to fail under pressure",
      "focuses on identifying and paraphrasing the main facts",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "fundamentals" },
  },
  {
    id: "communication-test-tf-005",
    role: "communication-test",
    topic: "test-formats",
    level: "fresher",
    question: "What does the typing and email-writing section check, beyond just typing speed?",
    answer:
      "It checks real written workplace communication: clear structure, correct grammar, and an appropriate tone, not just how fast you can type. Example: a fast but unclear email with no greeting or clear point scores worse than a slower, well-organized one. Common mistake: rushing to finish typing quickly while ignoring structure and tone entirely. Fix: plan the email's main point first, then type it clearly, even if that's slightly slower. For the real test: clarity and tone matter as much as speed.",
    lookFor: [
      "correctly states this checks real written communication, not just typing speed",
      "explains why a fast but unclear email scores worse than a clear one",
      "commits to planning the main point before typing",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "fundamentals" },
  },
  {
    id: "communication-test-tf-006",
    role: "communication-test",
    topic: "test-formats",
    level: "mid",
    question: "Why can skimming the instructions too quickly hurt your score, even if your English is truly strong?",
    answer:
      "A task's specific instructions, like a time limit or a required format, often change what counts as a correct answer. Example: a retell task capped at 30 seconds still expects the main facts covered, just more tightly, not a shorter, vaguer answer. Common mistake: assuming every task works like the last one without checking what's really asked this time. Fix: read or listen to each task's instructions fully before answering. For the real test: strong English doesn't help if you answer the wrong task.",
    lookFor: [
      "explains instructions can change what counts as a correct answer for that specific task",
      "gives a concrete example of a format detail that matters (a time limit)",
      "commits to checking instructions fully before each task, not assuming",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "intermediate" },
  },
  {
    id: "communication-test-tf-007",
    role: "communication-test",
    topic: "test-formats",
    level: "mid",
    question: "Why does speaking in short, choppy fragments hurt a repeat or build task, even when every word is correct?",
    answer:
      "These tasks often score how naturally connected your speech sounds, not just whether the right words appeared. Example: saying a sentence word by word, with long pauses between each one, can score lower than the same words spoken smoothly. Common mistake: focusing only on getting each word right and ignoring the flow between them. Fix: practice saying full sentences at a natural, connected pace, not word by word. For the real test: smooth, connected speech matters alongside correct words, so rehearse full sentences aloud daily, not isolated vocabulary.",
    lookFor: [
      "explains these tasks often score natural flow, not just word correctness",
      "gives a concrete example of choppy versus connected delivery",
      "proposes practicing full sentences at a natural pace",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "intermediate" },
  },
  {
    id: "communication-test-tf-008",
    role: "communication-test",
    topic: "test-formats",
    level: "mid",
    question: "You didn't quite catch one word in a sentence-repeat task. What's the right move?",
    answer:
      "Say the rest of the sentence confidently and fill the gap with your best, natural guess, rather than freezing entirely. Example: missing one adjective in an otherwise clear sentence is far less costly than stopping mid-sentence to think. Common mistake: pausing for several seconds trying to recall the exact missed word. Fix: keep the sentence flowing, and guess naturally rather than stalling. For the real test: a smooth sentence with one small guess beats a stalled, broken one, since the evaluator hears confidence, not just accuracy.",
    lookFor: [
      "proposes continuing with a natural guess rather than freezing",
      "explains why a long pause is more costly than one small missed word",
      "prioritizes keeping the sentence flowing smoothly",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "intermediate" },
  },
  {
    id: "communication-test-tf-009",
    role: "communication-test",
    topic: "test-formats",
    level: "mid",
    question: "Why might these assessments score fluency and grammar as separate, independent scores?",
    answer:
      "Fluency and grammar are truly different skills, and a candidate can be strong in one while weaker in the other. Example: someone can speak smoothly and confidently while making small grammar slips, or speak with perfect grammar but hesitate constantly. Common mistake: assuming fixing one score automatically fixes the other. Fix: practice each skill separately, smooth delivery and correct grammar, rather than treating them as one thing. For the real test: work on both, since one strong score doesn't cover for a weak one.",
    lookFor: [
      "explains fluency and grammar are truly separate skills that can diverge",
      "gives a concrete example of someone strong in one but weak in the other",
      "proposes practicing both separately, not assuming one covers the other",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "intermediate" },
  },
  {
    id: "communication-test-tf-010",
    role: "communication-test",
    topic: "test-formats",
    level: "senior",
    question: "How would you coach a strong English speaker who keeps scoring poorly because nervousness makes them rush their answers?",
    answer:
      "Separate the real problem, pacing under pressure, from the assumed problem, weak English, since the fix is completely different. Example: have them practice the exact same task twice, once rushed and once deliberately paced, and compare how each one really sounds. Common mistake: giving more grammar or vocabulary practice when the real issue is speed, not language knowledge. Fix: coach pacing and breathing directly, not general English skills. For the real test: a calm, slightly slower answer usually scores better than a rushed, nervous one.",
    lookFor: [
      "correctly identifies pacing under pressure as the real issue, not English knowledge",
      "proposes a concrete comparison exercise (same task, rushed versus paced)",
      "coaches pacing directly, rather than generic language practice",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "advanced" },
  },
  {
    id: "communication-test-tf-011",
    role: "communication-test",
    topic: "test-formats",
    level: "senior",
    question: "Why shouldn't a candidate try to put on a different accent for one of these tests, hoping it will score better?",
    answer:
      "A practiced, unnatural accent usually sounds less fluent than a candidate's own natural voice, since it adds effort and inconsistency rather than removing it. Example: switching accents mid-sentence under pressure is a real, common failure mode that a natural voice never risks. Common mistake: believing one specific accent is required to pass, when clarity and fluency matter far more than accent itself. Fix: speak naturally and clearly in your own voice. For the real test: clear and natural beats a forced, unfamiliar accent every time.",
    lookFor: [
      "explains a forced accent usually sounds less fluent than a natural voice",
      "names the real risk of switching accents inconsistently under pressure",
      "correctly states clarity and fluency matter more than a specific accent",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "advanced" },
  },

  // ───────────────────────── retell-practice (8: 3 fresher, 3 mid, 2 senior) ─────────────────────────
  {
    id: "communication-test-rtl-001",
    role: "communication-test",
    topic: "retell-practice",
    level: "fresher",
    type: "scenario",
    question:
      "Retell practice passage 1 — read it once, then retell it out loud in your own words, without looking: \"Our agency switched to a new scheduling system last month. At first, several nurses missed their visit alerts because the app sent reminders only ten minutes before each appointment. The office manager extended that window to one hour and added a backup text message. Visit attendance improved within a week. Staff still ask for a printed weekly schedule too, since not everyone checks their phone constantly during home visits.\"",
    answer:
      "A strong retell names the main facts, the new system, the missed-alert problem, and the fix, in your own words, not the passage's exact sentences. Example: 'They switched scheduling systems, reminders were too late at first, so they extended the warning time and added a text backup'. Common mistake: trying to recall and repeat specific phrases like 'ten minutes' exactly, instead of the idea behind them. Fix: focus on the sequence of events, not exact numbers or wording. For the real test: a clear, approximate retell beats a stalled attempt at exact recall.",
    lookFor: [
      "retells the main sequence: new system, missed-alert problem, the fix, improved attendance",
      "uses original phrasing rather than reciting the passage's exact sentences",
      "doesn't stall trying to recall exact numbers or wording",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "fundamentals" },
  },
  {
    id: "communication-test-rtl-002",
    role: "communication-test",
    topic: "retell-practice",
    level: "fresher",
    type: "scenario",
    question:
      "Retell practice passage 2 — read it once, then retell it out loud in your own words, without looking: \"The monthly sales report used to take our analyst almost a full day to prepare by hand. Last quarter, the team built a simple dashboard that pulls numbers directly from the sales system every morning. Now the report is ready before the morning meeting starts. One manager said she finally trusts the numbers, since everyone sees the same dashboard instead of five different spreadsheets with slightly different totals.\"",
    answer:
      "A strong retell covers the real before-and-after: a full day of manual work, now replaced by an automatic dashboard ready each morning. Example: 'The report used to take all day by hand. Now a dashboard builds it automatically, and everyone trusts it since there's only one version'. Common mistake: focusing only on the dashboard and skipping why trust improved. Fix: include the 'why it matters' detail, not just the mechanical change. For the real test: a retell with the real reason behind a change scores better than a bare fact list.",
    lookFor: [
      "retells the before/after: manual day-long process versus an automatic morning-ready dashboard",
      "includes why trust improved, not just the mechanical change",
      "uses original phrasing rather than the passage's exact wording",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "fundamentals" },
  },
  {
    id: "communication-test-rtl-003",
    role: "communication-test",
    topic: "retell-practice",
    level: "fresher",
    question: "What makes a retell weak, even when the speaker clearly understood the passage?",
    answer:
      "A weak retell often gets every fact right but delivers them as a disconnected list, with no sense of order or cause and effect. Example: naming 'new system, missed alerts, fix, better attendance' with no connecting words sounds like a list, not a retelling. Common mistake: assuming understanding the facts is the whole job, and skipping how they connect. Fix: link the facts with simple connecting words, like 'so' and 'then,' to show the real sequence. For the real test: connected facts score better than a correct but disconnected list.",
    lookFor: [
      "explains a retell can be factually correct but still weak if facts aren't connected",
      "gives a concrete example of a disconnected, list-like retell",
      "proposes using simple connecting words to show sequence and cause",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "fundamentals" },
  },
  {
    id: "communication-test-rtl-004",
    role: "communication-test",
    topic: "retell-practice",
    level: "mid",
    type: "scenario",
    question:
      "Retell practice passage 3 — read it once, then retell it out loud in your own words, without looking: \"A home health coder noticed that several charts were missing a wound stage even though the visit notes clearly described one. She raised it with her supervisor instead of guessing the stage herself. They agreed to add a quick reminder to the coding checklist. Within a month, that specific gap stopped appearing in audits. The supervisor later said the fix worked because it targeted one clear problem instead of asking everyone to simply be more careful.\"",
    answer:
      "A strong retell names the problem, the response, and why the fix worked, without quoting the passage directly. Example: 'A coder noticed missing wound stages, raised it instead of guessing. They added a checklist reminder, and the gap disappeared because it targeted one problem'. Common mistake: skipping the 'why it worked' detail at the end, which is the passage's real point. Fix: always include the stated reason behind an outcome, not just the outcome itself. For the real test: the reasoning often matters as much as the events.",
    lookFor: [
      "retells the problem, the response (raising it, not guessing), and the fix",
      "includes the stated reason the fix worked (targeted, not a vague 'be careful')",
      "uses original phrasing rather than quoting the passage",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "intermediate" },
  },
  {
    id: "communication-test-rtl-005",
    role: "communication-test",
    topic: "retell-practice",
    level: "mid",
    type: "scenario",
    question:
      "Retell practice passage 4 — read it once, then retell it out loud in your own words, without looking: \"An MIS executive was asked to automate a report her team had built by hand for three years. She first measured how long the manual version really took each week. It turned out to be under twenty minutes, not the hours everyone assumed. She decided automating it wasn't worth the effort right now, and explained her reasoning clearly to her manager, who agreed and moved on to a bigger priority instead.\"",
    answer:
      "A strong retell covers the real twist: she measured first, found it was quick already, and decided not to automate. Example: 'She was asked to automate a report, but measured it first and found it only took 20 minutes. She decided not to bother, and explained why'. Common mistake: assuming the passage ends with automation happening, and missing the real decision. Fix: check the passage's real ending before retelling, not the ending you expect. For the real test: the real outcome matters more than the expected one.",
    lookFor: [
      "correctly retells the real outcome: she measured first and decided not to automate",
      "names the real reason (it only took 20 minutes, less than assumed)",
      "doesn't assume an expected ending that differs from the passage's real one",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "intermediate" },
  },
  {
    id: "communication-test-rtl-006",
    role: "communication-test",
    topic: "retell-practice",
    level: "mid",
    question: "How much detail should a retell really include, when the passage has more facts than you can remember?",
    answer:
      "Include the 3-4 facts that carry the passage's real point, and leave out smaller details that don't change the overall story. Example: a passage's exact time of day rarely matters as much as what happened and why. Common mistake: trying to include every single detail and running out of time or losing the thread entirely. Fix: identify the main point first, then retell only what supports it. For the real test: a focused retell with the key facts beats a rushed attempt at everything.",
    lookFor: [
      "proposes focusing on the 3-4 facts that carry the main point",
      "explains why trying to include every detail backfires under time pressure",
      "commits to identifying the main point before retelling",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "intermediate" },
  },
  {
    id: "communication-test-rtl-007",
    role: "communication-test",
    topic: "retell-practice",
    level: "senior",
    type: "scenario",
    question:
      "Retell practice passage 5 — read it once, then retell it out loud in your own words, without looking: \"A hospice referral listed a vague symptom as the main reason for admission, with no clear terminal diagnosis named anywhere in the file. Rather than guessing, the coder sent a specific question back to the physician asking for the real underlying condition. The physician responded within a day with a clear answer. The coder said afterward that one careful question had saved far more time than trying to interpret an unclear chart alone.\"",
    answer:
      "A strong retell covers the real problem, the response, and the stated lesson, the question saved more time than guessing would have. Example: 'The referral had a vague symptom with no real diagnosis. The coder asked the physician directly instead of guessing, and got a fast, clear answer'. Common mistake: skipping the coder's own reflection at the end, which carries the passage's real takeaway. Fix: always check for a stated lesson or reflection near the end of a passage. For the real test: a passage's last line often holds its real point.",
    lookFor: [
      "retells the problem, the coder's response (asking, not guessing), and the outcome",
      "includes the stated lesson (one question saved more time than guessing)",
      "checks for a reflection or lesson near the end of the passage",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "advanced" },
  },
  {
    id: "communication-test-rtl-008",
    role: "communication-test",
    topic: "retell-practice",
    level: "senior",
    question: "You only partly understood a passage on the first listen. How do you still deliver a strong retell?",
    answer:
      "Retell confidently and completely around the parts you did understand, rather than apologizing or stalling over the parts you missed. Example: if you caught the problem and the outcome but missed one middle detail, retell those two parts clearly and move on. Common mistake: drawing attention to the gap by saying 'I didn't catch this part,' which reads as a bigger failure than it is. Fix: build a complete-sounding retell from what you did understand. For the real test: a confident partial retell scores better than a hesitant, apologetic one.",
    lookFor: [
      "proposes building confidently around the understood parts, not apologizing for gaps",
      "explains why drawing attention to a gap makes it seem worse than it is",
      "commits to sounding complete even with a partial understanding",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "advanced" },
  },

  // ───────────────────────── email-writing (8: 3 fresher, 3 mid, 2 senior) ─────────────────────────
  {
    id: "communication-test-eml-001",
    role: "communication-test",
    topic: "email-writing",
    level: "fresher",
    type: "scenario",
    question: "Email task 1: write a short email to your manager letting them know you'll arrive 20 minutes late tomorrow due to a doctor's appointment.",
    answer:
      "A strong version states the delay plainly, gives the real reason briefly, and confirms when you'll arrive, in that order. Example: 'I have a doctor's appointment tomorrow morning and will arrive about 20 minutes late, around 9:20 AM'. Common mistake: over-explaining the medical reason, or burying the real arrival time deep in the message. Fix: lead with the time, give one short reason, and stop there. For the real test: short and direct beats long and apologetic for a simple update like this.",
    lookFor: [
      "states the delay and the specific time plainly, near the start",
      "gives a brief reason without over-explaining personal detail",
      "keeps the email short and direct overall",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "fundamentals" },
  },
  {
    id: "communication-test-eml-002",
    role: "communication-test",
    topic: "email-writing",
    level: "fresher",
    type: "scenario",
    question: "Email task 2: write a short email to a colleague asking them to cover one of your shifts next Friday.",
    answer:
      "A strong version names the specific shift clearly, asks directly, and offers something in return if relevant. Example: 'Could you cover my Friday 2-6 PM shift next week? I'd happily cover one of yours in return.' Common mistake: being vague about which shift, forcing the colleague to ask a follow-up question. Fix: name the exact day, time, and shift upfront, every time. For the real test: a specific, direct ask is easier to say yes to than a vague one.",
    lookFor: [
      "names the specific day and time of the shift clearly",
      "asks directly rather than hinting around the request",
      "offers something in return where it fits naturally",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "fundamentals" },
  },
  {
    id: "communication-test-eml-003",
    role: "communication-test",
    topic: "email-writing",
    level: "fresher",
    question: "What's the right tone for a short workplace email, when you're not sure how formal to be?",
    answer:
      "Default to polite and plain, somewhere between overly formal and overly casual, since that fits most real workplace emails. Example: 'Could you please...' reads better than both 'Hey, can u...' and an overly stiff 'I am writing to formally request...'. Common mistake: swinging to one extreme, either too casual or too stiff, when unsure. Fix: use simple, polite, direct language as the safe default. For the real test: plain and polite is rarely wrong, even when you don't know the reader well.",
    lookFor: [
      "proposes polite, plain language as the safe default tone",
      "gives concrete examples of both extremes to avoid (too casual, too stiff)",
      "treats this as a reasonable default when the right tone is unclear",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "fundamentals" },
  },
  {
    id: "communication-test-eml-004",
    role: "communication-test",
    topic: "email-writing",
    level: "mid",
    type: "scenario",
    question: "Email task 3: write a short email to a client explaining their requested report will be delivered one day later than planned, with a brief reason.",
    answer:
      "A strong version states the new delivery date clearly, gives one real reason briefly, and avoids sounding defensive about it. Example: 'Your report will be ready Thursday instead of Wednesday, due to a late data update on our end. I apologize for the short delay.' Common mistake: over-apologizing at length, which can make a one-day delay sound like a bigger problem than it is. Fix: state the new date, one brief reason, and a short, genuine apology, then stop. For the real test: brief and direct reads as more professional than lengthy and anxious.",
    lookFor: [
      "states the new delivery date clearly and precisely",
      "gives one brief, honest reason without over-explaining",
      "avoids over-apologizing for a minor one-day delay",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "intermediate" },
  },
  {
    id: "communication-test-eml-005",
    role: "communication-test",
    topic: "email-writing",
    level: "mid",
    type: "scenario",
    question: "Email task 4: write a short email to your team summarizing three key points from today's meeting.",
    answer:
      "A strong version uses a short numbered or bulleted list for the three points, not one dense paragraph. Example: '1) Launch moved to next Monday. 2) QA needs two more days. 3) Final sign-off meeting is Friday 3 PM.' Common mistake: writing all three points as one long, run-on sentence that's hard to scan quickly. Fix: use a simple list, since a team scanning a summary email needs to find each point fast. For the real test: structure for easy scanning matters as much as the content itself.",
    lookFor: [
      "uses a short list structure for the three points, not one dense paragraph",
      "gives concrete, specific points rather than vague summaries",
      "explains why a scannable structure matters for a summary email",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "intermediate" },
  },
  {
    id: "communication-test-eml-006",
    role: "communication-test",
    topic: "email-writing",
    level: "mid",
    question: "How long should a typical workplace email be, when the test gives you no explicit word limit?",
    answer:
      "Aim for the shortest version that still covers the real point clearly, usually a few sentences, not a full page. Example: a status update needing three sentences shouldn't stretch into three paragraphs just to fill space. Common mistake: padding an email with extra sentences, assuming longer looks more thorough or effortful. Fix: write the short version first, then only add detail the reader truly needs. For the real test: concise and complete beats long and padded, since readers judge clarity, not word count.",
    lookFor: [
      "proposes aiming for the shortest version that still covers the real point",
      "explains padding doesn't read as more thorough, just longer",
      "commits to writing short first, adding detail only if truly needed",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "intermediate" },
  },
  {
    id: "communication-test-eml-007",
    role: "communication-test",
    topic: "email-writing",
    level: "senior",
    type: "scenario",
    question: "Email task 5: write a short email to a vendor firmly but politely following up on an invoice that is two weeks overdue.",
    answer:
      "A strong version states the real facts, invoice number and how overdue it is, plainly, with a clear next step, while staying polite throughout. Example: 'Invoice #4521 is now two weeks overdue. Could you confirm the payment status by Friday'? Common mistake: sounding either too soft, burying the real issue in pleasantries, or too harsh, which can damage the vendor relationship unnecessarily. Fix: state the facts plainly, ask for a specific next step, and keep the tone level. For the real test: firm and polite together is harder than either alone, and worth practicing.",
    lookFor: [
      "states the real facts (invoice number, how overdue) plainly and precisely",
      "asks for a clear, specific next step with a deadline",
      "balances firmness and politeness without sliding to either extreme",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "advanced" },
  },
  {
    id: "communication-test-eml-008",
    role: "communication-test",
    topic: "email-writing",
    level: "senior",
    question: "How should you respond, in writing, to an email that's clearly frustrated or a little rude, without escalating it?",
    answer:
      "Respond to the real content of their message, not the tone, and stay calm and factual throughout your own reply. Example: if someone writes angrily about a missed deadline, respond with the real status and next steps, not a defense of your own feelings. Common mistake: matching their tone, which escalates a frustrated email into a real conflict. Fix: address the facts and the fix, and let your calm tone speak for itself. For the real test: staying factual under a frustrated tone is itself part of what's being tested.",
    lookFor: [
      "proposes responding to the real content, not matching the frustrated tone",
      "gives a concrete example of staying factual despite an angry message",
      "recognizes staying calm under a difficult tone is itself part of the skill being tested",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "advanced" },
  },

  // ───────────────────────── pacing-pronunciation (7: 2 fresher, 3 mid, 2 senior) ─────────────────────────
  {
    id: "communication-test-pace-001",
    role: "communication-test",
    topic: "pacing-pronunciation",
    level: "fresher",
    question: "Why is speaking slightly slower than your normal conversational pace often better for these tests?",
    answer:
      "A slightly slower pace gives the system or listener a clearer chance to catch each word correctly, with less risk of words blurring together. Example: rushed speech can merge 'going to' into something that sounds unclear, where a slightly slower pace keeps both words distinct. Common mistake: speaking at full natural speed to sound fluent, which can really reduce clarity. Fix: slow down just slightly from your normal pace, not to a crawl. For the real test: clear and slightly slower usually scores better than fast and blurred.",
    lookFor: [
      "explains a slightly slower pace improves clarity, with a concrete example",
      "rejects full natural speed as always the best choice for clarity",
      "proposes a slight, not extreme, pace reduction",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "fundamentals" },
  },
  {
    id: "communication-test-pace-002",
    role: "communication-test",
    topic: "pacing-pronunciation",
    level: "fresher",
    question: "Why does mumbling the ends of words hurt your score, even if the beginning of each word is clear?",
    answer:
      "A word's ending often carries real grammatical information, like a plural or past tense, that changes the sentence's real meaning. Example: 'walk' versus 'walked' differ only at the end, and a mumbled ending can make the system hear the wrong one. Common mistake: focusing energy on starting each word clearly and letting the ending trail off. Fix: practice finishing each word with the same clarity you start it with. For the real test: a word's ending matters as much as its beginning.",
    lookFor: [
      "explains word endings often carry real grammatical meaning (tense, plurals)",
      "gives a concrete example of a meaning-changing ending (walk vs walked)",
      "proposes finishing words with the same clarity as the start",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "fundamentals" },
  },
  {
    id: "communication-test-pace-003",
    role: "communication-test",
    topic: "pacing-pronunciation",
    level: "mid",
    question: "How should you handle a short pause when you're thinking, without it sounding like you've frozen?",
    answer:
      "A short, natural filler sound, like a brief 'hmm,' reads better than total silence, which can sound like the system stopped recording. Example: a half-second pause with no sound at all can feel longer and more alarming than the same pause filled with a soft 'uh'. Common mistake: staying completely silent while thinking, worried that any sound counts against you. Fix: use a brief, natural filler sound instead of total silence when you truly need a moment. For the real test: a tiny natural pause sounds more confident than dead silence.",
    lookFor: [
      "proposes a brief natural filler sound over total silence when thinking",
      "explains why total silence can read as worse than a small natural pause",
      "keeps the filler brief and natural, not a long stall",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "intermediate" },
  },
  {
    id: "communication-test-pace-004",
    role: "communication-test",
    topic: "pacing-pronunciation",
    level: "mid",
    question: "Why does reading a long sentence in one unbroken rush of speech hurt clarity, even if every word is pronounced correctly?",
    answer:
      "A long sentence spoken without any natural breaks can blur together, even with correct individual words, since listeners need small pauses to process meaning. Example: a sentence with two or three separate ideas benefits from a brief pause at each natural break point, like after a comma. Common mistake: treating any pause as a sign of hesitation, and avoiding pauses entirely. Fix: use short, natural pauses at real sentence breaks, not mid-word. For the real test: a few natural pauses read as confident, not hesitant.",
    lookFor: [
      "explains an unbroken rush of speech can blur meaning even with correct words",
      "proposes natural pauses at real sentence breaks (commas, clause boundaries)",
      "rejects treating every pause as hesitation",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "intermediate" },
  },
  {
    id: "communication-test-pace-005",
    role: "communication-test",
    topic: "pacing-pronunciation",
    level: "mid",
    question: "How would you practice pacing for these tests without access to real practice software?",
    answer:
      "Record yourself speaking a passage aloud, then listen back for rushed sections or unclear word endings, using only a phone's voice recorder. Example: recording the same short paragraph three times and comparing them often reveals one noticeably clearer, better-paced version. Common mistake: practicing speaking without ever listening back, which means never really noticing your own pacing issues. Fix: always listen back to a recording, don't just practice speaking blind. For the real test: self-recording is a real, free way to catch pacing problems before the real one.",
    lookFor: [
      "proposes self-recording with a basic phone recorder as a real practice method",
      "explains why listening back matters, not just practicing speaking",
      "gives a concrete practice method (recording the same passage multiple times)",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "intermediate" },
  },
  {
    id: "communication-test-pace-006",
    role: "communication-test",
    topic: "pacing-pronunciation",
    level: "senior",
    question: "How would you coach someone whose pronunciation is clear in isolated words but unclear in full, connected sentences?",
    answer:
      "Have them practice full sentences directly, not isolated words, since connected speech has its own real rhythm and sound-blending rules words alone don't show. Example: 'want to' often blends into something close to 'wanna' in natural connected speech, which isolated-word practice would never reveal. Common mistake: drilling individual words repeatedly, assuming clear words automatically combine into clear sentences. Fix: practice full, real sentences, since that's the real skill being tested. For the real test: sentence-level practice matters more than isolated-word drilling.",
    lookFor: [
      "identifies the real gap as connected speech, not isolated-word pronunciation",
      "gives a concrete example of natural sound-blending in connected speech",
      "proposes practicing full sentences, not isolated words",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "advanced" },
  },
  {
    id: "communication-test-pace-007",
    role: "communication-test",
    topic: "pacing-pronunciation",
    level: "senior",
    question: "A candidate asks whether they should slow down so much that it sounds unnatural, just to be extra safe. What do you tell them?",
    answer:
      "No, since an unnaturally slow pace can itself read as a fluency problem, trading one issue for a different one. Example: speech so slow it has long gaps between every word can sound less confident than speech at a natural, slightly careful pace. Common mistake: over-correcting pace so far that it creates a new, different problem. Fix: aim for 'slightly slower than normal,' not 'as slow as possible'. For the real test: moderate, natural pacing beats both rushed and artificially slow speech.",
    lookFor: [
      "rejects extreme slowness as a safe default, explaining why it backfires",
      "gives a concrete example of unnaturally slow speech reading as less confident",
      "proposes a moderate target: slightly slower than normal, not as slow as possible",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "advanced" },
  },

  // ───────────────────────── ai-era (6: 2 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "communication-test-ai-001",
    role: "communication-test",
    topic: "ai-era",
    level: "fresher",
    question: "Is it honest to use an AI tool to generate practice retell passages or email prompts while preparing for the real test?",
    answer:
      "Yes, since you're still the one doing the real work, retelling or writing the response yourself, not having AI do it for you. Example: asking an AI tool for a short practice passage to retell is fine. Asking it to write your retell for you defeats the whole purpose. Common mistake: confusing 'AI helps me generate practice material' with 'AI does the real practice for me'. Fix: use AI only to generate prompts, never to produce your own spoken or written answer. For the real test: the skill being tested is yours, not a tool's.",
    lookFor: [
      "correctly distinguishes AI generating practice prompts from AI doing the real practice",
      "gives a concrete example of the acceptable versus unacceptable use",
      "states clearly that the tested skill must remain the candidate's own",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "fundamentals" },
  },
  {
    id: "communication-test-ai-002",
    role: "communication-test",
    topic: "ai-era",
    level: "fresher",
    question: "Could you use an AI tool during the real, live test to help write your email response?",
    answer:
      "No, that would misrepresent your real writing ability, which is exactly what the employer is trying to assess. Example: a live, proctored test exists directly to check your own skill, not a tool's output typed through you. Common mistake: assuming a quick AI assist is a harmless shortcut rather than a real integrity problem. Fix: treat the live test the same as any other assessment where outside help isn't allowed. For the real test: never use AI assistance during the live assessment itself.",
    lookFor: [
      "correctly states using AI during the live test misrepresents the candidate's real ability",
      "treats this as a real integrity issue, not a harmless shortcut",
      "commits to relying only on their own skill during the live assessment",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "fundamentals" },
  },
  {
    id: "communication-test-ai-003",
    role: "communication-test",
    topic: "ai-era",
    level: "mid",
    question: "How could an AI tool reasonably help you improve your writing before the real test, without crossing into dishonest practice?",
    answer:
      "Use it to review something you already wrote yourself, and explain what's unclear or grammatically off, not to rewrite it for you. Example: writing your own practice email first, then asking an AI tool to point out unclear sentences, keeps the real writing work yours. Common mistake: asking AI to 'improve' your draft, then submitting its improved version as your own practice. Fix: ask for feedback and explanation, not a rewritten replacement. For the real test: AI as a feedback tool is fine; AI as a ghostwriter isn't.",
    lookFor: [
      "proposes using AI for feedback on the candidate's own writing, not rewriting it",
      "gives a concrete example of the acceptable workflow (write first, then ask for feedback)",
      "clearly separates feedback from ghostwriting as the real line",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "intermediate" },
  },
  {
    id: "communication-test-ai-004",
    role: "communication-test",
    topic: "ai-era",
    level: "mid",
    question: "An AI pronunciation app tells you your accent 'needs fixing.' How should you treat that feedback?",
    answer:
      "Treat it as one data point about clarity, not a judgment that your accent itself is wrong or needs to disappear. Example: the app might be flagging a truly unclear sound, or it might simply be unfamiliar with a common, perfectly clear regional pronunciation. Common mistake: assuming an app's feedback is always correct and trying to erase your natural accent entirely. Fix: focus on real clarity issues the feedback points to, not accent elimination as a goal. For the real test: clarity matters, not sounding like a specific accent.",
    lookFor: [
      "treats AI pronunciation feedback as one data point, not an absolute judgment",
      "explains the real goal is clarity, not accent elimination",
      "names a concrete reason the feedback might be flagging something other than a real clarity issue",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "intermediate" },
  },
  {
    id: "communication-test-ai-005",
    role: "communication-test",
    topic: "ai-era",
    level: "senior",
    question: "A friend offers to let an AI tool sit in and whisper suggested answers during their live spoken test over a call. What's wrong with this, beyond it being against the rules?",
    answer:
      "It would produce a hire decision based on someone else's real ability, not theirs. That sets them up to fail once the real job requires that skill daily. Example: a job needing constant real-time spoken English would quickly expose a gap a cheated test score hid. Common mistake: treating a test score as the only thing at stake, ignoring the real job performance that follows it. Fix: tell them honestly that a cheated score just delays a harder problem, not solves it. For the real test: an inflated score creates a bigger real-world problem later.",
    lookFor: [
      "explains the real cost: a hire decision based on ability the candidate doesn't really have",
      "connects this to a concrete future consequence (the job itself requiring the real skill)",
      "frames cheating as delaying a harder problem, not solving anything",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "advanced" },
  },
  {
    id: "communication-test-ai-006",
    role: "communication-test",
    topic: "ai-era",
    level: "senior",
    question: "How would you advise an HR team evaluating AI-based pronunciation and fluency scoring tools for their own hiring process?",
    answer:
      "Check the tool against real human judgment on a sample of calls first, rather than trusting an automated score blindly from day one. Example: run the same 20 candidate recordings through both the tool and a human reviewer. That reveals where the tool's scoring disagrees with real human judgment. Common mistake: adopting a scoring tool purely because it's fast and automated, without checking it against real outcomes. Fix: validate the tool against human judgment before relying on its score alone. For the real test, from an evaluator's seat: a fast score that's wrong is worse than a slower one that's right.",
    lookFor: [
      "proposes validating the tool against real human judgment on a sample before trusting it",
      "gives a concrete validation method (comparing tool scores to human reviewer scores)",
      "rejects adopting a tool purely for speed without checking its real accuracy",
    ],
    lesson: { academy: "exams", technology: "english-language", section: "advanced" },
  },
];
