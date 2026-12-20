// DevOps workbook: "HR and manager round". Outputs come from the stored runs (sources.ts).
import type { PrepSection } from "../types";
import { qa } from "./sources";

export const hrRound: PrepSection = {
  slug: "hr-round",
  title: "HR and manager round",
  intro: "Ten questions that decide between two good engineers. Change the sample answers to your own true story; invented stories fall apart at the second question.",
  items: [
    qa("h01", {
      level: "Basic",
      title: "Tell me about yourself",
      tags: ["introduction"],
      answer: `Use 60 to 90 seconds: now, before, next.

"I am a DevOps engineer with three years at a logistics company. I look after the pipelines for 14 services and our Kubernetes cluster. Before that, I worked in application support, so I know how an outage feels for users. Last year, I cut our release time from two hours to fifteen minutes. I am looking for a team where I can do more infrastructure as code."

End there and let them ask.`,
    }),
    qa("h02", {
      level: "Scenario",
      title: "Tell me about an outage you handled",
      tags: ["outage","star"],
      answer: `Tell it in five short parts: situation, my task, action, result, lesson.

"On a Monday, the payment page failed for 20 minutes. I was on call. I saw that errors had started right after a release, so I rolled back first and looked for the cause second. A new setting was missing in production. Afterwards, I added a check to the pipeline that compares the settings. It has caught two similar mistakes."

Say "I" for your part and "we" for the team's. Include one thing you would do better.`,
    }),
    qa("h03", {
      level: "Basic",
      title: "Are you comfortable with on-call work?",
      tags: ["on-call"],
      answer: `Be honest, and ask for details. "Yes, I have been on call one week in six. I would like to understand how it works here: how many people share it, how many calls come at night, and whether there is time off or pay for it."

If you have never done it, say so, and say what you need: good runbooks and a second person for the first weeks. If you cannot do nights, say it now and not after the offer.`,
    }),
    qa("h04", {
      level: "Basic",
      title: "What is your notice period?",
      tags: ["notice period"],
      answer: `Give the true number, and what can change it. "It is 60 days. My manager may agree to 45 after a handover, but I cannot promise that yet."

Do not promise "immediately" to win the offer. And do not stop working well during your notice period: in this field, teams talk to each other.`,
    }),
    qa("h05", {
      level: "Basic",
      title: "Why do you want to leave your job?",
      tags: ["motivation"],
      answer: `Talk about where you are going, not what you are running from. "I have learned a lot about pipelines. The next step for me is Kubernetes at a larger scale, and my company runs only a few services."

Never speak badly about your manager or colleagues, even if it is true. If you lost your job, say so in one sentence and move on to what you have done since then.`,
    }),
    qa("h06", {
      level: "Scenario",
      title: "A developer wants to skip the tests to release today. What do you say?",
      tags: ["conflict","quality"],
      answer: `Start with the reason: "What happens if it goes out tomorrow?" Sometimes the pressure is real.

Then offer a safe way: run only the important tests, release to a small group, or put the change behind a flag. If the risk stays high, let the product owner decide with the facts in writing.

The interviewer wants to see that you are neither a wall nor a door without a lock.`,
    }),
    qa("h07", {
      level: "Intermediate",
      title: "What salary do you expect?",
      tags: ["salary"],
      answer: `Prepare a range from current job adverts in your city and for your level. Give the range, and explain it with the role: "For a role with on-call duty and Kubernetes, I expect between X and Y. I am flexible if the whole package fits."

Ask what the package includes: fixed and variable parts, on-call pay, insurance, training. If they ask for your current salary, you may say that you prefer to talk about this role.`,
    }),
    qa("h08", {
      level: "Intermediate",
      title: "How do you keep learning?",
      tags: ["learning"],
      answer: `Name a habit, not a list of websites. "One hour on Friday. I read the release notes of the tools we use and try one thing on a local cluster. Last month, I tested the Gateway API and wrote half a page for the team on whether we should move."

Have one recent example ready. The next question is always: "What did you learn last month?"`,
    }),
    qa("h09", {
      level: "Scenario",
      title: "You have three urgent requests at once. How do you decide?",
      tags: ["priorities"],
      answer: `Ask two questions about each: how many users does it hurt, and can it wait without getting worse?

"Production problems first, then whatever blocks many people, then the rest. I tell the other two when I will start, so nobody waits without knowing. If two are equal, I ask my lead to choose, because that is a business decision."

Give a real example. And mention that work which is always urgent needs a fix at the source.`,
    }),
    qa("h10", {
      level: "Basic",
      title: "Do you have questions for us?",
      tags: ["questions"],
      answer: `Always ask two or three. Good ones for this role:

- "How does a change get from a laptop to production today, and what would you like to improve?"
- "What was your last big incident, and what did you change after it?"
- "How much of the work is planned, and how much is tickets?"
- "What should I have done after three months for you to say that it was a good choice?"

The answers also tell you whether you want the job.`,
    }),
  ],
};
