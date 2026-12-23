// Cloud workbook: "Security and governance". Task code and outputs come from
// the run records (runs/localstack, runs/iac).
import type { PrepSection } from "../types";
import { S, checked, iacTask, lsTask, qa } from "./sources";

export const security: PrepSection = {
  slug: "security",
  title: "Security and governance",
  intro: "Keys, secrets, audit logs, organisation-wide guardrails and landing zones. KMS, Secrets Manager and tagging ran on LocalStack; the Azure Policy assignment was validated with Terraform. Identity-side controls (roles, SCPs, RBAC) are in [Identity](/prep/cloud/identity).",
  countLabel: "4 tasks, 8 questions",
  items: [
    qa("g01", { level: "Intermediate", title: "KMS keys: AWS managed, customer managed, rotation", tags: ["kms", "rotation"], sources: [S.kmsRot],
      answer: "**AWS managed keys** (`aws/s3`, `aws/rds` …) are created and rotated by AWS; you can't change their policy. **Customer managed keys** are yours: you write the key policy (who can use and administer the key), can disable or schedule deletion, and see every use in CloudTrail. **Automatic rotation** creates new key material on a schedule; the default rotation period is **365 days** and you can set a custom period, or rotate **on demand** (which doesn't change the automatic schedule). Old material is kept, so data encrypted before a rotation still decrypts: rotation does not re-encrypt your data.",
      v: checked("Read against the AWS KMS \"Rotate AWS KMS keys\" page on 2026-12-23.") }),
    lsTask("g02", {
      level: "Intermediate", title: "A KMS key with a 180-day rotation, and an encrypt round trip", tags: ["kms"],
      sources: [S.kmsRot, S.kmsCrypto], reviewedAgainst: "the AWS KMS developer guide",
      why: "Interviewers ask for envelope encryption next: `kms encrypt` is only for small values; for files, `generate-data-key` gives a plaintext data key to encrypt locally and an encrypted copy to store beside the data.",
      task: "Create a customer managed key, turn on rotation every 180 days and read the status back, then encrypt a short token and decrypt it.",
    }),
    lsTask("g03", {
      level: "Intermediate", title: "Secrets Manager: create, read, new version", tags: ["secrets-manager"],
      sources: [S.smRot], reviewedAgainst: "the Secrets Manager user guide",
      why: "Apps read the secret at runtime (or through a cache) by name, so a rotation changes nothing in code or config. The `AWSCURRENT`/`AWSPREVIOUS` labels let an app that still holds the old value keep working during the switch.",
      task: "Store database credentials as a JSON secret (example values only), read one field, put a new value, and list the version stages.",
    }),
    qa("g04", { level: "Intermediate", title: "Azure Key Vault: RBAC, soft delete, purge protection", tags: ["key-vault"], sources: [S.kvRbac, S.kvSoft],
      answer: "Key Vault's **control plane** (create, delete, configure the vault) always uses Azure RBAC. For the **data plane** (reading secrets, using keys) choose **Azure RBAC** (Key Vault Secrets User, Key Vault Crypto User …) over the **legacy access policies**, so all access is in one model and can be scoped and audited. **Soft delete** keeps deleted secrets, keys, certificates and vaults recoverable for **7 to 90 days (90 by default)**; the period is set when the vault is created and can't be changed. **Purge protection** stops anyone, including admins, from permanently deleting during that period: turn it on for production vaults.",
      v: checked("Read against Microsoft Learn's Key Vault RBAC guide and soft-delete overview on 2026-12-23.") }),
    qa("g05", { level: "Intermediate", title: "Rotating secrets without an outage", tags: ["rotation", "secrets"], sources: [S.smRot, S.kvSoft],
      answer: "Secrets Manager offers **managed rotation** for many services (no Lambda function needed) and **rotation by Lambda function** for the rest. The safe pattern is two users or two keys: create the new credential, test it, switch the `AWSCURRENT` label, and only then disable the old one (\"alternating users\"). Apps must re-read the secret on authentication failure instead of caching it forever. Better still, remove the secret: IAM database authentication, managed identities to Azure SQL, IAM roles instead of access keys.",
      v: checked("Read against the Secrets Manager rotation page on 2026-12-23.") }),
    qa("g06", { level: "Intermediate", title: "Azure Policy effects", tags: ["azure-policy", "governance"], sources: [S.azPolicy],
      answer: "A policy definition's **effect** decides what happens on a match: **deny** (block the request), **audit** (allow, mark non-compliant), **append** and **modify** (add or change properties, such as tags), **auditIfNotExists** and **deployIfNotExists** (check, or deploy, a related resource such as a diagnostic setting), **denyAction** (block an action such as delete), **manual** (attest compliance by hand) and **disabled**, plus a few specialised ones (`addToNetworkGroup`, `auditAction`, `mutate`). Assign at a management group, subscription or resource group; group many definitions into an **initiative**. AWS comparison: SCPs block actions for principals; Config rules and conformance packs detect and remediate, much like audit/deployIfNotExists.",
      v: checked("Read against Microsoft Learn's Azure Policy effects page on 2026-12-23.") }),
    qa("g07", { level: "Intermediate", title: "Landing zones on AWS and Azure", tags: ["landing-zone", "control-tower"], sources: [S.ct, S.alz, S.blueprints], volatile: true,
      answer: "A **landing zone** is the multi-account (or multi-subscription) starting point every workload goes into: an organisation structure, central identity, a log archive, a security tooling account, shared networking and guardrails. **AWS Control Tower** builds one on AWS Organizations, Service Catalog and IAM Identity Center, applies **controls** (sometimes called guardrails) and vends new accounts. **Azure landing zones** (Cloud Adoption Framework) are a reference architecture of management groups, policy assignments, a connectivity hub and a management subscription, deployed with Bicep or Terraform (Azure Verified Modules). **Azure Blueprints is retiring on 31 January 2027**: Microsoft recommends deployment stacks (or Template Specs) with Azure Policy instead.",
      v: checked("Read against \"What is AWS Control Tower?\", Microsoft Learn's Azure landing zones page and the Azure Blueprints overview (Blueprints retires 31 January 2027) on 2026-12-23.") }),
    qa("g08", { level: "Basic", title: "Who did what: CloudTrail and the Azure Activity Log", tags: ["audit", "cloudtrail", "activity-log"], sources: [S.cloudtrail, S.activityLog],
      answer: "**CloudTrail** records API calls in an AWS account. **Event history** shows the **last 90 days of management events** per Region with no setup; for anything longer, or for data events (S3 object reads, Lambda invokes), create a **trail** (an organisation trail into a central, locked-down log bucket). The **Azure Activity Log** records control-plane operations on a subscription and keeps them **90 days**; send it to a Log Analytics workspace or storage with a diagnostic setting to keep more. In an incident the first question is often \"who changed this?\", answered from these logs, so they must be on before you need them.",
      v: checked("Read against the CloudTrail user guide and Microsoft Learn's Activity Log page on 2026-12-23.") }),
    qa("g09", { level: "Intermediate", title: "Microsoft Defender for Cloud (and the AWS side)", tags: ["defender", "cspm"], sources: [S.securityHub, S.guardDuty, S.inspector, S.awsConfig, S.defender],
      answer: "**Microsoft Defender for Cloud** has two halves: **CSPM** (cloud security posture management: finds misconfigurations and gives a secure score; Foundational CSPM is free, Defender CSPM is paid) and **CWPP** (workload protection plans for servers, containers, storage, databases and more). It can also connect AWS and GCP accounts. On AWS the same jobs are spread over several services: Security Hub (posture and findings), GuardDuty (threat detection), Inspector (vulnerabilities) and Config (configuration rules). An interviewer mostly wants to hear that you would turn these on centrally in the landing zone, route findings to one place and act on the high ones.",
      v: checked("The Defender for Cloud facts were read against Microsoft Learn's introduction on 2026-12-23; the AWS service roles against the Security Hub, GuardDuty, Inspector and Config pages the same day.") }),
    lsTask("g10", {
      level: "Basic", title: "Tags for cost and ownership, and finding untagged buckets", tags: ["tagging", "governance"],
      sources: [S.tagging], reviewedAgainst: "the AWS tagging best practices whitepaper",
      why: "Without an owner and a cost-centre tag, nobody can say who pays for a resource or who may delete it. Tags are also what budgets, cost reports and cleanup scripts filter on.",
      task: "Tag a bucket and an SQS queue with cost-center CC-104 (the queue at creation), read both tags back, and list every bucket that has no tags.",
      after: [{ md: "In a real account, `aws resourcegroupstaggingapi get-resources --tag-filters Key=cost-center,Values=CC-104` lists every tagged resource across services in one call (LocalStack's open-source image returned nothing for it, so it is not part of the stored run). Enforce tags at creation with SCP conditions or Azure Policy (modify/deny), not by asking people." }],
    }),
    iacTask("g11", {
      level: "Intermediate", title: "Terraform: restrict a resource group to Indian regions with Azure Policy", tags: ["terraform", "azure-policy"], lang: "hcl",
      sources: [S.azPolicy, S.tfValidate], reviewedAgainst: "the azurerm provider and Azure Policy docs",
      why: "Data-residency rules (common for Indian banks and Gulf government clients) become a policy that blocks the wrong region at deploy time, instead of a document nobody reads.",
      task: "Assign the built-in \"Allowed locations\" policy to a resource group, allowing only centralindia and southindia. Look the definition up by display name instead of pasting its ID.",
    }),
    qa("g12", { level: "Intermediate", title: "Encryption at rest and in transit, in one answer", tags: ["encryption"], sources: [S.kmsCrypto, S.s3Enc],
      answer: "**At rest:** turn on encryption for every store (most services encrypt by default now: S3 has applied SSE-S3 to every new object since 5 January 2023), and use **customer-managed keys** where you need control over the key policy, an audit trail of every use, or the ability to cut access by disabling a key. Large data uses **envelope encryption**: a data key encrypts the data, and the KMS key (or Key Vault key) encrypts the data key. **In transit:** TLS everywhere, including inside the VPC; enforce it (an S3 bucket policy denying `aws:SecureTransport = false`, `minimumTlsVersion` on storage accounts, HTTPS-only listeners). **Who can decrypt** is the real control: that is decided by IAM and key policies, so least privilege matters more than the algorithm.",
      v: checked("Read against the AWS KMS cryptography essentials and S3 default encryption FAQ on 2026-12-23.") }),
  ],
};
