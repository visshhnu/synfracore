// Cloud workbook: "Cloud fundamentals". Concepts, checked against the AWS and
// Microsoft Learn pages cited per item; nothing here claims a run.
import type { PrepSection } from "../types";
import { S, checked, glossary, qa } from "./sources";

export const fundamentals: PrepSection = {
  slug: "fundamentals",
  title: "Cloud fundamentals",
  intro: "The vocabulary every later section uses: who secures what, regions and zones, service models, the two well-architected frameworks and disaster recovery. Interviewers often open with one of these.",
  countLabel: "7 questions, 1 glossary",
  items: [
    qa("f01", { level: "Basic", title: "The shared responsibility model, in one minute", tags: ["security", "shared-responsibility"], sources: [S.srm, S.azSrm],
      why: "Most cloud breaches are on the customer's side of the line: an open bucket, a leaked key, an unpatched VM. Saying exactly where the line is shows you know what you own.",
      answer: "The provider secures **the cloud itself**: buildings, hardware, the network between data centres, and the hypervisor. You secure **what you put in the cloud**: your data, identities and access, your network rules, and (for virtual machines) the guest operating system and its patches. The line moves with the service: on a VM (IaaS) you patch the OS; on a managed database (PaaS) the provider patches the engine and you manage users, network access and backups settings; on SaaS you mostly manage identities and data. **Always yours, whatever the service:** data, accounts and identities, and who can access what. AWS and Microsoft both publish this split as a diagram; Microsoft's version adds that responsibility for identities and data never transfers.",
      v: checked("Read against the AWS shared responsibility model page and Microsoft Learn \"Shared responsibility in the cloud\" on 2026-12-23.") }),
    qa("f02", { level: "Basic", title: "Regions, Availability Zones and why two AZs", tags: ["regions", "availability-zones"], sources: [S.azZones, S.regions], volatile: true,
      answer: "A **Region** is a geographic area with its own independent copy of most services (for example `ap-south-1`, Asia Pacific (Mumbai), and `ap-south-2`, Asia Pacific (Hyderabad); in the Gulf `me-south-1`, Middle East (Bahrain), and `me-central-1`, Middle East (UAE)). An **Availability Zone** is one or more separate data centres inside a Region, with its own power and networking, linked to the others by low-latency links. Spreading a workload across **at least two AZs** protects against a single data-centre failure; spreading across Regions protects against a regional outage and is much more expensive and complex. Azure uses the same idea (regions and availability zones, though not every Azure region has zones). Choose a Region for **latency to users, data-residency law, service availability and price**, in that kind of order.",
      v: checked("Region codes and names read against the AWS Regions page on 2026-12-23. That not every Azure region has availability zones was read against Microsoft Learn's availability zones overview.") }),
    qa("f03", { level: "Basic", title: "IaaS, PaaS, SaaS and serverless: where does each sit?", tags: ["service-models"],
      answer: "**IaaS:** you rent virtual machines, disks and networks and manage everything from the OS up (EC2, Azure Virtual Machines). **PaaS:** you bring code or data and the provider runs the platform (Elastic Beanstalk, Azure App Service, managed databases such as RDS and Azure SQL Database). **SaaS:** you use finished software (email, CRM). **Serverless** is a style rather than a fourth layer: no servers to manage, scaling to zero, and paying per request or per second of use (Lambda, Azure Functions, S3, DynamoDB). The interview point: the further up you go, the less you operate and the less you can tune." }),
    qa("f04", { level: "Intermediate", title: "The AWS and Azure well-architected frameworks", tags: ["well-architected"], sources: [S.wa, S.azWaf],
      answer: "**AWS Well-Architected** has six pillars: operational excellence, security, reliability, performance efficiency, cost optimisation and sustainability. **Azure Well-Architected** has five: reliability, security, cost optimisation, operational excellence and performance efficiency. Both are review checklists, not products. Use them in design answers: after you draw a design, walk it through the pillars (\"for reliability: two AZs and health checks; for security: private subnets and least-privilege roles; for cost: autoscaling and a savings plan for the base load\"). That structure makes an answer sound complete.",
      v: checked("Read against the AWS Well-Architected Framework and Microsoft Learn's Azure Well-Architected Framework pillars page on 2026-12-23.") }),
    qa("f05", { level: "Basic", title: "Scalability, elasticity, high availability, fault tolerance", tags: ["concepts"],
      answer: "**Scalability:** the system can handle more load by adding resources. **Elasticity:** it adds and removes them automatically as load changes, so you pay for what you use. **High availability:** it stays up through common failures, usually by running copies in more than one AZ behind a load balancer; a short blip during failover is accepted. **Fault tolerance:** it keeps working with no interruption when a part fails, which needs full redundancy and costs more. Interviewers like the follow-up \"which one does this design give you, and what does it cost?\"." }),
    qa("f06", { level: "Intermediate", title: "RTO, RPO and the four disaster recovery options", tags: ["dr", "rto", "rpo"], sources: [S.dr],
      answer: "**RTO** (recovery time objective): how long the business can be down. **RPO** (recovery point objective): how much data, measured in time, it can lose. AWS's DR guidance names four options, from cheapest and slowest to dearest and fastest: **backup and restore** (restore from backups into a new environment: hours), **pilot light** (data replicated, core pieces such as the database running, the rest off until needed), **warm standby** (a scaled-down but fully working copy that you scale up), and **multi-site active/active** (full copies serving traffic in more than one Region). Start the answer from the RTO/RPO the business gives you, then pick the cheapest option that meets them.",
      v: checked("Read against the AWS whitepaper \"Disaster recovery options in the cloud\" on 2026-12-23.") }),
    qa("f07", { level: "Basic", title: "CapEx versus OpEx, and why the bill still surprises people", tags: ["cost", "concepts"],
      answer: "On-premises hardware is **capital expense** (buy up front, use for years). Cloud is mostly **operating expense** (pay monthly for what you use). The benefit is no idle hardware and fast experiments; the risk is that anyone with access can create cost in minutes, and things left running keep charging. That is why tagging, budgets and alerts are part of a cloud engineer's job from day one, not a finance task ([Cost optimisation](/prep/cloud/cost))." }),
    glossary("f08", { level: "Basic", title: "Glossary: the words used in this workbook", tags: ["glossary"],
      terms: [
        { term: "Account / subscription", meaning: "AWS account; Azure subscription. The unit of billing and the outer boundary of access." },
        { term: "Organization / management group", meaning: "AWS Organizations groups accounts; Azure management groups group subscriptions. Policies set here apply below." },
        { term: "Region / AZ", meaning: "A geographic area / an isolated data-centre group inside it." },
        { term: "VPC / VNet", meaning: "Your private network in AWS / Azure." },
        { term: "Subnet", meaning: "A range of the VPC/VNet's addresses. In AWS a subnet lives in one AZ; in Azure a subnet spans the region's zones." },
        { term: "Security group / NSG", meaning: "Firewall rules for instances (AWS) or subnets and NICs (Azure)." },
        { term: "IAM role / managed identity", meaning: "An identity a workload uses, with temporary credentials instead of stored keys." },
        { term: "ARN / resource ID", meaning: "The full unique name of a resource in AWS / Azure." },
        { term: "IaC", meaning: "Infrastructure as code: Terraform, CloudFormation, Bicep." },
        { term: "Landing zone", meaning: "A pre-built multi-account (or multi-subscription) setup with networking, identity, logging and guardrails." },
        { term: "LocalStack / moto", meaning: "AWS emulators that run on your laptop; used for the tasks in this workbook." },
      ] }),
  ],
};
