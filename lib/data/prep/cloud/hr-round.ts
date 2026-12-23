// Cloud workbook: "HR and manager round". Teaching content with fictional
// sample answers; nothing here claims a run.
import type { PrepSection } from "../types";
import { qa } from "./sources";

export const hrRound: PrepSection = {
  slug: "hr-round",
  title: "HR and manager round",
  intro: "Eight questions cloud roles add to the usual HR round, with sample answers to replace with your own true stories. A story you can't defend at the second follow-up hurts more than a small one told well. General HR questions are in the [DevOps workbook](/prep/devops/hr-round).",
  items: [
    qa("h01", { level: "Basic", title: "Tell me about yourself (cloud version)", tags: ["introduction"],
      answer: "60 to 90 seconds: now, before, a result, next.\n\n\"I'm a system administrator moving into cloud. For the last year I've run our team's AWS sandbox accounts: I built the VPC and IAM setup in Terraform and moved our nightly reports from a VM to Lambda and S3. Before that I looked after Linux and Windows servers, which is why networking and access are the first things I check. I'm preparing for AZ-104 because many of your clients run Azure, and I want a role where I build and run cloud platforms full time.\"" }),
    qa("h02", { level: "Scenario", title: "Describe a production issue you handled", tags: ["incident", "star"],
      answer: "Situation, task, action, result, lesson, in under two minutes.\n\n\"A release made the order API time out for about 20 minutes. I was on call. I checked the load balancer's target health first: half the targets were failing health checks because the new build took longer to start than the grace period. I rolled back to restore service, then raised the grace period and made the health check path lighter. Afterwards we added a start-time check to the pipeline.\"\n\nSay \"I\" for your actions, \"we\" for the team's, and give the number (20 minutes, half the targets)." }),
    qa("h03", { level: "Scenario", title: "A developer asks for admin access \"to move faster\". What do you do?", tags: ["stakeholders", "security"],
      answer: "Find the real need, then meet it safely. \"I'd ask what's blocked. Usually it's one action, such as creating a queue or reading logs. I'd give a role with exactly that, or put the resource in Terraform so the pipeline creates it. If they truly need broad access, time-limited elevation with approval (PIM on Azure, a break-glass role on AWS) instead of standing admin. And I'd follow up so the next request is self-service.\" The interviewer is testing that you neither say a flat no nor give in." }),
    qa("h04", { level: "Scenario", title: "You made a change that caused an outage. How do you handle it?", tags: ["ownership", "postmortem"],
      answer: "Own it quickly and fix first. \"I'd tell the incident lead it was my change and roll it back, because restoring service comes before explaining. Then I'd write the timeline honestly for a blameless review and propose the guard that would have caught it, such as a plan review step or a canary.\" What hurts candidates is hiding it or blaming the tool." }),
    qa("h05", { level: "Basic", title: "Why cloud, and why AWS / Azure?", tags: ["motivation"],
      answer: "Tie it to work you've done and to their stack. \"I like that infrastructure becomes code that can be reviewed and repeated. I learned on AWS, and I've mapped the same designs to Azure, which matters because your clients use both.\" Don't run down the other cloud: many teams run both." }),
    qa("h06", { level: "Basic", title: "How do you keep up with changes?", tags: ["learning"],
      answer: "Be specific and recent. \"I read the AWS What's New feed and the Azure updates page weekly, I watch deprecation notices for what we run (for example kubenet's retirement in AKS and AWS's July 2025 Free Tier change), and I test anything new on LocalStack or a sandbox before suggesting it.\" One real example beats a list of blogs." }),
    qa("h07", { level: "Basic", title: "Shift, on-call and client work (service companies)", tags: ["logistics"],
      answer: "Many cloud support roles in India and the Gulf include shifts, on-call rotations and client-site travel. Answer honestly what you can do, and ask how on-call is paid or compensated, how incidents are escalated, and how many client accounts one engineer supports. Those answers tell you more about the job than the title." }),
    qa("h08", { level: "Basic", title: "Questions to ask the interviewer", tags: ["questions"],
      answer: "Pick two: \"How are your cloud accounts or subscriptions organised, and who owns the landing zone?\" \"What does a change go through before it reaches production?\" \"What was the last major incident, and what changed after it?\" \"How is cloud cost tracked, and who sees it?\" \"What would you expect me to own in the first 90 days?\"" }),
  ],
};
