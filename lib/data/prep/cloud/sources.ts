// Cloud Engineer (AWS + Azure) workbook (PREP11, 2026-12-23): sources,
// verification helpers and stored outputs.
//
// Honesty rule (owner, Phase 10, carried forward): runs come first. Every AWS
// CLI task in runs/localstack/ and runs/moto/ and every Terraform/Bicep file
// in runs/iac/ is run by scripts/prep/cloud-runs.mjs, which stores a RECORD
// { sha, command, output, exit, engine, date } in runs/*-records.json. The
// "Run by the SynfraCore team on LocalStack … (AWS emulator) on <date>" and
// "Validated (syntax/schema), not deployed" labels below are generated ONLY
// from such a record: the code shown is the record's command and the output
// is the record's output. A task without a usable record is shown as
// reviewed, not executed. Definitions, glossary items and concepts are never
// marked as run. check:prep (RUN_RECORDS) and test:prep-cloud enforce this.
//
// Engines (2026-12-23): LocalStack 4.14.0 community image (the last
// open-source release; later images need an account token), with AWS CLI
// 2.44.7. LocalStack does not enforce IAM, so the policy-logic tasks run on
// moto 5.2.7 with IAM enforcement on. Services LocalStack's open-source image
// does not offer here (Auto Scaling, Elastic Load Balancing, RDS, ECS, EKS,
// Budgets, Organizations) are reviewed against the AWS docs, not executed.
// Azure CLI commands are reviewed against Microsoft Learn, not executed (no
// Azure subscription is used). Terraform (aws 6.x, azurerm 5.x) and Bicep
// files pass `terraform validate` / `az bicep build`: syntax and schema only,
// nothing was deployed.
import type { CodeBlock, GlossaryItem, Level, NoteItem, QaItem, Source, TaskItem, Verification } from "../types";
import iacRecords from "./runs/iac-records.json";
import lsRecords from "./runs/localstack-records.json";
import motoRecords from "./runs/moto-records.json";

export const CHECKED = "2026-12-23";
export const V = { lastChecked: CHECKED };

export type RunRecord = { sha: string; command: string; output: string; exit: number; engine: string; date: string; check?: string };
const LS = lsRecords as Record<string, RunRecord>;
const MOTO = motoRecords as Record<string, RunRecord>;
const IAC = iacRecords as Record<string, RunRecord>;
/** A usable record: present and exited 0. */
const ok = (r: RunRecord | undefined): r is RunRecord => Boolean(r && r.exit === 0 && r.output.trim());

const s = (label: string, url: string): Source => ({ label, url });
const aws = (label: string, path: string) => s(`AWS docs: ${label}`, `https://docs.aws.amazon.com/${path}`);
const ms = (label: string, path: string) => s(`Microsoft Learn: ${label}`, `https://learn.microsoft.com/en-us/${path}`);
const hc = (label: string, path: string) => s(`Terraform docs: ${label}`, `https://developer.hashicorp.com/terraform/${path}`);

export const S = {
  // Fundamentals
  srm: s("AWS: shared responsibility model", "https://aws.amazon.com/compliance/shared-responsibility-model/"),
  azSrm: ms("shared responsibility in the cloud", "azure/security/fundamentals/shared-responsibility"),
  regions: aws("AWS Regions (codes and names)", "global-infrastructure/latest/regions/aws-regions.html"),
  wa: aws("AWS Well-Architected Framework", "wellarchitected/latest/framework/framework.html"),
  azWaf: ms("Azure Well-Architected Framework pillars", "azure/well-architected/pillars"),
  dr: aws("disaster recovery options in the cloud", "whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html"),
  mig7r: aws("migration strategies (the 7 Rs)", "prescriptive-guidance/latest/large-migration-guide/migration-strategies.html"),
  // Identity
  eval: aws("IAM policy evaluation logic", "IAM/latest/UserGuide/reference_policies_evaluation-logic.html"),
  boundaries: aws("permissions boundaries for IAM entities", "IAM/latest/UserGuide/access_policies_boundaries.html"),
  azZones: ms("what are availability zones?", "azure/reliability/availability-zones-overview"),
  acrPrivate: ms("connect privately to an Azure container registry", "azure/container-registry/container-registry-private-link"),
  r53Private: aws("configuring failover in a private hosted zone", "Route53/latest/DeveloperGuide/dns-failover-private-hosted-zones.html"),
  gwlb: aws("what is a Gateway Load Balancer?", "elasticloadbalancing/latest/gateway/introduction.html"),
  auroraGlobal: aws("using Amazon Aurora Global Database", "AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html"),
  pgFlex: ms("Azure Database for PostgreSQL flexible server overview", "azure/postgresql/flexible-server/overview"),
  sbDlq: ms("Service Bus dead-letter queues", "azure/service-bus-messaging/service-bus-dead-letter-queues"),
  egDlq: ms("Event Grid dead-letter and retry policies", "azure/event-grid/manage-event-delivery"),
  apim: ms("Azure API Management key concepts", "azure/api-management/api-management-key-concepts"),
  securityHub: aws("what is AWS Security Hub?", "securityhub/latest/userguide/what-is-securityhub.html"),
  guardDuty: aws("what is Amazon GuardDuty?", "guardduty/latest/ug/what-is-guardduty.html"),
  inspector: aws("what is Amazon Inspector?", "inspector/latest/user/what-is-inspector.html"),
  awsConfig: aws("what is AWS Config?", "config/latest/developerguide/WhatIsConfig.html"),
  costTags: aws("activating user-defined cost allocation tags", "awsaccountbilling/latest/aboutv2/activating-tags.html"),
  saaCert: s("AWS Certification: Solutions Architect – Associate", "https://aws.amazon.com/certification/certified-solutions-architect-associate/"),
  az104Cert: ms("Azure Administrator Associate certification", "credentials/certifications/azure-administrator/"),
  rbacCli: ms("assign Azure roles using Azure CLI", "azure/role-based-access-control/role-assignments-cli"),
  vmCli: ms("quickstart: create a Linux VM with the Azure CLI", "azure/virtual-machines/linux/quick-create-cli"),
  ipFlowCli: ms("diagnose a VM traffic filter problem (Azure CLI, test-ip-flow)", "azure/network-watcher/diagnose-vm-network-traffic-filtering-problem-cli"),
  aksCli: ms("quickstart: deploy an AKS cluster with the Azure CLI", "azure/aks/learn/quick-kubernetes-deploy-cli"),
  rdsCli: aws("AWS CLI reference: rds create-db-instance", "cli/latest/reference/rds/create-db-instance.html"),
  asgCli: aws("AWS CLI reference: autoscaling create-auto-scaling-group", "cli/latest/reference/autoscaling/create-auto-scaling-group.html"),
  asgTt: aws("target tracking scaling policies", "autoscaling/ec2/userguide/as-scaling-target-tracking.html"),
  budgetCli: aws("AWS CLI reference: budgets create-budget", "cli/latest/reference/budgets/create-budget.html"),
  evalDeny: aws("explicit and implicit denies", "IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html"),
  idc: aws("What is IAM Identity Center?", "singlesignon/latest/userguide/what-is.html"),
  scp: aws("service control policies (SCPs)", "organizations/latest/userguide/orgs_manage_policies_scps.html"),
  imds: aws("configure the instance metadata service (IMDSv2)", "AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html"),
  entraName: ms("Microsoft Entra ID, formerly Azure AD", "entra/fundamentals/new-name"),
  rbacRoles: ms("Azure roles, Microsoft Entra roles and classic administrator roles", "azure/role-based-access-control/rbac-and-directory-admin-roles"),
  rbacScope: ms("understand scope for Azure RBAC", "azure/role-based-access-control/scope-overview"),
  mi: ms("managed identities for Azure resources", "entra/identity/managed-identities-azure-resources/overview"),
  wi: ms("Microsoft Entra Workload ID with AKS", "azure/aks/workload-identity-overview"),
  spCli: ms("az ad sp (Azure CLI reference)", "cli/azure/ad/sp?view=azure-cli-latest"),
  motoAuth: s("moto docs: IAM-like access control (INITIAL_NO_AUTH_ACTION_COUNT)", "https://docs.getmoto.org/en/latest/docs/iam.html"),
  // Networking
  nacl: aws("network ACLs", "vpc/latest/userguide/vpc-network-acls.html"),
  subnetSize: aws("subnet CIDR blocks (sizes and the five reserved addresses)", "vpc/latest/userguide/subnet-sizing.html"),
  vnetFaq: ms("Azure Virtual Network FAQ (subnet sizes, reserved addresses)", "azure/virtual-network/virtual-networks-faq"),
  sg: aws("security groups", "vpc/latest/userguide/vpc-security-groups.html"),
  sgNacl: aws("infrastructure security (security groups vs network ACLs)", "vpc/latest/userguide/infrastructure-security.html"),
  gwEndpoints: aws("gateway endpoints", "vpc/latest/privatelink/gateway-endpoints.html"),
  peering: aws("VPC peering basics", "vpc/latest/peering/vpc-peering-basics.html"),
  tgw: aws("What is a transit gateway?", "vpc/latest/tgw/what-is-transit-gateway.html"),
  nat: aws("NAT gateways", "vpc/latest/userguide/vpc-nat-gateway.html"),
  r53hc: aws("Route 53 DNS failover and health checks", "Route53/latest/DeveloperGuide/dns-failover.html"),
  nsg: ms("network security groups", "azure/virtual-network/network-security-groups-overview"),
  pe: ms("private endpoints", "azure/private-link/private-endpoint-overview"),
  peDns: ms("private endpoint DNS configuration", "azure/private-link/private-endpoint-dns"),
  se: ms("virtual network service endpoints", "azure/virtual-network/virtual-network-service-endpoints-overview"),
  hubSpoke: ms("hub-spoke network topology", "azure/architecture/networking/architecture/hub-spoke"),
  vnetPeer: ms("virtual network peering", "azure/virtual-network/virtual-network-peering-overview"),
  ipFlow: ms("Network Watcher IP flow verify", "azure/network-watcher/ip-flow-verify-overview"),
  // Compute
  ec2Names: aws("EC2 instance type naming", "ec2/latest/instancetypes/instance-type-names.html"),
  ec2Types: aws("EC2 instance types (current and previous generation)", "ec2/latest/instancetypes/instance-types.html"),
  lt: aws("launch templates", "autoscaling/ec2/userguide/launch-templates.html"),
  launchConf: aws("launch configurations (legacy)", "autoscaling/ec2/userguide/launch-configurations.html"),
  asgHealth: aws("health checks for instances in an Auto Scaling group", "autoscaling/ec2/userguide/ec2-auto-scaling-health-checks.html"),
  elb: aws("how Elastic Load Balancing works", "elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html"),
  spot: aws("Spot Instance interruptions", "AWSEC2/latest/UserGuide/spot-interruptions.html"),
  spotNotice: aws("Spot Instance interruption notices", "AWSEC2/latest/UserGuide/spot-instance-termination-notices.html"),
  asgElbHc: aws("add Elastic Load Balancing health checks to an Auto Scaling group", "autoscaling/ec2/userguide/as-add-elb-healthcheck.html"),
  asgGrace: aws("health check grace period", "autoscaling/ec2/userguide/health-check-grace-period.html"),
  gp3: aws("EBS General Purpose SSD volumes (gp3 vs gp2)", "ebs/latest/userguide/general-purpose.html"),
  ebsTypes: aws("EBS volume types", "ebs/latest/userguide/ebs-volume-types.html"),
  azVmNames: ms("Azure VM size naming conventions", "azure/virtual-machines/vm-naming-conventions"),
  bsv2: ms("Bsv2 sizes series", "azure/virtual-machines/sizes/general-purpose/bsv2-series"),
  vmRetire: ms("VM size retirements", "azure/virtual-machines/sizes/lifecycle/retirements-and-capacity-restrictions"),
  vmss: ms("scale set orchestration modes", "azure/virtual-machine-scale-sets/virtual-machine-scale-sets-orchestration-modes"),
  azSpot: ms("Azure Spot Virtual Machines", "azure/virtual-machines/spot-vms"),
  azLb: ms("load-balancing options", "azure/architecture/guide/technology-choices/load-balancing-overview"),
  azImages: ms("find Azure Marketplace images with the Azure CLI", "azure/virtual-machines/linux/cli-ps-findimage"),
  azCompute: ms("choose an Azure compute service", "azure/architecture/guide/technology-choices/compute-decision-tree"),
  // Storage and databases
  s3Classes: aws("S3 storage classes", "AmazonS3/latest/userguide/storage-class-intro.html"),
  s3Versioning: aws("S3 Versioning", "AmazonS3/latest/userguide/Versioning.html"),
  s3Lifecycle: aws("S3 lifecycle transitions", "AmazonS3/latest/userguide/lifecycle-transition-general-considerations.html"),
  s3Enc: aws("S3 default encryption FAQ", "AmazonS3/latest/userguide/default-encryption-faq.html"),
  bucketKey: aws("S3 Bucket Keys", "AmazonS3/latest/userguide/bucket-key.html"),
  s3Bpa: aws("S3 Block Public Access", "AmazonS3/latest/userguide/access-control-block-public-access.html"),
  s3Presign: aws("S3 presigned URLs", "AmazonS3/latest/userguide/using-presigned-url.html"),
  s3Ownership: aws("S3 Object Ownership", "AmazonS3/latest/userguide/about-object-ownership.html"),
  rdsMaz: aws("RDS Multi-AZ deployments", "AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html"),
  rdsRr: aws("RDS read replicas", "AmazonRDS/latest/UserGuide/USER_ReadRepl.html"),
  rdsBackup: aws("RDS automated backups", "AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.html"),
  rdsExt: aws("RDS Extended Support versions", "AmazonRDS/latest/UserGuide/extended-support-versions.html"),
  azRedund: ms("Azure Storage redundancy", "azure/storage/common/storage-redundancy"),
  azTiers: ms("blob access tiers", "azure/storage/blobs/access-tiers-overview"),
  azSql: ms("Azure SQL: IaaS vs PaaS options", "azure/azure-sql/azure-sql-iaas-vs-paas-what-is-overview?view=azuresql"),
  azSqlServerless: ms("Azure SQL Database serverless", "azure/azure-sql/database/serverless-tier-overview?view=azuresql"),
  // Serverless and containers
  lambdaLimits: aws("Lambda quotas", "lambda/latest/dg/gettingstarted-limits.html"),
  lambdaTimeout: aws("configure Lambda Event Function timeout", "lambda/latest/dg/configuration-timeout.html"),
  lambdaConc: aws("Lambda concurrency", "lambda/latest/dg/lambda-concurrency.html"),
  lambdaRuntimes: aws("Lambda runtimes", "lambda/latest/dg/lambda-runtimes.html"),
  lambdaVpc: aws("internet access for VPC-connected Lambda functions", "lambda/latest/dg/configuration-vpc-internet.html"),
  eventbridge: aws("What is Amazon EventBridge?", "eventbridge/latest/userguide/eb-what-is.html"),
  fargate: aws("ECS on AWS Fargate", "AmazonECS/latest/developerguide/AWS_Fargate.html"),
  funcPlans: ms("Azure Functions hosting options", "azure/azure-functions/functions-scale"),
  aca: ms("Azure Container Apps overview", "azure/container-apps/overview"),
  acrAks: ms("authenticate with ACR from AKS", "azure/aks/cluster-container-registry-integration"),
  eksAccess: aws("grant IAM users and roles access to Kubernetes (access entries)", "eks/latest/userguide/grant-k8s-access.html"),
  eksVersions: aws("EKS Kubernetes versions", "eks/latest/userguide/kubernetes-versions.html"),
  aksVersions: ms("supported Kubernetes versions in AKS", "azure/aks/supported-kubernetes-versions"),
  cniOverlay: ms("Azure CNI Overlay", "azure/aks/concepts-network-azure-cni-overlay"),
  // IaC
  tfS3: hc("S3 backend (use_lockfile)", "language/backend/s3"),
  tfAzurerm: hc("azurerm backend", "language/backend/azurerm"),
  tfValidate: hc("terraform validate", "cli/commands/validate"),
  tfUnlock: hc("terraform force-unlock", "cli/commands/force-unlock"),
  bicepCli: ms("Bicep CLI (az bicep build)", "azure/azure-resource-manager/bicep/bicep-cli"),
  whatIf: ms("Bicep what-if", "azure/azure-resource-manager/bicep/deploy-what-if"),
  cfnDrift: aws("CloudFormation drift detection", "AWSCloudFormation/latest/UserGuide/using-cfn-stack-drift.html"),
  // Security and governance
  kmsRot: aws("rotate AWS KMS keys", "kms/latest/developerguide/rotate-keys.html"),
  kmsCrypto: aws("AWS KMS cryptography essentials (envelope encryption)", "kms/latest/developerguide/kms-cryptography.html"),
  smRot: aws("rotate Secrets Manager secrets", "secretsmanager/latest/userguide/rotating-secrets.html"),
  ct: aws("What is AWS Control Tower?", "controltower/latest/userguide/what-is-control-tower.html"),
  cloudtrail: aws("What is AWS CloudTrail?", "awscloudtrail/latest/userguide/cloudtrail-user-guide.html"),
  kvRbac: ms("Key Vault: Azure RBAC for data plane", "azure/key-vault/general/rbac-guide"),
  kvSoft: ms("Key Vault soft-delete", "azure/key-vault/general/soft-delete-overview"),
  azPolicy: ms("Azure Policy effects", "azure/governance/policy/concepts/effect-basics"),
  alz: ms("Azure landing zones", "azure/cloud-adoption-framework/ready/landing-zone/"),
  blueprints: ms("Azure Blueprints (retiring)", "azure/governance/blueprints/overview"),
  activityLog: ms("Azure Monitor activity log", "azure/azure-monitor/fundamentals/activity-log"),
  defender: ms("Microsoft Defender for Cloud", "azure/defender-for-cloud/defender-for-cloud-introduction"),
  // Cost
  sp: aws("What are Savings Plans?", "savingsplans/latest/userguide/what-is-savings-plans.html"),
  budgets: aws("managing costs with AWS Budgets", "cost-management/latest/userguide/budgets-managing-costs.html"),
  co: aws("What is AWS Compute Optimizer?", "compute-optimizer/latest/ug/what-is-compute-optimizer.html"),
  tagging: aws("tagging best practices", "whitepapers/latest/tagging-best-practices/tagging-best-practices.html"),
  freeTier: aws("AWS Free Tier (credits and the Free plan)", "awsaccountbilling/latest/aboutv2/free-tier.html"),
  azRes: ms("Azure reservations", "azure/cost-management-billing/reservations/save-compute-costs-reservations"),
  azSp: ms("Azure savings plan for compute", "azure/cost-management-billing/savings-plan/savings-plan-overview"),
  ahb: ms("Azure Hybrid Benefit (Azure SQL)", "azure/azure-sql/azure-hybrid-benefit?view=azuresql"),
  azBudgets: ms("create and manage budgets", "azure/cost-management-billing/costs/tutorial-acm-create-budgets"),
  advisor: ms("Azure Advisor cost recommendations", "azure/advisor/advisor-cost-recommendations"),
  // Engines
  localstack: s("LocalStack: v4.14.0 release (last open-source image)", "https://github.com/localstack/localstack/releases/tag/v4.14.0"),
  localstackAuth: s("LocalStack docs: auth token (needed by later images)", "https://docs.localstack.cloud/aws/getting-started/auth-token/"),
};

/** Read against the cited source on CHECKED. */
export const checked = (method: string): Verification => ({ status: "source-checked", method, checkedOn: CHECKED });
/** Plain teaching content with no changing facts. */
export const plain: Verification = { status: "author-reviewed", method: "Teaching content with no changing facts.", checkedOn: CHECKED };
/** A fact not yet checked against a current source. */
export const unchecked = (what: string): Verification => ({ status: "needs-verification", method: what, checkedOn: CHECKED });

export const sh = (code: string, label = "Solution (bash, AWS CLI)"): CodeBlock => ({ label, lang: "bash", code });

type Base = { level: Level; title: string; tags: string[]; sources?: Source[]; why?: string; mistake?: [string, string]; volatile?: boolean };
const base = (id: string, b: Base) => ({
  id, level: b.level, title: b.title, tags: b.tags, sources: b.sources ?? [],
  ...(b.why ? { whyItMatters: b.why } : {}),
  ...(b.mistake ? { mistake: { mistake: b.mistake[0], fix: b.mistake[1] } } : {}),
  ...(b.volatile ? { volatile: V } : {}),
});

export const qa = (id: string, b: Base & { answer: string; v?: Verification }): QaItem => ({ ...base(id, b), type: "qa", answer: b.answer, verification: b.v ?? plain });
export const note = (id: string, b: Base & { body: NoteItem["body"]; v?: Verification }): NoteItem => ({ ...base(id, b), type: "note", body: b.body, verification: b.v ?? plain });
export const glossary = (id: string, b: Base & { terms: GlossaryItem["terms"]; v?: Verification }): GlossaryItem => ({ ...base(id, b), type: "glossary", terms: b.terms, verification: b.v ?? plain });

type TaskArgs = Base & { task: string; tryIn?: string; codeLabel?: string; after?: TaskItem["after"]; reviewedAgainst: string };
/** Fallback when no usable record exists: shown as reviewed, not executed. */
const notRun = (id: string, b: TaskArgs, code: string, engine: string): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn, solution: [sh(code, b.codeLabel)], after: b.after,
  expected: "No stored run for this task yet.",
  verification: { status: "code-reviewed", engine, method: `Reviewed against ${b.reviewedAgainst}, not executed.`, checkedOn: CHECKED },
});
const EMULATOR = "An emulator is not AWS: IDs, ARNs and the account number (000000000000) differ from a real account.";
/** An AWS CLI task: code, output, engine and date all come from its LocalStack run record. */
export const lsTask = (id: string, b: TaskArgs): TaskItem => {
  const r = LS[id];
  if (!ok(r)) return notRun(id, b, (r as RunRecord | undefined)?.command ?? "", "an AWS account or LocalStack");
  return {
    ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn ?? "LocalStack on your laptop (setup in the one-hour plan), or a sandbox AWS account you are allowed to practise in.",
    solution: [sh(r.command, b.codeLabel)], after: b.after,
    output: { label: "Output of a real run (LocalStack)", text: r.output },
    verification: { status: "run-verified", method: `Run by the SynfraCore team on ${r.engine} on ${r.date}: this exact script, AWS CLI 2.44.7, on a freshly restarted emulator. Run once, not on every build. ${EMULATOR}`, checkedOn: r.date },
  };
};
/** An IAM policy-logic task: run on moto with IAM enforcement on. */
export const motoTask = (id: string, b: TaskArgs): TaskItem => {
  const r = MOTO[id];
  if (!ok(r)) return notRun(id, b, (r as RunRecord | undefined)?.command ?? "", "an AWS account");
  return {
    ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn ?? "A sandbox AWS account you are allowed to practise in, or moto server with INITIAL_NO_AUTH_ACTION_COUNT set (see the one-hour plan).",
    solution: [sh(r.command, b.codeLabel)], after: b.after,
    output: { label: "Output of a real run (moto, IAM enforced)", text: r.output },
    verification: { status: "run-verified", method: `Run by the SynfraCore team on ${r.engine} on ${r.date}: this exact script, AWS CLI 2.44.7. The setup requests ran unchecked, as an admin's would; every request after them was checked against IAM. Run once, not on every build. ${EMULATOR.replace("(000000000000)", "(123456789012)")}`, checkedOn: r.date },
  };
};
/** A Terraform or Bicep file: validated from its record, never deployed. */
export const iacTask = (id: string, b: TaskArgs & { lang: "hcl" | "bicep" }): TaskItem => {
  const r = IAC[id];
  const label = b.codeLabel ?? (b.lang === "hcl" ? "Solution (main.tf)" : "Solution (main.bicep)");
  if (!ok(r)) {
    return { ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn, solution: [{ label, lang: b.lang, code: (r as RunRecord | undefined)?.command ?? "" }], after: b.after, expected: "No stored validation for this file yet.", verification: unchecked(`Not validated yet: ${b.reviewedAgainst}.`) };
  }
  return {
    ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn ?? (b.lang === "hcl" ? "Any folder with Terraform 1.10 or later: save as main.tf and run the check below. No cloud account is needed to validate." : "Azure CLI with Bicep (az bicep install): save as main.bicep and run the check below. No subscription is needed to build."),
    solution: [{ label, lang: b.lang, code: r.command }, sh(r.check ?? "", "Check (what was run)")], after: b.after,
    output: { label: "Output of the check", text: r.output },
    verification: { status: "validated", method: `Validated by the SynfraCore team with ${r.engine} on ${r.date}: \`${r.check}\` on this exact file. Nothing was deployed: a valid file can still fail at apply time (names taken, quotas, permissions).`, checkedOn: r.date },
  };
};
/** Azure CLI reviewed against Microsoft Learn: no subscription is used here. */
export const azTask = (id: string, b: Base & { task: string; code: string; expected: string; page: string; tryIn?: string; after?: TaskItem["after"] }): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn ?? "Your own Azure subscription (a free account works for most of this), in Cloud Shell or the Azure CLI.",
  solution: [sh(b.code, "Solution (Azure CLI)")], expected: b.expected, after: b.after,
  verification: { status: "code-reviewed", engine: "an Azure subscription", method: `Reviewed against Microsoft Learn (${b.page}, ${CHECKED}), not executed.`, checkedOn: CHECKED },
});
/** AWS CLI for a service the emulator does not offer: reviewed against the AWS docs. */
export const awsTask = (id: string, b: Base & { task: string; code: string; expected: string; page: string; reason?: string; tryIn?: string; after?: TaskItem["after"] }): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn ?? "A sandbox AWS account you are allowed to practise in (watch the cost: delete what you create).",
  solution: [sh(b.code)], expected: b.expected, after: b.after,
  verification: { status: "code-reviewed", engine: "an AWS account", method: `Reviewed against AWS docs (${b.page}, ${CHECKED}), not executed: ${b.reason ?? "LocalStack's open-source image does not offer this service."}`, checkedOn: CHECKED },
});
