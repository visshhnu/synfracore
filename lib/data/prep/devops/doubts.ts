// DevOps workbook: "Common doubts". Outputs come from the stored runs (sources.ts).
import type { PrepSection } from "../types";
import { qa } from "./sources";

export const doubts: PrepSection = {
  slug: "doubts",
  title: "Common doubts",
  intro: "Ten honest answers about the job, the titles and the interview rounds.",
  items: [
    qa("w01", {
      level: "Basic",
      title: "What does a DevOps engineer do all day?",
      tags: ["role"],
      answer: `Most days mix four things: keeping pipelines working, changing infrastructure through code, helping developers with a failed deployment, and improving something small so the same problem does not return. Some weeks add on-call duty.

Describe it with results, not tools: "I cut the release from two hours to fifteen minutes" is stronger than "I use Jenkins".`,
    }),
    qa("w02", {
      level: "Basic",
      title: "DevOps, SRE or Platform engineer: what is the difference?",
      tags: ["role","sre","platform"],
      answer: `- **DevOps engineer**: helps teams deliver software; pipelines, infrastructure as code, deployments.
- **SRE** (site reliability engineer): keeps a service reliable; SLOs, incidents, capacity, and code that removes manual work.
- **Platform engineer**: builds an internal product (templates, a portal, shared clusters) that other developers use by themselves.

Companies mix the titles freely. Read the duties in the job advert, and ask in the interview: "Who carries the pager, and who owns the pipelines?"`,
    }),
    qa("w03", {
      level: "Basic",
      title: "Do I need to be a programmer?",
      tags: ["skills"],
      answer: `You need to read code and to write scripts with confidence. Bash plus one language (usually Python or Go) covers most jobs. Nobody expects you to build a web app.

Be ready for one live exercise of 20 to 30 minutes: read a log, count something, handle errors. The [shell section](/prep/devops/shell-tasks) is good practice for it.`,
    }),
    qa("w04", {
      level: "Basic",
      title: "Can I get the job without a cloud account or certificate?",
      tags: ["preparation"],
      answer: `Yes. Linux, Git, Docker, Kubernetes and Terraform can all be learned on your own computer, as in this workbook. Most job adverts do name a cloud, so learn the basics of **one** (accounts, networks, virtual machines, storage, access rights) before you apply.

A certificate can help your CV pass the first filter. It does not replace a project that you can explain line by line.`,
    }),
    qa("w05", {
      level: "Basic",
      title: "What do the interview rounds look like?",
      tags: ["interview"],
      answer: `A common order, which differs from company to company:

1. **Call with HR** (15–30 minutes): experience, salary, notice period.
2. **Technical round** (45–60 minutes): Linux, containers, CI/CD and questions about your projects.
3. **Hands-on or scenario round**: a broken pod, a slow pipeline, a small script.
4. **Manager round**: on-call, teamwork, an outage story.

Larger companies add a design round: "How would you deploy this for 50 teams?"`,
    }),
    qa("w06", {
      level: "Basic",
      title: "I know the tools, but I freeze in scenarios. What helps?",
      tags: ["interview","troubleshooting"],
      answer: `Use one order every time and say it aloud:

1. Who is affected, and since when?
2. What changed?
3. Check from the outside in: DNS, network, load balancer, app, database.
4. Make it work again first (roll back, scale, switch over).
5. Find the cause afterwards.

The interviewer scores the method. You can get a good result without reaching the exact cause.`,
    }),
    qa("w07", {
      level: "Intermediate",
      title: "Which project should I show?",
      tags: ["projects"],
      answer: `One small project, complete and explained well: an app with tests, a pipeline, an image, a deployment to a local cluster, and one dashboard with an alert. Put it in a public repository with a README.

Prepare three sentences: why you chose each tool, what broke, and what you would change now. The middle one is where interviewers learn the most about you.`,
    }),
    qa("w08", {
      level: "Basic",
      title: "I come from support or system administration. Is that a problem?",
      tags: ["career change"],
      answer: `No, it is an advantage. You already know incidents, users and real servers. Show the next step: take two tasks from your current work and automate them, then tell the story with numbers.

Example: "Password resets took six hours a week. I wrote a script with a log and an approval step, and now they take thirty minutes."`,
    }),
    qa("w09", {
      level: "Basic",
      title: "What if I do not know the answer?",
      tags: ["interview"],
      answer: `Say it, then show how you would find out: "I have not used that. I would read \`kubectl explain\`, try it on a test cluster, and compare it with what we do today."

Guessing with confidence is the worst choice. In this job, a person who hides what they do not know is a risk in production.`,
    }),
    qa("w10", {
      level: "Intermediate",
      title: "Will AI tools replace this job?",
      tags: ["ai","career"],
      answer: `They already write good first drafts of scripts, pipelines and YAML. They do not carry the responsibility: deciding what is safe, checking the result, and handling the outage at night.

In the interview, give a balanced answer: you use such tools where the company allows it, you never paste secrets or customer data into them, and you test everything they write before it reaches production.`,
    }),
  ],
};
