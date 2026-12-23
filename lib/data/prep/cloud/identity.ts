// Cloud workbook: "Identity: AWS IAM, Microsoft Entra ID and Azure RBAC".
// Task code and outputs come from the run records (runs/localstack, runs/moto,
// runs/iac); Azure CLI is reviewed against Microsoft Learn.
import type { PrepSection } from "../types";
import { S, awsTask, azTask, checked, glossary, iacTask, lsTask, motoTask, qa } from "./sources";

export const identity: PrepSection = {
  slug: "identity",
  title: "Identity: IAM, Entra ID and Azure RBAC",
  intro: "Who can do what, in both clouds. AWS keeps identities and permissions in IAM; Azure splits them: Microsoft Entra ID holds the identities, Azure RBAC grants access to resources. The policy-logic tasks run on moto with IAM enforcement on (LocalStack's open-source image does not enforce IAM).",
  countLabel: "6 tasks, 7 questions, 1 glossary",
  items: [
    qa("id01", { level: "Basic", title: "IAM users, groups, roles and IAM Identity Center", tags: ["iam", "identity-center"], sources: [S.idc, S.eval],
      why: "\"We gave the CI server an IAM user with access keys\" is the most common identity mistake interviewers probe for.",
      answer: "An **IAM user** is a long-lived identity with a password and/or access keys. A **group** collects users so policies are attached once. A **role** has no long-term credentials: a trusted principal (a person, an EC2 instance, a Lambda function, another account, a CI system through OIDC) **assumes** it and gets temporary credentials. **IAM Identity Center** (formerly AWS SSO) is where people should sign in: one place, connected to your company directory, that gives each person roles in many accounts through permission sets. Rule of thumb for an interview: **people use Identity Center, workloads use roles, IAM users with access keys are the exception** (and get rotated and monitored).",
      v: checked("Read against the IAM Identity Center user guide and the IAM policy evaluation page on 2026-12-23.") }),
    qa("id02", { level: "Intermediate", title: "How AWS decides allow or deny", tags: ["iam", "policy-evaluation"], sources: [S.eval, S.evalDeny],
      answer: "Every request starts as **denied** (implicit deny). AWS then reads every policy that applies: identity policies, resource policies (such as a bucket policy), permissions boundaries, session policies, and the organisation's SCPs and RCPs. **An explicit Deny in any of them ends the decision: denied.** Otherwise the request needs an Allow, and any boundary, session policy or SCP in play must also allow it. So: explicit deny > allow > implicit deny. In the same account, an Allow in either the identity policy or the resource policy is enough; across accounts, both sides must allow. Task id05 shows the first rule with a real denial.",
      v: checked("Read against the IAM policy evaluation logic and explicit/implicit deny pages on 2026-12-23.") }),
    lsTask("id03", {
      level: "Intermediate", title: "A role for EC2: trust policy, permissions, instance profile", tags: ["iam", "role", "ec2"],
      sources: [S.eval], reviewedAgainst: "the IAM user guide",
      why: "A role has two policies with two jobs: the trust policy says who may assume it, the permissions policy says what it may then do. Mixing them up is a classic interview slip.",
      mistake: ["Creating the role but no instance profile, then wondering why the role is not in the EC2 console list.", "EC2 uses a role through an instance profile. The console creates one with the same name; the CLI and Terraform don't."],
      task: "Create a role that EC2 can assume, give it read-only S3 access, and wrap it in an instance profile. Print what is attached.",
    }),
    lsTask("id04", {
      level: "Intermediate", title: "Assume a role and see who you are", tags: ["sts", "assume-role"],
      sources: [S.eval], reviewedAgainst: "the IAM user guide",
      why: "Cross-account access, CI pipelines and break-glass access all work this way. The `assumed-role/<role>/<session>` ARN is also what you look for in CloudTrail.",
      task: "Create a role your account may assume, assume it for 15 minutes with a session name, and print the caller identity before and after.",
    }),
    motoTask("id05", {
      level: "Intermediate", title: "Prove that an explicit deny beats an allow", tags: ["iam", "deny", "s3"],
      sources: [S.evalDeny, S.motoAuth], reviewedAgainst: "the IAM policy evaluation logic page",
      why: "Deny statements are how you carve an exception out of a broad allow (all reports except payroll). Seeing three outcomes side by side (allowed, explicitly denied, never allowed) fixes the rule in memory.",
      task: "Give user kiran read access to a bucket with an explicit deny on `payroll/`. As kiran, read a sales file, read a payroll file, and try to upload.",
      after: [{ md: "Three outcomes: the sales read works; the payroll read is denied even though the first statement allows `s3:GetObject` on `/*` (explicit deny); the upload is denied because nothing allows `s3:PutObject` (implicit deny). The error text is the same for both denials, so the reason is in the policies, not the message." }],
    }),
    awsTask("id06", {
      level: "Advanced", title: "Permissions boundaries: the ceiling on what a policy can grant", tags: ["iam", "permissions-boundary"],
      sources: [S.boundaries, S.eval],
      why: "Boundaries let a platform team allow developers to create roles without letting them create a role more powerful than themselves.",
      mistake: ["Thinking a boundary grants permissions.", "A boundary only limits. Effective permissions are what the identity policy allows AND the boundary allows."],
      task: "User `intern` has an identity policy allowing `s3:*`, and a boundary allowing only `s3:Get*` and `s3:List*`. Show that a read works and a delete is denied.",
      page: "IAM \"Permissions boundaries for IAM entities\"",
      reason: "moto 5.2.7 enforced the identity policy but not the boundary in our run, and LocalStack's open-source image enforces neither.",
      code: `aws iam create-policy --policy-name s3-read-boundary --policy-document '{"Version":"2012-10-17","Statement":[
  {"Effect":"Allow","Action":["s3:Get*","s3:List*"],"Resource":"*"}]}'
aws iam create-user --user-name intern \\
  --permissions-boundary arn:aws:iam::<account-id>:policy/s3-read-boundary
aws iam put-user-policy --user-name intern --policy-name s3-all --policy-document '{"Version":"2012-10-17","Statement":[
  {"Effect":"Allow","Action":"s3:*","Resource":"*"}]}'
# then, with intern's credentials:
aws s3api get-object --bucket <bucket> --key notes.txt notes.txt     # allowed: in both
aws s3api delete-object --bucket <bucket> --key notes.txt            # AccessDenied: not in the boundary`,
      expected: "The read succeeds. The delete fails with AccessDenied, because the boundary does not allow s3:DeleteObject. (We ran this on moto 5.2.7 with IAM enforcement on and the delete was allowed: moto enforced the identity policy but not the boundary, so that run proves nothing and is not shown. Run it in a sandbox AWS account to see the denial.)",
    }),
    qa("id07", { level: "Intermediate", title: "SCPs: guardrails for a whole organisation", tags: ["organizations", "scp"], sources: [S.scp],
      answer: "A **service control policy** is attached to an organisation root, an OU or an account, and sets the **maximum** permissions for the IAM users and roles in the member accounts it covers. SCPs **do not grant** anything: a user still needs an IAM Allow. They also **do not affect the management account**, which is one reason to run no workloads there. Typical SCPs: deny leaving the organisation, deny disabling CloudTrail, deny Regions you don't use, deny creating IAM users with access keys. (Resource control policies, RCPs, are the matching ceiling on what resources allow.)",
      v: checked("Read against the AWS Organizations SCP page on 2026-12-23.") }),
    qa("id08", { level: "Intermediate", title: "Microsoft Entra ID versus Azure RBAC", tags: ["entra", "rbac"], sources: [S.entraName, S.rbacRoles],
      why: "\"I made him Global Administrator so he could restart a VM\" mixes the two systems, and gives far more power than needed.",
      answer: "**Microsoft Entra ID** (formerly Azure Active Directory) is the identity service: users, groups, apps, sign-in, MFA, Conditional Access. Its **Entra roles** (Global Administrator, User Administrator …) manage the directory itself. **Azure RBAC** grants access to **Azure resources** (VMs, storage, networks) through role assignments: a security principal, a role definition (Owner, Contributor, Reader, or a specific one such as Virtual Machine Contributor) and a scope. The two are separate: a Global Administrator has no access to subscriptions by default, and a subscription Owner can't reset passwords. AWS comparison: Entra ID ≈ Identity Center's directory side; Azure RBAC ≈ IAM policies on resources.",
      v: checked("Read against Microsoft Learn's Entra ID name change page and \"Azure roles, Microsoft Entra roles, and classic subscription administrator roles\" on 2026-12-23.") }),
    qa("id09", { level: "Intermediate", title: "Azure RBAC scopes and inheritance", tags: ["rbac", "scope"], sources: [S.rbacScope],
      answer: "Azure RBAC has **four scope levels**, from broad to narrow: **management group, subscription, resource group, resource**. A role assigned at one level is **inherited** by everything below it, so Contributor on a subscription is Contributor on every resource group and resource in it. Least privilege therefore means assigning at the **narrowest scope that does the job** (usually a resource group).",
      v: checked("Read against Microsoft Learn \"Understand scope for Azure RBAC\" on 2026-12-23.") }),
    iacTask("id10", {
      level: "Intermediate", title: "Terraform: a user-assigned identity with Reader on one resource group", tags: ["terraform", "azurerm", "rbac", "managed-identity"], lang: "hcl",
      sources: [S.mi, S.rbacScope, S.tfValidate], reviewedAgainst: "the azurerm provider and Microsoft Learn",
      why: "Role assignments in code are reviewable and repeatable; role assignments clicked in the portal are how access drifts.",
      task: "Write Terraform (azurerm 5.x) that creates a resource group, a user-assigned managed identity, and a Reader role assignment for that identity scoped to the resource group only.",
    }),
    azTask("id11", {
      level: "Intermediate", title: "Azure CLI: assign and list a role for a managed identity", tags: ["azure-cli", "rbac"],
      sources: [S.rbacCli, S.rbacScope, S.mi],
      page: "\"Assign Azure roles using Azure CLI\"",
      task: "Give the identity `id-orders-dev` Reader on its resource group from the CLI, then list every role assignment it has.",
      code: `RG_ID=$(az group show --name rg-orders-dev-cin --query id -o tsv)
PRINCIPAL=$(az identity show --name id-orders-dev --resource-group rg-orders-dev-cin --query principalId -o tsv)
# --assignee-object-id + principal type avoids a directory lookup (and its permission) for service principals
az role assignment create --assignee-object-id "$PRINCIPAL" --assignee-principal-type ServicePrincipal \\
  --role Reader --scope "$RG_ID"
az role assignment list --assignee "$PRINCIPAL" --all --query "[].{role:roleDefinitionName, scope:scope}" -o table`,
      expected: "One row: Reader, with the resource group's ID as the scope (/subscriptions/<id>/resourceGroups/rg-orders-dev-cin). If you see the same role at the subscription scope too, someone assigned it more broadly.",
    }),
    qa("id12", { level: "Intermediate", title: "Managed identities: system-assigned or user-assigned?", tags: ["managed-identity", "workload-identity"], sources: [S.mi, S.wi],
      answer: "A **managed identity** is an Entra identity for an Azure resource, with credentials Azure rotates for you: the code asks the local endpoint for a token and never sees a secret. **System-assigned:** created on one resource, shares its lifecycle (deleted with it), one per resource. **User-assigned:** a standalone resource you create once and attach to one or more resources; it survives when they are rebuilt, so role assignments don't have to be redone. Use user-assigned for anything recreated often (scale sets, blue-green slots, IaC-managed apps). For pods on AKS, **Microsoft Entra Workload ID** federates a Kubernetes service account with an identity (the older pod-managed identity add-on is retired). AWS equivalents: instance profiles, Lambda execution roles, EKS Pod Identity / IRSA.",
      v: checked("Read against Microsoft Learn's managed identities overview and the AKS Workload ID overview on 2026-12-23.") }),
    qa("id13", { level: "Intermediate", title: "IMDSv2: why every new instance should require it", tags: ["ec2", "imds", "security"], sources: [S.imds],
      answer: "An EC2 instance gets its role's temporary credentials from the **instance metadata service** at a link-local address. **IMDSv1** answers a simple GET; **IMDSv2** first requires a PUT to get a session token, then the token on every request. That extra step blocks the classic attack where a server-side request forgery bug in a web app is used to read the credentials. AWS's docs say that **by default either version can be used**, so you require v2 yourself: `HttpTokens=required` in the launch template (task c03 does this) or an account-level default.",
      v: checked("Read against the EC2 \"Configure the instance metadata options\" page on 2026-12-23.") }),
    glossary("id14", { level: "Basic", title: "Glossary: identity", tags: ["glossary"],
      terms: [
        { term: "Principal", meaning: "Who makes a request: a user, a role session, a service, another account." },
        { term: "Trust policy", meaning: "The role's resource policy: who may assume it." },
        { term: "Permissions boundary", meaning: "A managed policy that caps what an identity policy can grant." },
        { term: "SCP / RCP", meaning: "Organisation-level ceilings on principals / on resources. Never grant." },
        { term: "Permission set", meaning: "IAM Identity Center's template that becomes a role in each assigned account." },
        { term: "Security principal (Azure)", meaning: "User, group, service principal or managed identity that receives a role assignment." },
        { term: "Role assignment", meaning: "Principal + role definition + scope." },
        { term: "Service principal", meaning: "An app's identity in Entra ID; managed identities are a special kind Azure manages." },
        { term: "Conditional Access", meaning: "Entra ID rules that decide sign-in requirements (MFA, compliant device, location)." },
        { term: "PIM", meaning: "Privileged Identity Management: time-limited, approved elevation instead of standing admin roles." },
      ] }),
  ],
};
