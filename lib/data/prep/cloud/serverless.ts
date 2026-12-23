// Cloud workbook: "Serverless and containers". Task code and outputs come from
// the run records (runs/localstack); Azure CLI is reviewed, not executed.
import type { PrepSection } from "../types";
import { S, azTask, checked, lsTask, qa } from "./sources";

export const serverless: PrepSection = {
  slug: "serverless",
  title: "Serverless and containers",
  intro: "Functions, queues and events, and where containers fit. The Lambda, SQS and EventBridge tasks ran on LocalStack (it starts each Lambda function in a real container, so the code really ran). For Kubernetes itself see the [Kubernetes & OpenShift workbook](/prep/k8s-openshift); this section covers the cloud side of EKS and AKS.",
  countLabel: "4 tasks, 6 questions",
  items: [
    qa("sv01", { level: "Intermediate", title: "Lambda limits that shape a design", tags: ["lambda", "limits"], sources: [S.lambdaLimits, S.lambdaTimeout, S.lambdaRuntimes], volatile: true,
      why: "Old material says 15 minutes for every function. Today Event Functions allow 30, Web Functions 15, and Managed Instances async/ESM 90. Quoting the old limit in 2026 sounds out of date; knowing why limits exist sounds senior.",
      answer: "From the current Lambda quotas and timeout pages: the timeout is **30 minutes (1,800 seconds) on on-demand Event Functions since Nov 2026, 15 minutes on Web Functions, and up to 90 minutes for async and ESM invocations on Lambda Managed Instances**; memory is **128 MB to 10,240 MB** (CPU scales with memory); `/tmp` is **512 MB to 10,240 MB**; a synchronous request and response are **6 MB** each. Anything longer, or with steady high throughput, fits containers (ECS/Fargate, EKS) or Step Functions better. Each language version is a separate runtime identifier (for example `python3.14`, `nodejs24.x`), and old ones are deprecated on a schedule, so a function is not \"done\" once deployed. AWS's docs now call ordinary functions **Event Functions**, next to newer kinds such as Lambda Managed Instances; interview questions still just say \"Lambda\".",
      v: checked("Read against the Lambda quotas, Event Function timeout and Lambda runtimes pages on 2026-12-23; the Nov 2026 date is from the AWS announcement, checked by the tech lead the same day.") }),
    qa("sv02", { level: "Intermediate", title: "Concurrency: reserved, provisioned, and the Regional limit", tags: ["lambda", "concurrency"], sources: [S.lambdaConc],
      answer: "**Concurrency** = requests in flight at once; roughly requests per second × average duration (5,000 req/s × 0.2 s = 1,000). Functions in a Region share a default concurrency quota of **1,000** (raise it through Service Quotas; new accounts can start lower). **Reserved concurrency** sets aside part of that for one function and also caps it there: protects a critical function and protects a fragile database from a function that scales too far. **Provisioned concurrency** keeps execution environments initialised in advance, removing cold starts for latency-sensitive APIs, and is billed while configured. Throttling (429 / `TooManyRequestsException`) means you hit one of these limits.",
      v: checked("Read against the Lambda concurrency page and Lambda quotas page on 2026-12-23.") }),
    lsTask("sv03", {
      level: "Intermediate", title: "Deploy and invoke a Python function", tags: ["lambda", "python"],
      sources: [S.lambdaRuntimes, S.lambdaLimits], reviewedAgainst: "the Lambda developer guide",
      why: "Every serverless interview ends at \"how does it get its permissions and how do you deploy it\": an execution role with the basic logging policy, a zip, and a handler string `file.function`.",
      task: "Write a handler that returns the order ID and the Region, zip it, create an execution role, create the function (python3.13, 10 s timeout, 256 MB), and invoke it.",
      after: [{ md: "In real work the zip and the role come from IaC (SAM, CDK, Terraform), not the CLI. `python3.14` is also a supported runtime identifier; the stored run used 3.13, which LocalStack 4.14.0 runs." }],
    }),
    lsTask("sv04", {
      level: "Intermediate", title: "SQS with a dead-letter queue", tags: ["sqs", "dlq"],
      sources: [], reviewedAgainst: "the SQS developer guide",
      why: "A message that always fails (bad data, a bug) would otherwise be retried forever and block or slow everything behind it. A DLQ parks it after a set number of receives, for an alarm and a human.",
      task: "Create a queue with a DLQ and `maxReceiveCount` 2. Send a message, receive it three times without deleting it, then read the DLQ.",
      after: [{ md: "`None` on the third receive is the AWS CLI's way of printing \"no message\": after the second failed receive, SQS moved the message to the DLQ. Alarm on the DLQ's `ApproximateNumberOfMessagesVisible` > 0." }],
    }),
    lsTask("sv05", {
      level: "Intermediate", title: "EventBridge: route one event type to a queue", tags: ["eventbridge", "sqs", "event-driven"],
      sources: [S.eventbridge], reviewedAgainst: "the EventBridge user guide",
      why: "Producers publish facts (\"order paid\"); rules decide who hears them. Adding a new consumer becomes a new rule, not a change to the producer.",
      task: "Create a rule that matches `OrderPaid` events from `synfracore.shop`, target an SQS queue (with a queue policy allowing only this rule), publish one OrderPaid and one OrderCancelled event, and read the queue.",
      after: [{ md: "Only OrderPaid arrives. The two `0`s are `FailedEntryCount` from put-targets and put-events: check that field in scripts, because these calls succeed (exit 0) even when an entry fails." }],
    }),
    qa("sv06", { level: "Intermediate", title: "Azure Functions hosting plans in 2026", tags: ["azure-functions"], sources: [S.funcPlans], volatile: true,
      answer: "Microsoft now marks the original **Consumption plan as legacy** and points new serverless apps to the **Flex Consumption plan**, which scales out (up to 1,000 instances) by per-instance concurrency. Microsoft suggests the **Premium plan** when apps run (nearly) continuously, need more CPU or memory, need to run longer than the Consumption plan allows, or need virtual network connectivity; the **Dedicated (App Service) plan** runs functions on App Service capacity you already pay for. Interview answer: Flex Consumption by default, Premium for continuous or heavier workloads, Dedicated when there is spare App Service capacity. (The Linux Consumption plan is listed as retired.)",
      v: checked("Read against Microsoft Learn \"Azure Functions hosting options\" on 2026-12-23.") }),
    qa("sv07", { level: "Intermediate", title: "ECS on Fargate, ECS on EC2, or EKS?", tags: ["ecs", "fargate", "eks"], sources: [S.fargate, S.eksVersions],
      answer: "**ECS on Fargate**: AWS's own container orchestrator with no servers to manage: you give a task CPU and memory and pay for that. The simplest way to run containers on AWS. **ECS on EC2**: same API, your instances (cheaper at steady scale, GPUs, daemons). **EKS**: managed Kubernetes control plane; choose it when you need the Kubernetes API, its ecosystem (Helm, operators, GitOps) or portability across clouds, and accept the upgrade work (each Kubernetes version gets standard support for a limited time, then paid extended support). Decision line: \"Kubernetes if the team already runs Kubernetes or needs its ecosystem; otherwise ECS on Fargate.\"",
      v: checked("Read against the ECS on Fargate page and the EKS Kubernetes versions page on 2026-12-23.") }),
    qa("sv08", { level: "Intermediate", title: "Azure Container Apps or AKS?", tags: ["container-apps", "aks"], sources: [S.aca, S.azCompute, S.aksVersions],
      answer: "**Azure Container Apps** is a serverless container platform: you deploy containers and it handles scaling (including to zero, with KEDA-style scalers on HTTP, queues and events), revisions and ingress, without exposing the Kubernetes API. **AKS** gives you the full Kubernetes API and the operational work that goes with it (node pools, upgrades, networking choices such as Azure CNI Overlay). Same decision as on AWS: AKS for teams that need Kubernetes itself; Container Apps for teams that just want to run containers; App Service for a plain web app.",
      v: checked("Read against Microsoft Learn's Container Apps overview, the compute decision tree and AKS supported versions on 2026-12-23.") }),
    azTask("sv09", {
      level: "Intermediate", title: "Let AKS pull from ACR without image pull secrets", tags: ["aks", "acr"],
      sources: [S.acrAks],
      page: "\"Authenticate with ACR from AKS\"",
      task: "Attach an existing container registry to an existing AKS cluster and check that the cluster can pull from it.",
      code: `az aks update --name aks-shop-dev --resource-group rg-shop-dev-cin --attach-acr acrsynfrashop
# Validates DNS, the kubelet identity's role and an image pull from the cluster's nodes:
az aks check-acr --name aks-shop-dev --resource-group rg-shop-dev-cin \\
  --acr acrsynfrashop.azurecr.io`,
      expected: "`--attach-acr` assigns the AcrPull role on the registry to the cluster's kubelet managed identity, using your own permissions (you need rights to create role assignments on the registry). Pods then pull `acrsynfrashop.azurecr.io/<image>` with no secret. Registries using ABAC repository permissions need a manual role assignment instead.",
    }),
    qa("sv10", { level: "Intermediate", title: "A Lambda function in a VPC can't reach the internet", tags: ["lambda", "vpc", "nat"], sources: [S.lambdaVpc, S.nat],
      answer: "A function attached to a VPC gets network interfaces in **your** subnets and loses its default internet path. To call internet APIs it needs **private subnets whose default route goes to a NAT gateway** in a public subnet (n08). To call AWS services only, use **VPC endpoints** instead (gateway endpoints for S3 and DynamoDB, interface endpoints for the rest), which is cheaper and keeps traffic private. Don't attach a function to a VPC at all unless it must reach something inside it.",
      v: checked("Read against the Lambda page \"Enable internet access for VPC-connected Lambda functions\" and the NAT gateways page on 2026-12-23.") }),
  ],
};
