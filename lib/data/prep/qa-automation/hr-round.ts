// QA & Test Automation workbook: the HR or hiring-manager round.
import type { PrepSection } from "../types";
import { qa } from "./sources";

export const hrRound: PrepSection = {
  slug: "hr-round",
  title: "HR round",
  intro: "Eight questions from the HR or hiring-manager round, with answers shaped for QA and automation roles. Replace each example with something you really did.",
  items: [
    qa("h01", { level: "Basic", title: "Tell me about yourself.", tags: ["introduction"],
      answer: "Ninety seconds, three parts. **Now:** \"I'm a <current role> who tests web applications and automates the repetitive checks\" (or \"a manual tester moving into automation\"). **Proof:** two concrete things: \"I built a Playwright suite with page objects and an API layer that runs on every pull request, and I fixed a flaky test by replacing a sleep with a condition wait.\" **Why this job:** \"I like finding problems before users do, and your product <their product> has the kind of checkout flow I enjoy testing.\" Then stop." }),
    qa("h02", { level: "Basic", title: "Why testing, and not development?", tags: ["motivation"],
      answer: "A real reason plus evidence: \"I like understanding how things break and making sure they don't break for users. I code every day, but my product is confidence: tests, tools and clear information for the team. When I found <a bug> in <project>, I enjoyed tracing it more than building the feature.\" Avoid suggesting testing is a step towards a 'real' developer job; teams hear that as you leaving soon." }),
    qa("h03", { level: "Intermediate", title: "Tell me about the most important bug you found.", tags: ["behavioural", "star"],
      answer: "STAR, with the action longest: \"Orders could be placed for more items than the limit (situation). I was testing the cart (task). Boundary tests at 10 and 11 showed 11 was accepted; I reproduced it through the API too, wrote it up with steps and the failing test, and suggested where the check was off by one (action). It was fixed before release, and the boundary test now runs on every pull request (result).\" Say why it mattered to users or the business." }),
    qa("h04", { level: "Intermediate", title: "A developer disagrees that your bug is a bug. What do you do?", tags: ["conflict"],
      answer: "\"I go back to the source of truth together: the requirement, the acceptance criteria or the contract, and the user impact, with my evidence. If the spec is unclear, I ask the product owner to decide and we record the decision. Then I update the test either way. I want us to agree what *should* happen; it's not about who was right.\"" }),
    qa("h05", { level: "Intermediate", title: "The release is tomorrow and testing isn't finished. What do you do?", tags: ["pressure", "risk"],
      answer: "\"I'd say clearly what has and hasn't been tested, ranked by risk, and what could go wrong in the untested parts. Then the team decides with real information: ship as planned, ship with the risky feature behind a flag, or delay. I'd never quietly sign off on something I hadn't tested. Afterwards I'd look at why testing ran out of time, so it doesn't repeat.\"" }),
    qa("h06", { level: "Intermediate", title: "How do you keep your skills current?", tags: ["learning"],
      answer: "\"I follow the release notes of the tools we use (Playwright ships breaking changes in minor versions, so I read them before upgrading), try new features on a practice app before bringing them to the team, and read the official docs rather than old blog posts. Recently I <learned or changed something>.\" Name one real example." }),
    qa("h07", { level: "Basic", title: "What do you do when you have nothing to test?", tags: ["initiative"],
      answer: "\"That's when I improve the suite: fix the flakiest test, speed up the slowest, add tests for an area we had an escape in, or do exploratory sessions on older features nobody looks at. I'd also review upcoming stories with the team, since finding a gap in a requirement is the cheapest bug fix there is.\"" }),
    qa("h08", { level: "Basic", title: "Where do you see yourself in a few years?", tags: ["career"],
      answer: "Tie it to the role: \"Leading test strategy for a product area, designing frameworks other people enjoy using, and helping developers write better tests too. I'd like to go deeper on <API and performance testing, or accessibility, or SDET work> here.\" Keep it realistic and connected to their work." }),
  ],
};
