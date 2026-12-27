// Data Engineer workbook: the HR round.
import type { PrepSection } from "../types";
import { qa } from "./sources";

export const hrRound: PrepSection = {
  slug: "hr-round",
  title: "HR round",
  intro: "Eight questions from the HR or hiring-manager round, with answers shaped for a data engineering role. Replace each example with something you really did.",
  items: [
    qa("h01", { level: "Basic", title: "Tell me about yourself.", tags: ["introduction"],
      answer: "Ninety seconds, three parts. **Now:** \"I'm a <current role> who builds data pipelines\" (or \"moving from analysis into data engineering\"). **Proof:** two concrete things: \"I built an idempotent daily load with a MERGE and tests, and a dbt project with incremental models and a snapshot; I traced a wrong revenue figure to duplicate order versions.\" **Why this job:** \"I like making data reliable, and your team runs <their stack or domain>.\" Then stop." }),
    qa("h02", { level: "Basic", title: "Why data engineering?", tags: ["motivation"],
      answer: "A real reason plus evidence: \"I enjoy the engineering side of data: making something run every day without anyone thinking about it. In my last role I spent more time fixing the data feeding the reports than building the reports, and I liked that part best. Since then I've <projects, courses, certifications>.\"" }),
    qa("h03", { level: "Intermediate", title: "Tell me about a time a pipeline you owned broke.", tags: ["behavioural", "star"],
      answer: "STAR, with the action longest: \"A daily load doubled the revenue for one day after a retry (situation). I owned the pipeline (task). I found the plain insert wasn't idempotent, removed the duplicate day, switched to replace-the-partition, added a unique test and told the report users what happened (action). It hasn't recurred, and the team adopted the pattern for other loads (result).\"" }),
    qa("h04", { level: "Intermediate", title: "How do you deal with a stakeholder who keeps changing requirements?", tags: ["stakeholders"],
      answer: "\"I write down what we agreed (the metric definitions, the grain, the deadline) and share it. When a change comes, I show its cost: what moves and what it breaks. I build in small steps, so changes are cheap, and I ask about the decision the report supports, which often settles what they really need.\"" }),
    qa("h05", { level: "Basic", title: "Are you comfortable with on-call?", tags: ["on-call"],
      answer: "Answer honestly, and ask about it: \"Yes; pipelines run at night, and I'd rather be reachable than let a report be wrong at 08:00. How is your rota organised, how often are people paged, and what do you do to reduce noisy alerts?\" The last question shows you care about fixing causes." }),
    qa("h06", { level: "Intermediate", title: "Tell me about a mistake you made.", tags: ["behavioural"],
      answer: "A real, moderate one; own it in one sentence; spend the rest on what changed: \"I deployed a model change without checking a downstream dashboard; a column disappeared from it. I rolled back, told the owner, and since then I check lineage before merging and our CI runs the downstream models.\"" }),
    qa("h07", { level: "Basic", title: "Where do you see yourself in three years?", tags: ["career"],
      answer: "A believable path: \"Owning a domain's pipelines end to end, then moving towards platform or architecture work: designing how the team ingests, models and checks data. I'd like to get deep in <streaming / one cloud / analytics engineering> on the way.\"" }),
    qa("h08", { level: "Basic", title: "Do you have questions for us?", tags: ["questions"],
      answer: "Two or three that show you understand the work: \"What does the data stack look like, and what are you changing this year?\" \"How do you find out a pipeline produced wrong data: tests, users, or both?\" \"What would make someone in this role successful after six months?\" Leave salary to the stage where they raise it." }),
  ],
};
