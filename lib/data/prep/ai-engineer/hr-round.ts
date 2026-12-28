// AI Engineer workbook: the HR or hiring-manager round.
import type { PrepSection } from "../types";
import { qa } from "./sources";

export const hrRound: PrepSection = {
  slug: "hr-round",
  title: "HR round",
  intro: "Eight questions from the HR or hiring-manager round, with answers shaped for an AI engineer role. Replace each example with something you really did.",
  items: [
    qa("h01", { level: "Basic", title: "Tell me about yourself.", tags: ["introduction"],
      answer: "Ninety seconds, three parts. **Now:** \"I'm a <current role> who builds features on top of language models\" (or \"a backend developer moving into AI engineering\"). **Proof:** two concrete things: \"I built a RAG bot with hybrid retrieval and a CI eval gate, and an MCP server whose tools are scoped to the caller's organisation.\" **Why this job:** \"I like making AI features dependable, and your product <their product>.\" Then stop." }),
    qa("h02", { level: "Basic", title: "Why AI engineering?", tags: ["motivation"],
      answer: "A real reason plus evidence: \"I like the engineering problem: a demo takes a day, but making it right, safe and cheap for every real user is the real work. I found that out building <project>, where the hard part was the eval, not the prompt.\" Avoid \"because AI is the future\": everyone says it." }),
    qa("h03", { level: "Intermediate", title: "Tell me about a time an AI feature you built went wrong.", tags: ["behavioural", "star"],
      answer: "STAR, with the action longest: \"Our bot quoted an outdated refund policy (situation). I owned retrieval (task). I traced it to a superseded article ranking first, added a status filter, added the failing questions to the golden set and told support which conversations were affected (action). The CI gate now catches it, and the team added status metadata to every source (result).\" Own the mistake; show what changed." }),
    qa("h04", { level: "Intermediate", title: "A manager wants an AI agent for everything. What do you say?", tags: ["stakeholders"],
      answer: "\"I'd start from the problem and the cost of a mistake. For fixed steps, a workflow is cheaper and easier to test; an agent earns its place when the steps really depend on what it finds. I'd propose a small pilot with a golden set and a success metric, so we decide with numbers.\" Shows judgement without saying no." }),
    qa("h05", { level: "Intermediate", title: "How do you keep up with a field that changes every month?", tags: ["learning"],
      answer: "\"I follow the official changelogs and deprecation pages of the providers we use, read the specs for what we build on (like MCP), and try new things on a small eval before believing a benchmark. I keep notes on what changed and when, because a lot of blog advice is out of date within months.\" Name one recent change you handled." }),
    qa("h06", { level: "Intermediate", title: "How do you explain an AI system's limits to non-technical people?", tags: ["communication"],
      answer: "\"Plainly and with examples: what it does well, how often it's wrong on our tests, what happens when it's wrong (it hands over), and what it must never do. I show a few real failures, not only the successes, so expectations are set before launch.\"" }),
    qa("h07", { level: "Intermediate", title: "What would you do if asked to build something you thought was unsafe or unfair?", tags: ["ethics"],
      answer: "\"Raise it early and specifically: what could go wrong, for whom, and a safer alternative, like a human review step, a narrower scope or more testing. Most of the time the concern is shared once it's stated clearly. If it isn't, I'd escalate through the proper channel rather than quietly build it.\" Calm, specific, constructive." }),
    qa("h08", { level: "Basic", title: "Where do you see yourself in a few years?", tags: ["career"],
      answer: "Tie it to the role: \"Leading the design of AI features end to end: retrieval, agents, evals and safety, and helping the team set good practices, like eval gates and prompt reviews. I'd like to go deeper on <evaluation, agents or security> here.\" Keep it realistic and connected to their work." }),
  ],
};
