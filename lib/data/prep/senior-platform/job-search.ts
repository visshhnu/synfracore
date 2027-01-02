// Senior platform workbook: job search. A tracker, referrals, reading job
// descriptions, questions for architects, salary talk (no figures: owner
// rule, Approx. label) and pay-for-interview schemes as fraud (warning signs
// only, never how they work).
import type { PrepSection } from "../types";
import { APPROX_RULE, L, note, qa } from "./sources";

const T = ["job-search"];

export const jobSearch: PrepSection = {
  slug: "job-search",
  title: "Job search",
  intro: "A senior job search is a small project: track it, use your network, read each job description carefully, and negotiate calmly. This section also covers one thing to refuse outright: anyone who asks you for money to get an interview.",
  items: [
    note("js01", { level: "Basic", title: "A simple tracker", tags: [...T, "tracker"],
      body: [
        { md: "A spreadsheet is enough. One row per application; update it the same day." },
        { table: { columns: ["Column", "Why"], rows: [
          ["Company (type: product, services, GCC) and role", "Patterns differ by company type"],
          ["Source (referral, recruiter, direct)", "Shows where your interviews really come from"],
          ["Date applied, last contact, next step", "So nothing goes quiet without you noticing"],
          ["Rounds done, with the one question that surprised you", "Your study list for the next loop"],
          ["Design rubric score, coding result", "Shows which skill to practise this week"],
          ["Pay range discussed (with its date)", "So you compare offers on facts"],
        ] } },
      ] }),
    qa("js02", { level: "Basic", title: "Referrals: how to ask", tags: [...T, "referrals"],
      answer: "Ask people who know your work, with a short message that makes it easy: the role link, two lines on why you fit, and your resume. \"Would you be comfortable referring me? No worries if not.\" Thank them whatever happens, and tell them the outcome. A referral usually gets your resume read; it does not skip the rounds." }),
    qa("js03", { level: "Intermediate", title: "Reading a job description: must-have versus wish list", tags: [...T, "job-description"],
      answer: `Most senior descriptions mix a few real needs with a wish list. Find the real needs: what is repeated, what is in the first lines, and what the team does day to day. If you have most of the real needs, apply. Then map each line to the question you will likely get with ${L("senior-loop", "the decoder (lp03)")}, and prepare a true story or lab for each.` }),
    qa("js04", { level: "Intermediate", title: "Tailoring your resume for each role, honestly", tags: [...T, "resume"],
      answer: `Reorder, do not invent: lead with the experience that matches the role's real needs, use their words where they describe what you actually did, and cut what is irrelevant. Every line must still pass ${L("resume", "the three-probe test")}. Keep lab work in its own section.` }),
    qa("js05", { level: "Advanced", title: "Questions to ask an architect or principal engineer", tags: [...T, "questions"],
      answer: "- \"What is the platform's biggest technical debt, and is there a plan for it?\"\n- \"How are architecture decisions made and written down here?\"\n- \"What does a product team have to do today to get a new service into production?\"\n- \"What broke most recently, and what changed because of it?\"\n- \"Where do you want the platform to be in two years, and what is in the way?\"\n\nThe answers tell you how the team thinks, and asking them shows you think at that level too." }),
    qa("js06", { level: "Intermediate", title: "Salary talk: how to discuss pay", tags: [...T, "salary"],
      answer: `Do your research first from more than one current source for the role, the city and the company type, and write down each source with its date. When asked, give a range based on that research and your current package, and say what it includes (fixed, variable, benefits). It is fine to ask for their range first. Compare offers on the total and on the things that matter to you (on-call, learning, notice period). ${APPROX_RULE}` }),
    qa("js07", { level: "Basic", title: "Pay-for-interview and pay-for-placement schemes are fraud", tags: [...T, "fraud", "safety"],
      answer: "Any request for money to get you an interview, a referral, a \"guaranteed\" placement, an offer letter or a visa is a warning sign of fraud. Legitimate employers and their recruiters do not charge candidates. Warning signs: payment before any interview, pressure to pay quickly, offers that arrive without a real interview, personal messaging apps instead of company e-mail, and requests for ID documents or bank details early on. What to do: do not pay, do not share documents, check the company's official careers page for the role, and report the message to the platform where you found it and, if you lost money, to the police's cyber-crime reporting channel in your country." }),
    qa("js08", { level: "Basic", title: "Keeping going when it takes months", tags: [...T, "resilience"],
      answer: "Senior searches often take months, because there are fewer roles and more rounds. Keep a steady weekly rhythm (applications, one mock, coding reps), review your tracker for patterns (if you always fail one round type, practise that), and take a week off when needed. Rejections are about a fit on a given day, not a verdict on your career." }),
  ],
};
