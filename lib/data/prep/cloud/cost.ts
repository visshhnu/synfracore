// Cloud workbook: "Cost optimisation". No prices: discounts are quoted only
// as the "up to" figures on the providers' own pages, with the check date.
import type { PrepSection } from "../types";
import { S, awsTask, checked, qa } from "./sources";

export const cost: PrepSection = {
  slug: "cost",
  title: "Cost optimisation",
  intro: "Commitments, licences, budgets, right-sizing and tagging. No prices are given here: they change by Region and over time. Where a provider publishes an \"up to\" discount, it is quoted with the date it was read. Budgets are not in LocalStack's open-source image, so co04 is reviewed against the AWS docs.",
  countLabel: "1 task, 7 questions",
  items: [
    qa("co01", { level: "Intermediate", title: "Savings Plans versus Reserved Instances (AWS)", tags: ["savings-plans", "reserved-instances"], sources: [S.sp], volatile: true,
      answer: "Both trade a **one- or three-year commitment** for a lower rate. **Savings Plans** commit to a spend per hour: **Compute Savings Plans** apply across EC2 instance families, Regions, Fargate and Lambda; **EC2 Instance Savings Plans** are tied to one family in one Region for a deeper discount. AWS's Savings Plans page says you can save **up to 72%**. **Reserved Instances** are the older, more specific commitment, still used for services such as RDS. Rule: commit only to the **steady base load** you see in the last months of usage (Cost Explorer's recommendations), cover the peaks with on-demand and Spot, and review coverage every quarter.",
      v: checked("Read against \"What are Savings Plans?\" on 2026-12-23 (the 72% is AWS's own \"up to\" figure).") }),
    qa("co02", { level: "Intermediate", title: "Azure reservations and the savings plan for compute", tags: ["reservations", "savings-plan"], sources: [S.azRes, S.azSp], volatile: true,
      answer: "**Azure reservations** commit to a specific resource (a VM size family in a region, a database, storage capacity) for one or three years: Microsoft's page says **up to 72%** off pay-as-you-go, as a **billing discount** that doesn't change the resources. The **Azure savings plan** commits to a **fixed hourly spend** for one or three years, applied automatically to eligible usage where it gives the biggest discount; usage above the commitment is billed at normal rates, and unused commitment is lost that hour. There are savings plans for compute and for databases. Use reservations for very stable, specific workloads; the savings plan when the mix of sizes and regions keeps changing.",
      v: checked("Read against Microsoft Learn's reservations and savings plan overview pages on 2026-12-23.") }),
    qa("co03", { level: "Intermediate", title: "Azure Hybrid Benefit", tags: ["azure-hybrid-benefit", "licensing"], sources: [S.ahb],
      answer: "If the company already owns **Windows Server or SQL Server licences with Software Assurance**, Azure Hybrid Benefit lets it use them on Azure and pay only for the infrastructure. For Azure SQL Database and Managed Instance, Microsoft's page says savings of **up to 30 percent or more**. It is a common cost question for Indian and Gulf enterprises that have large Microsoft agreements: ask the licensing team before you size the bill." ,
      v: checked("Read against Microsoft Learn's Azure Hybrid Benefit (Azure SQL) page on 2026-12-23.") }),
    awsTask("co04", {
      level: "Basic", title: "An AWS budget with actual and forecast alerts", tags: ["budgets"],
      sources: [S.budgetCli, S.budgets],
      page: "AWS CLI reference budgets create-budget and \"Managing your costs with AWS Budgets\"",
      why: "Budget alerts are the first thing to set up in a new account, practice or production. Forecast alerts warn before the money is spent.",
      task: "Create a monthly cost budget for the account (use your own limit) that emails you at 80% of actual spend and at 100% of forecast spend.",
      code: `ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
aws budgets create-budget --account-id "$ACCOUNT" \\
  --budget '{"BudgetName":"monthly-total","BudgetType":"COST","TimeUnit":"MONTHLY",
             "BudgetLimit":{"Amount":"<your-limit>","Unit":"USD"}}' \\
  --notifications-with-subscribers '[
    {"Notification":{"NotificationType":"ACTUAL","ComparisonOperator":"GREATER_THAN","Threshold":80,"ThresholdType":"PERCENTAGE"},
     "Subscribers":[{"SubscriptionType":"EMAIL","Address":"you@example.com"}]},
    {"Notification":{"NotificationType":"FORECASTED","ComparisonOperator":"GREATER_THAN","Threshold":100,"ThresholdType":"PERCENTAGE"},
     "Subscribers":[{"SubscriptionType":"EMAIL","Address":"you@example.com"}]}]'
aws budgets describe-budgets --account-id "$ACCOUNT" --query 'Budgets[].[BudgetName,TimeUnit]' --output text`,
      expected: "`monthly-total MONTHLY`, and an email confirmation for each subscriber. A budget only alerts: it never stops resources. AWS Budgets information is updated up to three times a day, not in real time.",
    }),
    qa("co05", { level: "Basic", title: "Azure budgets", tags: ["azure-budgets"], sources: [S.azBudgets],
      answer: "In Cost Management, create a budget on a scope (management group, subscription, resource group), with **alert conditions on actual or forecasted cost** at percentages of the amount, sent to emails or, for subscription and resource group budgets, to an **action group**, which can run actions when the threshold is met (for example automation that shuts down dev VMs). Like AWS budgets, an Azure budget doesn't stop spending by itself; the action group is how you automate a response.",
      v: checked("Read against Microsoft Learn \"Create and manage budgets\" on 2026-12-23.") }),
    qa("co06", { level: "Intermediate", title: "Right-sizing: Compute Optimizer and Azure Advisor", tags: ["right-sizing", "compute-optimizer", "advisor"], sources: [S.co, S.advisor],
      answer: "**AWS Compute Optimizer** analyses utilisation metrics and recommends better-sized resources (EC2 instances, Auto Scaling groups, EBS volumes, Lambda functions and more). **Azure Advisor** cost recommendations include resizing or **shutting down underutilised VMs and scale sets**, plus reservation and savings plan suggestions. Both are recommendations: check memory (often not collected without an agent), peak periods and licensing before you act, and change one tier at a time.",
      v: checked("Read against \"What is AWS Compute Optimizer?\" and Microsoft Learn's Advisor cost recommendations on 2026-12-23.") }),
    qa("co07", { level: "Basic", title: "Tagging and cost allocation", tags: ["tagging", "cost-allocation"], sources: [S.costTags, S.tagging],
      answer: "Decide a small **mandatory tag set** (owner or team, cost-centre, environment, application) and enforce it at creation (Azure Policy modify/deny, AWS tag policies and SCP conditions, IaC defaults such as Terraform's `default_tags`). In AWS, user-defined tags must be **activated as cost allocation tags** in the Billing console before they appear in cost reports; in Azure, tags appear in Cost Management. Shared costs (networking, the landing zone) need an agreed split rule. Report monthly per team: what people see, they reduce.",
      v: checked("Tagging practice read against the AWS tagging best practices whitepaper on 2026-12-23, and cost allocation tag activation against the AWS Billing user guide the same day.") }),
    qa("co08", { level: "Intermediate", title: "Ten cost fixes that come up in interviews", tags: ["cost", "checklist"], sources: [S.gp3, S.gwEndpoints, S.s3Classes],
      answer: "1. Delete what is idle: unattached volumes, old snapshots, unused Elastic IPs and load balancers, stopped dev VMs left for months. 2. Schedule dev and test to stop at night and weekends. 3. Move gp2 volumes to **gp3** (AWS: up to 20% lower price per GiB). 4. Add **S3 gateway endpoints** so private traffic to S3 skips NAT data charges. 5. Put logs and backups on lifecycle rules (s04), watching the minimum-duration traps. 6. Right-size before you commit (co06), then buy Savings Plans or reservations for the base. 7. Use Spot for interruptible work (c08). 8. Use autoscaling, including scale to zero where the service allows. 9. Watch data transfer: cross-AZ and internet egress add up; keep chatty services in one AZ where resilience allows. 10. Budgets and anomaly alerts on every account.",
      v: checked("The gp3 figure was read against the EBS General Purpose volumes page, the gateway endpoint charge against the gateway endpoints page, and the S3 minimums against the storage classes page, all on 2026-12-23.") }),
  ],
};
