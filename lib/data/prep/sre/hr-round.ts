// SRE workbook: the HR or hiring-manager round.
import type { PrepSection } from "../types";
import { qa } from "./sources";

export const hrRound: PrepSection = {
  slug: "hr-round",
  title: "HR round",
  intro: "Eight questions from the HR or hiring-manager round, with answers shaped for SRE roles. Replace each example with something you really did.",
  items: [
    qa("h01", { level: "Basic", title: "Tell me about yourself.", tags: ["introduction"],
      answer: "Ninety seconds, three parts. **Now:** \"I'm a <current role> who keeps <kind of system> running, and I spend most of my time on monitoring, incidents and automation.\" **Proof:** two concrete things: \"I replaced our threshold alerts with SLO burn-rate alerts and pages dropped by half; I led the response to a payment outage and wrote the postmortem.\" **Why this job:** \"Your team runs <their system> at a scale I want to learn from.\" Then stop." }),
    qa("h02", { level: "Basic", title: "Why SRE?", tags: ["motivation"],
      answer: "Give a real reason with evidence: \"I like the engineering side of operations: turning a noisy pager into a few meaningful alerts, or replacing a manual task with something safe and automatic. After the outage at <project>, I enjoyed the postmortem and the fixes more than the feature work.\" Avoid \"I want to stop coding\": SRE is software engineering applied to operations." }),
    qa("h03", { level: "Intermediate", title: "Tell me about an incident you handled.", tags: ["behavioural", "incidents"],
      answer: "Use **STAR** and keep it blameless.\n\n- **Situation:** \"Card payments started failing at 02:10; about 8% of users in one zone.\"\n- **Task:** \"I was on call and took the IC role.\"\n- **Action:** \"I declared a SEV2, drained the zone within 20 minutes while the ledger team investigated, and sent updates every 30 minutes.\"\n- **Result:** \"Impact ended at 02:50. The postmortem found a config push with no staged rollout; we added validation and staged rollout.\"\n\nInterviewers listen for: mitigating before root cause, clear communication, and what changed afterwards." }),
    qa("h04", { level: "Intermediate", title: "Tell me about a mistake you made in production.", tags: ["behavioural", "ownership"],
      answer: "Pick a real one, own it in one sentence, and spend most of the answer on what you fixed in the **system**: \"I ran a cleanup script against the wrong environment. I noticed from the count it printed, stopped it, and restored the two deleted items from backup within an hour. Then I changed the script to dry-run by default, show the environment and refuse counts above a limit, and we added that pattern to every ops script.\" It shows honesty and blameless thinking at once." }),
    qa("h05", { level: "Intermediate", title: "How do you handle pushback from developers on reliability work?", tags: ["behavioural", "collaboration"],
      answer: "Use data and shared rules instead of opinions: \"We agreed an SLO and an error-budget policy with the product team up front. When the budget ran out after two bad releases, the policy, not me, said we pause features for reliability work. I helped them fix the top two causes so they could ship again quickly.\" Show you see developers as partners and that the budget also lets them move **faster** when things are healthy." }),
    qa("h06", { level: "Intermediate", title: "How do you feel about being on call?", tags: ["on-call"],
      answer: "Be honest and positive: \"I'm happy to be on call; it's how you learn a system. What I look for is a healthy rotation: enough people, pages that are actionable, and time to fix the causes. In my last team I reduced pages by deleting alerts nobody acted on.\" It's fair to ask them in return about pages per shift and how follow-ups are handled." }),
    qa("h07", { level: "Basic", title: "What are your salary expectations?", tags: ["salary"],
      answer: "Research first, give a range, and stay flexible: \"Based on the role and what I've seen for SRE roles at this level in <city>, I'm looking for <range>, depending on the whole package.\" Use current data from several sources, and see the pay note in the doubts section for approximate ranges with their date. Never give a number before you understand the role's on-call load and level." }),
    qa("h08", { level: "Basic", title: "Do you have any questions for us?", tags: ["questions"],
      answer: "Always yes. Good SRE questions:\n\n- \"How many pages does a typical on-call shift get, and how many are out of hours?\"\n- \"Do you have SLOs and an error-budget policy? What happens when the budget runs out?\"\n- \"What share of the team's time goes to toil versus engineering?\"\n- \"Tell me about a recent postmortem and what changed because of it.\"\n\nThe answers tell you more about the job than the job description does." }),
  ],
};
