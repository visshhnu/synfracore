# Module 14 — Cloud Security Testing Concepts

> More and more of what a company owns doesn't sit in its own server room. It runs in someone else's data centre, rented by the hour. Cloud security testing asks the same questions as before: who can get in, and what can they reach? But the rules about *what you may test* come from two places: the client, and the cloud provider.

## Goal

By the end of this module you can:

- explain the shared responsibility model, using each major provider's own wording;
- say what AWS, Microsoft Azure and Google Cloud allow customers to test, and what they forbid;
- name the common identity and access (IAM) mistakes in the cloud, as concepts, with the fix for each;
- name the audit logs each provider keeps and how long they keep them by default;
- review the IAM set-up and audit trail of a cloud account **you own**, and fix what you find.

**Before you start:** Module 3 (the CIA triad and least privilege), Module 4 (scope and permission), Module 8 (risk and prioritising) and Module 11 (privilege escalation). The [Cloud Security — Fundamentals](/academies/security/cloud-security/fundamentals) page covers the basics of cloud security in more depth.

## The shared responsibility model

:::simple
A cloud provider secures the buildings, hardware and core software it runs. The customer secures what they put on top: their data, their accounts, their settings. Where the line falls depends on the kind of service.
:::

**Analogy.** Renting a flat. The landlord looks after the building's structure, the front-door lock on the street and the wiring in the walls. You decide who gets a copy of your key, whether you leave the window open and what you keep in the flat. If you leave the window open, the landlord's strong front door doesn't help. Renting a *furnished* flat (a more managed service) moves more jobs to the landlord, but never the key to your own door.

Each provider explains the split in its own words:

- **AWS** calls it Security "of" the Cloud versus Security "in" the Cloud. AWS says: "AWS is responsible for protecting the infrastructure that runs all of the services offered in the AWS Cloud." For the customer, "Customer responsibility will be determined by the AWS Cloud services that a customer selects." With a virtual server (Amazon EC2), the customer does "all of the necessary security configuration and management tasks". With more managed services, such as S3 and DynamoDB, "AWS operates the infrastructure layer, the operating system, and platforms".
- **Microsoft Azure** says: "For all cloud deployment types, you own your data and identities." It also says, "Regardless of the type of deployment, you always retain the following responsibilities": data, endpoints, accounts and access management. Physical hosts, networks and data centres are always Microsoft's. The operating system is the customer's with IaaS (rented virtual machines) and Microsoft's with PaaS and SaaS.
- **Google Cloud** describes shared responsibility as "the tasks that you have when it comes to security in the cloud and how these tasks are different for cloud providers". It adds an idea of its own: "Instead of shared responsibility, we believe in *shared fate*". In Google's words, that means "us taking responsibility for making Google Cloud more secure", for example by providing secure defaults and guidance.

```flow
{
  "title": "Who secures what — the line moves with the service type",
  "layout": "flow",
  "steps": [
    { "label": "On your own servers", "sublabel": "You do everything", "detail": "Building, hardware, operating system, apps, data, accounts", "color": "blue" },
    { "label": "IaaS (virtual machines)", "sublabel": "Provider: hardware and data centre", "detail": "You: operating system, patches, network rules, apps, data, accounts", "color": "amber" },
    { "label": "PaaS / managed services", "sublabel": "Provider also runs the OS and platform", "detail": "You: your code, settings, data, accounts and access", "color": "amber" },
    { "label": "SaaS", "sublabel": "Provider runs the application", "detail": "You: data, accounts, access management, devices — always yours", "color": "green" }
  ]
}
```

**Why this matters to a tester.** The provider's infrastructure is out of scope (see the next section), so a cloud assessment looks at the customer's side of the line: a storage bucket left public, an access key pasted into code, or an account with far more rights than it needs. Those are configuration choices the client controls and can fix.

## What the providers allow you to test

Module 4 taught that you need written permission from the system's owner. In the cloud there is a second owner: the provider runs the hardware your client rents. Each provider publishes rules. Read the current page before every engagement, because these pages change.

| Provider | Do you need to ask first? | What the provider forbids (summary — read the page) |
|---|---|---|
| **AWS** | "AWS customers are welcome to carry out security assessments or penetration tests of their AWS infrastructure without prior approval for the services listed" under *Permitted Services*, such as EC2, RDS, Lambda and CloudFront | Testing AWS's own infrastructure or services ("Customers are not permitted to conduct any security assessments of AWS infrastructure or the AWS services themselves"); denial-of-service of any kind, including simulated DoS; port, protocol and request flooding; DNS zone walking, hijacking or pharming through Route 53; bucket and subdomain takeover. Red, blue or purple team exercises, simulated phishing and malware tests need a *Simulated Events* form, submitted "at least two (2) weeks in advance" |
| **Microsoft Azure** | "You don't need Microsoft's pre-approval to do it, but you do need to follow the published rules" — the *Microsoft Cloud Unified Penetration Testing Rules of Engagement* | "Denial of Service (DoS) testing of any kind"; "DDoS attacks are strictly prohibited under all circumstances"; using credentials or secrets that aren't yours; touching storage accounts outside your subscription; network-intensive fuzzing that generates excessive traffic |
| **Google Cloud** | "If you plan to evaluate the security of your Cloud Platform infrastructure with penetration testing, you are not required to contact us" | You must "abide by the Cloud Platform Acceptable Use Policy and Terms of Service, and ensure that your tests only affect your projects (and not other customers' applications)" |

Three points the table shows:

1. **"No pre-approval" never means "no permission".** The provider not needing a form doesn't replace the client's written authorisation (Module 4). You need both: the client's scope and the provider's rules.
2. **Denial of service is off the table.** All three forbid or restrict it. Load testing is handled separately, under its own policy, if at all.
3. **You may test only your client's resources.** Shared infrastructure means a careless test could hit another customer. Microsoft's rules encourage "port scanning, or vulnerability assessments on your own Azure Virtual Machines" — the word *own* matters.

## Identity is the new perimeter: IAM mistakes as concepts

In the cloud, almost everything is done through an API, and every API call is made by an *identity*: a user, a role or a service account. **IAM** (identity and access management) decides which identity may do what, on which resource. Get IAM wrong and nothing else helps.

| Misconfiguration (concept) | Why it's dangerous | Fix |
|---|---|---|
| **Daily use of the root / owner account** | The account that created the cloud subscription can do everything, including closing it | Turn on MFA for it, lock it away, and use it only for the few jobs that need it; use named admin accounts instead |
| **Over-broad permissions** — policies that allow every action on every resource ("`*`") | One stolen key or one compromised app controls the whole account | Least privilege: grant specific actions on specific resources; review unused permissions |
| **Long-lived access keys** in code, scripts or laptops | Keys get committed to public repositories, copied into tickets or left in old backups | Prefer short-lived credentials (roles assumed by the service, or single sign-on); rotate and delete unused keys; scan repositories for secrets |
| **Public storage** — a bucket or blob container readable by anyone | Data exposure without any "hacking" at all | Block public access at the account level; make sharing an exception that needs approval |
| **No MFA for human users** | A phished password is all an attacker needs | Require MFA, preferably phishing-resistant (Module 10) |
| **Logging turned off, or logs kept too briefly** | Nobody can say what happened, or when | Keep audit logs in a separate, locked-down place for as long as your policy requires |
| **Too many people with admin roles** | Each admin is a target; mistakes multiply | Few admins, separate admin identities, review membership regularly |

Every one of these is a **configuration** problem on the customer's side of the shared responsibility line. That is why a cloud review reads settings and policies much more than it sends traffic.

### Annotated example: reading an IAM policy

This is an AWS IAM policy document (the JSON format AWS uses). It is a *bad* example, the kind a reviewer flags:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "s3:*", "Resource": "*" }
  ]
}
```

- `"Effect": "Allow"` — this statement grants permissions.
- `"Action": "s3:*"` — *every* S3 storage action: read, write, delete, and change who else may access a bucket.
- `"Resource": "*"` — on *every* bucket in the account, including ones created later.
- **The finding:** an application that only needs to read one bucket has been given full control of all storage. If the application is compromised, so is every bucket.
- **The fix:** allow only the actions the application uses (for example, reading objects) on the one bucket it needs, named by its ARN (Amazon Resource Name).

The same idea applies on Azure (role assignments with a *scope*) and Google Cloud (IAM roles granted on a project or resource): **which actions, on which resources, for which identity**.

## Logging: how defenders see the cloud

Every major provider records control-plane activity: who created, changed or deleted what, through the console, the command line or the API.

| Provider | Log | What it records (provider's words) | Default |
|---|---|---|---|
| AWS | **CloudTrail** | "Actions taken by a user, role, or an AWS service are recorded as events in CloudTrail." | Event history is "a viewable, searchable, downloadable, and immutable record of the past 90 days of management events in an AWS Region"; "You automatically have access to the Event history when you create your account" |
| Azure | **Activity log** | "Azure Monitor records management operations for your Azure resources through the activity log feature." | "Azure retains activity log events for 90 days and then deletes them" — keep them longer with a diagnostic setting that sends them elsewhere |
| Google Cloud | **Cloud Audit Logs** | "Google Cloud services write audit logs that record administrative activities and resource access." | "Admin Activity audit logs are always written; you can't configure, exclude, or disable them" |

**90 days is not long.** An incident can be found long after it starts, and by then the default history may not reach back far enough. Organisations usually send these logs to a separate storage account or to a SIEM (Module 15), where an attacker with access to the main account can't delete them.

## Lab: review your own cloud account

**Where:** a cloud account **you own**. A personal free or trial account works well. Before you start, set a spending alert, and read the provider's current free-tier terms on its own site, because they change. Never use an employer's or a client's account for practice without written permission. Alternatively, use an authorised training platform's cloud labs (see the end of the lab).

These steps use AWS's command-line tool (`aws`), on your own account, signed in as an admin user you created (not the root user). The ideas carry over to Azure and Google Cloud consoles.

1. **Who am I?** Confirm which identity your command line is using:

```bash
aws sts get-caller-identity
```

The output shows your account number and the ARN of the identity. If it ends in `:root`, stop: create an admin user or use single sign-on, and stop using the root account's keys.

2. **Root account MFA.** In the IAM console, check that the root user has MFA. Write down the result.
3. **Account summary.** Get an overview of users, MFA devices and access keys:

```bash
aws iam get-account-summary
```

Note `AccountMFAEnabled` (1 means the root user has MFA) and `AccountAccessKeysPresent` (root access keys should be 0).

4. **Plant a mistake on purpose.** Create a test user, `m14-test`, and attach the over-broad `s3:*` on `*` policy from the example above, as an inline policy, from the console.
5. **Detect it in the audit trail.** Look up the event that created the user:

```bash
aws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=CreateUser --max-results 5
```

Find your `m14-test` event: who made the call, when, and from which IP address. Then look up `PutUserPolicy`, the event for attaching an inline policy, the same way.

6. **Write a finding** using Module 13's template: *what* (a user with full control of all storage), *why it matters*, *evidence* (the policy and the CloudTrail event), *fix*.
7. **Fix it.** Delete the inline policy and then the `m14-test` user. Look up `DeleteUser` in CloudTrail to prove the clean-up happened.
8. **Check storage exposure.** In the S3 console, confirm *Block Public Access* is on at the account level.
9. **Optional, authorised platforms:** TryHackMe and Hack The Box offer cloud-security rooms and labs on accounts *they* provide. Use only those resources, under the platform's own rules.

## Detect and fix

| What a defender sees | What it might mean | How to fix or reduce it |
|---|---|---|
| Console sign-in or API calls by the **root / owner account** | Root in daily use, or root credentials stolen | Alert on every root use; MFA on root; no root access keys |
| A new user, access key or role created outside a change window | Persistence: someone giving themselves a way back in | Alert on identity changes; confirm each against a ticket |
| A policy granting `*` actions or `*` resources | Over-broad access waiting to be misused | Least privilege; regular access reviews |
| Logging stopped or a log destination deleted (for example, a CloudTrail trail stopped) | Someone hiding their tracks | Alert immediately; restrict who may change logging; keep logs in a separate account |
| A storage bucket or container made public | Data exposure | Account-level public-access blocks; approval for exceptions |
| API calls from an unusual country or network | A leaked access key in use | Rotate the key at once; prefer short-lived credentials |
| Many "access denied" errors from one identity | Someone testing what a stolen key can do | Investigate the identity; disable it if it isn't expected |

## Checklist

- ☐ I can explain the shared responsibility model and quote how AWS, Azure and Google Cloud describe it.
- ☐ I can say what stays the customer's job in every service type: data, accounts, access and endpoints.
- ☐ I know where each provider publishes its testing rules, and that denial of service is forbidden by all three.
- ☐ I know that the provider's rules don't replace the client's written permission.
- ☐ I can read an IAM policy and spot over-broad actions and resources.
- ☐ I can name the main audit log on each provider and its default retention.
- ☐ I created, found in CloudTrail, reported and removed an over-broad test user in my own account.

## Sources

- AWS — Shared Responsibility Model: https://aws.amazon.com/compliance/shared-responsibility-model/
- AWS — Penetration Testing policy: https://aws.amazon.com/security/penetration-testing/
- AWS — What is AWS CloudTrail? (CloudTrail User Guide): https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html
- Microsoft Learn — Shared responsibility in the cloud: https://learn.microsoft.com/en-us/azure/security/fundamentals/shared-responsibility
- Microsoft Learn — Penetration testing (Azure): https://learn.microsoft.com/en-us/azure/security/fundamentals/pen-testing
- Microsoft — Microsoft Security Testing Rules of Engagement: https://www.microsoft.com/en-us/msrc/pentest-rules-of-engagement
- Microsoft Learn — Azure Monitor activity log: https://learn.microsoft.com/en-us/azure/azure-monitor/fundamentals/activity-log
- Google Cloud — Shared responsibilities and shared fate: https://docs.cloud.google.com/architecture/framework/security/shared-responsibility-shared-fate
- Google Cloud — Cloud Security FAQ (penetration testing), checked on 14 December 2026 (older guidance — the page still names Stackdriver, so re-check it before relying on it): https://support.google.com/cloud/answer/6262505
- Google Cloud — Cloud Audit Logs overview: https://docs.cloud.google.com/logging/docs/audit
- Checked on 14 December 2026. Provider rules and lists of permitted services change; re-read each page before any engagement.

## Where to go next

- Deeper reading: [Cloud Security — Fundamentals](/academies/security/cloud-security/fundamentals) and [Cloud Security — Advanced](/academies/security/cloud-security/advanced).
- Next module: **Module 15 — The Blue-Team View**.

Only test systems you own or have written permission to test.
