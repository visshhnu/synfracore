// Cloud workbook: "Infrastructure as code: Terraform, CloudFormation, Bicep".
// Terraform/Bicep files come from runs/iac (validated, not deployed); the
// CloudFormation task ran on LocalStack.
import type { PrepSection } from "../types";
import { S, checked, iacTask, lsTask, qa } from "./sources";

export const iac: PrepSection = {
  slug: "iac",
  title: "IaC: Terraform, CloudFormation, Bicep",
  intro: "Cloud-specific IaC: provider resources for AWS and Azure, remote state for each, CloudFormation and Bicep. Terraform basics (plan/apply, modules, state commands) are in the [DevOps workbook](/prep/devops/terraform). Every Terraform and Bicep file here passed `terraform validate` or `az bicep build`; nothing was deployed, so names, quotas and permissions were not tested.",
  countLabel: "5 tasks, 5 questions",
  items: [
    qa("ic01", { level: "Intermediate", title: "Terraform state on AWS: S3 and locking", tags: ["terraform", "state", "s3"], sources: [S.tfS3, S.tfUnlock],
      why: "Two people running apply at once on one state file can corrupt it. Locking is what stops that, and the recommended way to lock on AWS changed.",
      answer: "Keep state in an **S3 bucket** with versioning and encryption, one key per stack (`network/dev/terraform.tfstate`), and access restricted to the pipeline role and admins. For locking, set **`use_lockfile = true`**: Terraform writes a lock file next to the state in the same bucket. The older **DynamoDB-table locking is deprecated** and will be removed in a future minor version; both can be enabled together while you migrate. If a crashed run leaves a lock behind, `terraform force-unlock <LOCK_ID>`, only after confirming nobody is running ([t12](/prep/cloud/troubleshooting)).",
      v: checked("Read against the Terraform S3 backend and force-unlock pages on 2026-12-23.") }),
    qa("ic02", { level: "Intermediate", title: "Terraform state on Azure: the azurerm backend", tags: ["terraform", "state", "azure-storage"], sources: [S.tfAzurerm],
      answer: "Use a storage account and a blob container: `backend \"azurerm\" { resource_group_name, storage_account_name, container_name, key }`. Locking and consistency checks use **Azure Blob Storage's native capabilities**, so no extra service is needed. Protect the account: no public access, soft delete and versioning for blobs, and authenticate with Entra ID (`use_azuread_auth`) or a managed identity instead of account keys.",
      v: checked("Read against the Terraform azurerm backend page on 2026-12-23.") }),
    lsTask("ic03", {
      level: "Intermediate", title: "A CloudFormation stack with a parameter and an output", tags: ["cloudformation"],
      sources: [S.cfnDrift], reviewedAgainst: "the CloudFormation user guide",
      why: "`aws cloudformation deploy` creates a change set and executes it in one step, and works for both create and update. Validate first: a bad template fails in a second instead of half-way through a stack.",
      task: "Write a template with an `Env` parameter (dev or prod) and a versioned S3 bucket named from it, validate it, deploy it as `reports-dev`, and print the stack status, its output and the bucket's versioning.",
    }),
    iacTask("ic04", {
      level: "Intermediate", title: "Terraform (aws 6.x): a private, encrypted, versioned bucket", tags: ["terraform", "aws", "s3"], lang: "hcl",
      sources: [S.tfValidate, S.s3Bpa, S.s3Enc], reviewedAgainst: "the AWS provider",
      why: "In current AWS provider versions the bucket's settings are separate resources (`aws_s3_bucket_versioning`, `…_server_side_encryption_configuration`, `…_public_access_block`). Old examples with everything inside `aws_s3_bucket` don't work on current providers.",
      task: "Write Terraform for a `synfracore-reports-<env>` bucket with an `env` variable validated to dev or prod, versioning, SSE-KMS default encryption with a Bucket Key, all four Block Public Access settings, tags, and the ARN as an output.",
    }),
    iacTask("ic05", {
      level: "Intermediate", title: "Terraform (azurerm 5.x): a storage account and a private container", tags: ["terraform", "azurerm", "storage"], lang: "hcl",
      sources: [S.tfValidate, S.azRedund], reviewedAgainst: "the azurerm provider",
      mistake: ["Copying an azurerm 3.x example with `storage_account_name` on the container.", "azurerm 5.x takes `storage_account_id`. And since 4.0 the provider block needs `subscription_id` (here from a variable)."],
      task: "Write Terraform for a resource group in Central India, a ZRS StorageV2 account with TLS 1.2 minimum and no public blob access, and a private `exports` container.",
    }),
    iacTask("ic06", {
      level: "Intermediate", title: "Bicep: the same storage account", tags: ["bicep", "storage"], lang: "bicep",
      sources: [S.bicepCli, S.azRedund], reviewedAgainst: "the Bicep docs",
      why: "Bicep compiles to an ARM template: `az bicep build` catches syntax and type errors locally, and `what-if` (ic08) shows the change before deploying.",
      task: "Write Bicep with an `env` parameter (dev or prod), a ZRS StorageV2 account named from it, TLS 1.2, HTTPS only, no public blob access, tags, and the account ID as an output.",
    }),
    iacTask("ic07", {
      level: "Intermediate", title: "A Terraform S3 backend with S3-native locking", tags: ["terraform", "backend"], lang: "hcl",
      sources: [S.tfS3, S.tfValidate], reviewedAgainst: "the Terraform S3 backend page",
      task: "Write the `terraform` block for a stack whose state lives in `synfracore-tfstate` under `network/dev/`, encrypted, with `use_lockfile`, plus one data source and output so the file is complete.",
      after: [{ md: "`terraform init -backend=false` skips connecting to the bucket, which is why this validates without AWS credentials. A real `terraform init` needs the bucket to exist and the caller to have `s3:GetObject` and `s3:PutObject` on the state key, plus `s3:DeleteObject` on the `.tflock` key (Terraform never deletes the state file itself)." }],
    }),
    qa("ic08", { level: "Intermediate", title: "Preview before you deploy: plan, change sets, what-if", tags: ["preview", "what-if"], sources: [S.whatIf],
      answer: "Every IaC tool has a dry run, and production pipelines should always show it for approval: **`terraform plan`** (save it with `-out` and apply exactly that file), **CloudFormation change sets** (create, review, execute), and **Azure's what-if** for Bicep/ARM (`az deployment group what-if …`), which reports each resource change as Create, Delete, Modify, Deploy, NoChange or Ignore and **makes no changes**. Read a preview for deletes and replacements first: a renamed resource or a changed immutable property often means destroy-and-recreate.",
      v: checked("Read against Microsoft Learn \"Bicep deployment what-if operation\" on 2026-12-23.") }),
    qa("ic09", { level: "Intermediate", title: "Drift: someone changed it in the console", tags: ["drift", "cloudformation", "terraform"], sources: [S.cfnDrift],
      answer: "**Drift** is when the real resource no longer matches the code. **CloudFormation drift detection** compares each supported resource with the template and reports it as `IN_SYNC`, `MODIFIED`, `DELETED` or `NOT_CHECKED`. **Terraform** finds drift on every `plan` (it refreshes state from the provider) and `terraform plan -refresh-only` shows only the drift. Fix it one way, never both: either put the change into code and apply, or re-apply the code to undo it. Prevent it with read-only console access in production, and alerts on console changes from CloudTrail or the Azure Activity Log.",
      v: checked("Read against the CloudFormation drift detection page on 2026-12-23.") }),
    qa("ic10", { level: "Intermediate", title: "Terraform, CloudFormation/CDK or Bicep?", tags: ["iac", "choice"],
      answer: "**Terraform**: one language for many providers (AWS, Azure, GCP, SaaS such as DNS and monitoring), large module ecosystem, you manage the state. **CloudFormation** (and CDK on top of it): AWS only, state managed by AWS, new AWS features often appear here first, integrates with StackSets for many accounts. **Bicep**: Azure only, compiles to ARM, no state file (Azure itself is the state), day-one support for new Azure resource types. Typical answers: multi-cloud or mixed SaaS → Terraform; AWS-only shop with CDK developers → CDK; Azure-only platform team → Bicep or Terraform. Whatever the tool, the same rules: code review, a preview in the pipeline, and no console changes in production." }),
  ],
};
