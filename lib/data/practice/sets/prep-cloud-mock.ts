// Cloud Engineer (AWS + Azure) prep workbook: the 40-question mock test
// (PREP11, 2026-12-23). Original questions written with Claude for this
// workbook from its own sections; not real exam questions, not from any
// vendor/course material or exam dump. Domains: Fundamentals 3, Identity 6,
// Networking 7, Compute 4, Storage and databases 5, Serverless and
// containers 4, IaC 3, Security and governance 4, Cost 2, Troubleshooting 2.
// Behaviour questions match the workbook's run records
// (lib/data/prep/cloud/runs); changing facts were read in the official docs
// below on 2026-12-23. RAW keeps the correct option first for review;
// balanceAnswerPositions spreads the positions (≤40% each).
// Premium option B (owner, 2026-12-18): label only, no gating.
import type { PracticeQuestion, PracticeSet } from "../types";
import { balanceAnswerPositions } from "../balanceAnswerPositions";

const q = (n: number, domain: string, question: string, options: string[], explanation: string): PracticeQuestion => ({
  id: `prep-cloud-mock-${String(n).padStart(2, "0")}`, domain, question, options, correct: 0, explanation,
});

const RAW: PracticeQuestion[] = [
  q(1, "Fundamentals", "On an EC2 instance, who patches the guest operating system?", ["The customer", "AWS", "Both, on alternate months", "Nobody: it patches itself"], "Under the shared responsibility model the provider secures the hypervisor and below; the guest OS on a VM is the customer's."),
  q(2, "Fundamentals", "The business accepts losing at most 1 minute of data and 15 minutes of downtime. Which DR option fits best at the lowest cost?", ["Warm standby in a second Region", "Backup and restore", "No DR: two AZs are enough", "Restoring last night's snapshot"], "An RPO of 1 minute needs continuous replication and an RTO of 15 minutes needs infrastructure already running, which is warm standby."),
  q(3, "Fundamentals", "How many pillars does the Azure Well-Architected Framework have?", ["Five", "Six", "Four", "Seven"], "Reliability, security, cost optimisation, operational excellence and performance efficiency. AWS's framework adds sustainability for six."),
  q(4, "Identity", "An identity policy allows s3:GetObject on a bucket's objects. A second statement in the same policy denies s3:GetObject on payroll/*. What happens to a read of payroll/dec.csv?", ["Denied", "Allowed, because an allow exists", "Allowed for the bucket owner only", "It depends on statement order"], "An explicit deny in any applicable policy overrides any allow. Statement order does not matter."),
  q(5, "Identity", "A user's identity policy allows s3:*, and the user's permissions boundary allows only s3:Get* and s3:List*. Can the user delete an object?", ["No", "Yes", "Only in their own bucket", "Only with MFA"], "Effective permissions must be allowed by both the identity policy and the boundary. A boundary never grants on its own."),
  q(6, "Identity", "Which statement about service control policies is true?", ["They don't grant permissions and don't affect the management account", "They grant permissions to every account in the OU", "They apply only to the management account", "They replace IAM policies"], "SCPs set a maximum for principals in member accounts; users still need an IAM allow, and the management account is not affected."),
  q(7, "Identity", "In a role, what does the trust policy define?", ["Who may assume the role", "What the role may do", "How long the role exists", "Which Region the role works in"], "The trust policy names the principals allowed to assume the role; the permissions policies define what it can then do."),
  q(8, "Identity", "Which list gives Azure RBAC's scope levels from broadest to narrowest?", ["Management group, subscription, resource group, resource", "Tenant, region, subscription, resource", "Subscription, management group, resource, resource group", "Directory, app, resource group, resource"], "Assignments at a scope are inherited by everything below it."),
  q(9, "Identity", "Several scale-set instances are rebuilt every week and must keep the same Azure role assignments. Which identity fits?", ["A user-assigned managed identity", "A system-assigned managed identity on each VM", "A service principal with a client secret in app settings", "The deploying engineer's account"], "A user-assigned identity is its own resource, so it survives rebuilds and can be attached to many resources."),
  q(10, "Networking", "What makes an AWS subnet public?", ["A route to an internet gateway in its route table", "Its CIDR range", "A security group that allows 0.0.0.0/0", "Being in the first AZ"], "Only the route matters; instances also need a public IP to be reachable from the internet."),
  q(11, "Networking", "A NACL allows inbound TCP 443 from everywhere but has no outbound rules beyond the default deny. What do clients see?", ["Timeouts: the replies are blocked", "Normal service", "Connection refused", "A TLS error"], "NACLs are stateless; replies leave on ephemeral ports and need their own outbound allow."),
  q(12, "Networking", "How many addresses does AWS reserve in every subnet?", ["Five", "Two", "None", "Ten"], "The first four and the last address. Azure reserves five as well."),
  q(13, "Networking", "VPC A peers with B, and B peers with C. Can A reach C through B?", ["No: peering is not transitive", "Yes, automatically", "Yes, if B allows it in its security group", "Only for DNS"], "Use a direct peering between A and C or a Transit Gateway."),
  q(14, "Networking", "Which AWS services can use a gateway VPC endpoint?", ["S3 and DynamoDB", "Every AWS service", "Only S3", "EC2 and Lambda"], "Gateway endpoints exist only for S3 and DynamoDB and have no additional charge; most other services use interface endpoints."),
  q(15, "Networking", "Two NSG rules match a packet: priority 200 allow and priority 150 deny. What happens?", ["Denied by the priority-150 rule", "Allowed by the priority-200 rule", "Allowed, because allow wins ties", "Both are logged and the packet passes"], "Lower numbers are processed first, and processing stops at the first match."),
  q(16, "Networking", "A storage account has a private endpoint, but a VM in the VNet still resolves the account to a public IP. What is the most likely cause?", ["The privatelink DNS zone isn't linked to the VNet", "The storage account is in the wrong SKU", "The NSG blocks port 443", "The VM needs a public IP"], "The name must resolve through the privatelink.blob.core.windows.net zone to the endpoint's private IP."),
  q(17, "Compute", "In c7gn.4xlarge, what does the g mean?", ["AWS Graviton processor", "GPU", "General purpose", "Generation"], "The letter is the series (c), the number the generation (7), then options (g for Graviton, n for networking), then the size."),
  q(18, "Compute", "An Auto Scaling group created with the CLI uses ELB health checks and keeps terminating instances that are still starting. What should you check first?", ["The health check grace period", "The instance's Region", "The number of AZs", "The SSH key"], "Created through the CLI, SDK or CloudFormation, the grace period defaults to 0 seconds, so booting instances fail the health check."),
  q(19, "Compute", "How much notice does Azure give before evicting a Spot VM?", ["30 seconds", "Two minutes", "One hour", "None"], "Azure evicts Spot VMs with 30 seconds' notice; AWS sends a Spot interruption notice two minutes before."),
  q(20, "Compute", "Which load balancer fits a web API that needs path-based routing and a WAF in one Azure region?", ["Application Gateway", "Azure Load Balancer", "Traffic Manager", "A NAT gateway"], "Application Gateway is the regional layer-7 proxy with a web application firewall."),
  q(21, "Storage and databases", "Versioning is on. You delete report.csv. What does a normal listing show, and what is in the bucket?", ["Nothing listed; both versions plus a delete marker remain", "Nothing listed and nothing remains", "The older version is listed", "An error"], "The delete adds a delete marker; removing the marker restores the latest version."),
  q(22, "Storage and databases", "What is the minimum storage duration charged for S3 Glacier Deep Archive?", ["180 days", "30 days", "90 days", "None"], "Standard-IA and One Zone-IA have 30 days, Glacier Instant and Flexible Retrieval 90, Deep Archive 180."),
  q(23, "Storage and databases", "Which RDS deployment has standbys that can serve reads?", ["A Multi-AZ DB cluster", "A Multi-AZ DB instance", "A Single-AZ instance with backups", "None of them"], "The Multi-AZ DB cluster has two readable standbys; the Multi-AZ DB instance's single standby doesn't serve reads."),
  q(24, "Storage and databases", "A DynamoDB put uses attribute_not_exists(orderId), and the order already exists. What does the caller get?", ["ConditionalCheckFailedException", "The item is overwritten", "The item is merged", "A throttling error"], "The condition makes the write safe to retry: the second create fails instead of overwriting."),
  q(25, "Storage and databases", "Which Azure redundancy option writes synchronously across three availability zones in one region?", ["ZRS", "LRS", "GRS", "RA-GRS"], "LRS keeps three copies in one data centre; GRS and RA-GRS add an asynchronous copy in a paired region."),
  q(26, "Serverless and containers", "What is the maximum timeout of a standard AWS Lambda function invocation now?", ["30 minutes (1,800 seconds)", "15 minutes", "5 minutes", "No limit"], "The Lambda quotas page gives 1,800 seconds; older material still says 15 minutes."),
  q(27, "Serverless and containers", "aws lambda invoke returns StatusCode 200 and FunctionError Unhandled. What happened?", ["The invocation ran but the function failed, for example by timing out", "The function succeeded", "The function was never called", "The CLI failed to authenticate"], "The status code describes the invocation; the function's own failure is in FunctionError and the payload."),
  q(28, "Serverless and containers", "An SQS queue has maxReceiveCount 2 and a DLQ. A consumer receives a message twice without deleting it. Where is the message on the third receive?", ["In the dead-letter queue", "Back in the queue with a higher count", "Deleted", "In both queues"], "After the set number of failed receives, SQS moves the message to the DLQ."),
  q(29, "Serverless and containers", "Which Azure Functions plan does Microsoft recommend for new serverless function apps?", ["Flex Consumption", "Consumption (legacy)", "Dedicated", "Premium, always"], "Microsoft marks the Consumption plan as legacy and points new apps to Flex Consumption."),
  q(30, "IaC", "Which Terraform S3 backend setting enables S3-native state locking?", ["use_lockfile = true", "dynamodb_table", "lock = s3", "encrypt = true"], "DynamoDB-based locking is deprecated; use_lockfile writes a lock file next to the state in the bucket."),
  q(31, "IaC", "What does terraform validate check?", ["Syntax and internal consistency of the configuration, without contacting the cloud", "That the resources exist", "That the plan has no changes", "That the account has quota"], "Validate checks the configuration itself; a valid file can still fail at plan or apply time."),
  q(32, "IaC", "Which Azure command previews a Bicep deployment's changes without making them?", ["az deployment group what-if", "az bicep build", "az deployment group validate --apply", "az group export"], "What-if reports each resource change, such as Create, Delete, Modify or NoChange, and changes nothing."),
  q(33, "Security and governance", "What does automatic rotation of a KMS key do to data encrypted before the rotation?", ["Nothing: older key material is kept and still decrypts it", "Re-encrypts it immediately", "Makes it unreadable", "Deletes it after 365 days"], "Rotation creates new key material for new encryptions; it does not re-encrypt existing data."),
  q(34, "Security and governance", "An auditor asks who deleted a resource group in your Azure subscription 120 days ago. The Activity Log was never exported. What do you tell them?", ["The default Activity Log keeps events 90 days, so that record is gone; export it to a workspace or storage from now on", "Look it up in the Activity Log: it keeps every event forever", "Check the resource group's own deletion log", "Ask Microsoft support to restore the Activity Log"], "The Activity Log keeps events 90 days by default; send it to a Log Analytics workspace or storage to keep them longer."),
  q(35, "Security and governance", "Which Azure Policy effect blocks a non-compliant resource from being created?", ["deny", "audit", "auditIfNotExists", "disabled"], "Audit marks non-compliance but allows the request; deny blocks it."),
  q(36, "Security and governance", "What happens to Azure Blueprints on 31 January 2027?", ["It is retired", "It becomes generally available", "It moves to Azure Policy automatically", "Nothing: it stays in preview"], "Microsoft recommends deployment stacks or Template Specs with Azure Policy instead."),
  q(37, "Cost", "Which commitment applies across EC2 instance families, Regions, Fargate and Lambda?", ["Compute Savings Plans", "EC2 Instance Savings Plans", "Standard Reserved Instances", "Spot Instances"], "EC2 Instance Savings Plans are tied to one family in one Region; Compute Savings Plans are the flexible kind."),
  q(38, "Cost", "Private instances pull large files from S3 through a NAT gateway. Which change cuts that cost?", ["An S3 gateway endpoint on their route table", "A bigger NAT gateway", "A second internet gateway", "Moving the bucket to Glacier"], "Traffic to S3 then skips the NAT gateway, and gateway endpoints have no additional charge."),
  q(39, "Troubleshooting", "A connection to a database port times out (no reply at all). Where do you look first?", ["Security groups, NACLs or routes on the path", "The database's user permissions", "The application's error log only", "The TLS certificate"], "A timeout means packets are dropped on the way; a refusal would mean the host answered."),
  q(40, "Troubleshooting", "A user gets AccessDenied reading an S3 object. The policy's Resource is arn:aws:s3:::exports. What is wrong?", ["Object actions need the object ARN, such as arn:aws:s3:::exports/*", "The bucket must be public", "The user needs a permissions boundary", "S3 doesn't support identity policies"], "s3:GetObject acts on objects; the bucket ARN alone matches only bucket-level actions such as ListBucket."),
];

export const prepCloudMock: PracticeSet = {
  slug: "prep-cloud-mock",
  title: "Cloud Engineer (AWS + Azure) Interview Mock Test (Prep Workbook)",
  academy: "cloud",
  technology: "aws",
  level: "Intermediate",
  premiumLabel: true,
  lastVerified: "2026-12-23",
  sources: [
    { label: "AWS docs: IAM policy evaluation logic", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html" },
    { label: "AWS docs: permissions boundaries for IAM entities", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_boundaries.html" },
    { label: "AWS docs: subnet CIDR blocks", url: "https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html" },
    { label: "AWS docs: S3 storage classes", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html" },
    { label: "AWS docs: Lambda quotas", url: "https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html" },
    { label: "Terraform docs: S3 backend", url: "https://developer.hashicorp.com/terraform/language/backend/s3" },
    { label: "Microsoft Learn: understand scope for Azure RBAC", url: "https://learn.microsoft.com/en-us/azure/role-based-access-control/scope-overview" },
    { label: "Microsoft Learn: network security groups", url: "https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview" },
    { label: "Microsoft Learn: Azure Functions hosting options", url: "https://learn.microsoft.com/en-us/azure/azure-functions/functions-scale" },
    { label: "Microsoft Learn: Azure Blueprints overview", url: "https://learn.microsoft.com/en-us/azure/governance/blueprints/overview" },
  ],
  questions: balanceAnswerPositions(RAW, "prep-cloud-mock"),
};
