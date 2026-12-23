// Cloud workbook: "Common doubts" — what learners ask before they start.
import type { PrepSection } from "../types";
import { S, checked, qa } from "./sources";

export const doubts: PrepSection = {
  slug: "doubts",
  title: "Common doubts",
  intro: "Eight questions people ask before preparing for an AWS or Azure interview. Short answers; the sections that follow go deeper.",
  items: [
    qa("w01", { level: "Basic", title: "AWS or Azure: which one should I prepare?", tags: ["career"],
      answer: "Prepare **the one in the job description first**, deeply, and the other at the level of \"I can map every concept across\". Interviewers for an AWS role rarely ask Azure details, but they do like hearing that you know a VPC is a VNet and an IAM role is close to a managed identity. In India and the Gulf, many service companies run both for different clients, so a two-cloud answer is often a plus. This workbook keeps the two side by side for exactly that reason." }),
    qa("w02", { level: "Basic", title: "Do I need a paid account to practise?", tags: ["practice", "cost"], sources: [S.localstack, S.freeTier],
      answer: "No. Every AWS task here was run on LocalStack, an emulator on your laptop, and every Terraform and Bicep file can be validated with no account at all. A real account teaches you things an emulator cannot (real IAM behaviour, quotas, the console, the bill), so open one when you are ready, set a budget alert on day one ([co04](/prep/cloud/cost)), and delete what you create the same day. AWS changed its free offer in July 2025 to sign-up credits and a time-limited Free plan; read the current terms on the AWS Free Tier page before you rely on them.",
      v: checked("Read against the LocalStack v4.14.0 release and the AWS Free Tier page on 2026-12-23.") }),
    qa("w03", { level: "Basic", title: "Is an emulator run as good as a real one?", tags: ["practice", "localstack"],
      answer: "For learning the CLI, the order of steps and what each response looks like: yes. For proving behaviour: no. LocalStack's open-source image accepts every request, so it cannot show an IAM denial; that is why the IAM tasks here run on moto with enforcement on. IDs, ARNs and the account number also differ. Each task's note says which engine ran it, and the services the emulator does not offer (load balancers, Auto Scaling, RDS, EKS) are marked \"reviewed, not executed\". Say the same in an interview: \"I practised this on LocalStack; in a real account I would also check …\" sounds honest and experienced." }),
    qa("w04", { level: "Basic", title: "Which certification first?", tags: ["certification"], volatile: true,
      answer: "For a first cloud job, one associate-level certification in the cloud the job uses is enough to get past a CV filter: AWS Solutions Architect – Associate or Microsoft's AZ-104 (Azure Administrator) are the usual pair. A certificate without hands-on stories does not survive a technical round, so treat it as the syllabus, not the goal. Exam codes and retirements change often; check the official certification page before you book.",
      sources: [S.saaCert, S.az104Cert],
      v: checked("Certification names read against the AWS and Microsoft Learn certification pages on 2026-12-23 (exam formats and prices were not checked and are not given here).") }),
    qa("w05", { level: "Basic", title: "How much networking do I really need?", tags: ["networking"],
      answer: "More than most people expect. Cloud interviews spend a lot of time on CIDR ranges, route tables, NAT, security groups and DNS, because most real incidents start there (\"it can't connect\"). You should be able to draw a two-AZ VPC with public and private subnets on a whiteboard and say where each packet goes. The [Networking](/prep/cloud/networking) section is the longest in this workbook for that reason." }),
    qa("w06", { level: "Basic", title: "Do I need to code?", tags: ["skills"],
      answer: "You need to read and write Terraform, a little bash, and enough Python to read a Lambda function. You are not expected to write algorithms. What interviewers test is whether you automate: \"How would you do that for 50 accounts?\" is a common follow-up, and \"by hand in the console\" is the wrong answer." }),
    qa("w07", { level: "Basic", title: "What does a cloud engineer actually do all day?", tags: ["career"],
      answer: "Typical work: build and change infrastructure through code (networks, compute, databases), manage access, answer \"why can't X reach Y\", keep the bill in check, run upgrades and patching, take part in incidents, and help development teams deploy. In service companies you may support several clients' accounts at once; in product companies you usually own one platform more deeply. Both ask the same core questions in interviews." }),
    qa("w08", { level: "Basic", title: "How do I talk about cloud experience I don't have yet?", tags: ["interview", "honesty"],
      answer: "Be precise about what you did. \"I built this VPC with Terraform and ran the tasks on LocalStack; I haven't run a production VPC\" is strong. Claiming production experience you don't have fails at the second follow-up question. Pair every lab with one thing that would be different in production (multiple accounts, change approval, monitoring), and the interviewer hears judgment, not just practice." }),
  ],
};
