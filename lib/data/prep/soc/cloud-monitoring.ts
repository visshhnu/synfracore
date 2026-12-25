// SOC workbook: cloud monitoring (AWS CloudTrail, Microsoft Entra ID and
// Azure, Kubernetes audit). Read-only investigation on the practice files.
import type { PrepSection } from "../types";
import { ATTACK, S, buildTask, checked, code, note, qa } from "./sources";

export const cloudMonitoring: PrepSection = {
  slug: "cloud-monitoring",
  title: "Cloud monitoring",
  intro: "In the cloud the network edge matters less and **identity and API calls** matter more: almost every attack shows up as an API call by some identity. Lessons: [cloud security](/academies/security/cloud-security); for building cloud infrastructure, the [cloud workbook](/prep/cloud).",
  items: [
    qa("cm01", { level: "Basic", title: "What does a SOC watch in the cloud that it doesn't on premises?", tags: ["cloud"],
      answer: "The **control plane**: every API call that creates, changes or deletes something (users, keys, policies, storage settings, logging). In AWS that is CloudTrail; in Azure, the activity log plus Entra ID sign-in and audit logs; in Kubernetes, the API server's audit log. Under the shared-responsibility model the provider secures the platform, and the customer secures its own identities, configuration and data, so the cloud SOC mostly watches **who did what with which identity**, and **what became public**." }),
    note("cm02", { level: "Intermediate", title: "Reading a CloudTrail record", tags: ["aws", "cloudtrail"], sources: [S.ctRecord, S.ctHistory], volatile: true,
      v: checked("Field descriptions read on the AWS CloudTrail record-contents page, and the 90-day event history limit on the event-history page, on 2026-12-25."),
      body: [
        { table: { columns: ["Field", "AWS's description", "Ask"], rows: [
          ["userIdentity", "Information about the IAM identity that made a request", "Which user, role or root? Which access key?"],
          ["eventSource", "The service that the request was made to", "iam, s3, cloudtrail, sts …"],
          ["eventName", "The requested action", "CreateUser, PutBucketPolicy, StopLogging …"],
          ["sourceIPAddress", "The IP address that the request was made from", "Known office or CI address? New?"],
          ["errorCode", "The AWS service error if the request returns an error", "AccessDenied = tried and failed: still interesting"],
        ] } },
        { md: "The console's **event history** covers only the past **90 days** of management events, per Region. For investigations you need a **trail** delivering to storage (ideally in a separate logging account) and into the SIEM. A burst of AccessDenied errors from one identity often means someone is testing what a stolen key can do." },
      ] }),
    buildTask("cm03", { level: "Intermediate", title: "Where each access key was used from", tags: ["aws", "access-keys"],
      task: "Group CloudTrail calls by access key and source address, with the list of actions (mark denied ones). What is wrong with key AKIAIOSFODNN7EXAMPLE?",
      why: "The CI pipeline's key is normally used from one address for a handful of uploads. From a second address it did discovery, tried to create a user, created a key for someone else, granted admin, made a bucket public and stopped logging: a leaked key (ATT&CK T1078.004, cloud accounts). AKIAIOSFODNN7EXAMPLE is AWS's own documentation example key, used here as a placeholder." }),
    qa("cm04", { level: "Intermediate", title: "A cloud access key has leaked. What do you do?", tags: ["aws", "response"],
      answer: "(1) **Deactivate** the key (not delete: keep it for the investigation) and create a replacement through the normal process. (2) Pull **every call** made with that key from CloudTrail, from first unusual use until now ([cm03](/prep/soc/cloud-monitoring)). (3) **Undo** what it did, after recording it: remove access keys and users it created, detach policies it attached, restore bucket settings, restart logging. (4) Check for **persistence** the attacker may have added elsewhere (new roles, trust policies, keys for other users). (5) Find **how it leaked** (a public repository, a build log, a laptop) and fix that. Then make keys short-lived where possible." }),
    qa("cm05", { level: "Basic", title: "Why does a root console login deserve an alert?", tags: ["aws", "root"],
      answer: "The root user of an AWS account can do everything, including close the account, and cannot be restricted by IAM policies. Good practice is to use it almost never, protect it with MFA, and do daily work with named roles. So any root login is rare enough to review, and a root login **without MFA** from an unknown address (as at 17:11 UTC in the practice file) is an incident until explained. Respond by securing the root credentials and checking everything done in that session." }),
    buildTask("cm06", { level: "Intermediate", title: "A bucket made public", tags: ["aws", "s3"],
      task: "Find buckets whose public-access block was removed or whose policy allows everyone (`Principal: \"*\"`) to read objects, and any GetObject calls after the change.",
      why: "Making storage public is one API call and the most common cloud data leak. The order matters: block removed, policy added, then four downloads from the attacker's address. The response is to restore the block, then read the access logs to list exactly which objects were taken (ATT&CK T1530, data from cloud storage)." }),
    qa("cm07", { level: "Intermediate", title: "CloudTrail logging was stopped. How do you respond, and how do you prevent it?", tags: ["aws", "logging"], sources: [S.ctStop, S.attack], volatile: true,
      answer: `Respond: **restart logging** at once, treat the identity that called StopLogging as compromised, and investigate the gap: other sources (the SIEM's copy, service access logs, VPC flow logs) may still show that time. ATT&CK files this as T1685.002, Disable or Modify Cloud Log, under Defense Impairment ${ATTACK}. Prevent: an organisation-wide trail managed from a separate account, a policy that denies StopLogging and DeleteTrail to everyone except a break-glass role, delivery to storage in a separate logging account, and an alert on these event names ([sq12](/prep/soc/siem)).`,
      v: checked("StopLogging's behaviour read on the AWS CloudTrail API reference and the technique in the MITRE ATT&CK v20.2 data on 2026-12-25.") }),
    note("cm08", { level: "Intermediate", title: "Microsoft cloud: the names and the logs", tags: ["azure", "entra"], sources: [S.entraName, S.signinLogs, S.sentinel, S.defenderCloud, S.defenderXdr], volatile: true,
      v: checked("Product names read on the Microsoft Learn pages for the Entra ID rename, Sentinel, Defender for Cloud, Defender XDR and the SigninLogs table on 2026-12-25."),
      body: [
        { table: { columns: ["Current name", "What a SOC uses it for"], rows: [
          ["Microsoft Entra ID (formerly Azure Active Directory)", "Sign-in logs (SigninLogs) and audit logs: who signed in, how, from where; who changed users, groups, roles and apps"],
          ["Microsoft Sentinel", "The SIEM; generally available in the Microsoft Defender portal"],
          ["Microsoft Defender XDR", "Endpoint, email, identity and cloud-app detections, advanced hunting in KQL"],
          ["Microsoft Defender for Cloud", "Posture and threat protection for Azure, other clouds and servers (formerly the Azure Defender plans)"],
        ] } },
        { md: "Interviewers notice old names. Say \"Entra ID\", not \"Azure AD\", unless you are explaining the rename. In SigninLogs, ResultType \"0\" is success and anything else is a failure; error 50126 is a wrong username or password." },
      ] }),
    buildTask("cm09", { level: "Advanced", title: "Kubernetes audit log: what to look at first", tags: ["kubernetes", "audit"],
      task: "From the Kubernetes audit log, list anonymous requests, `exec` into pods, reads of secrets across all namespaces and new cluster role bindings, with the user, verb, path and response code.",
      why: "A web application's service account that execs into a pod, lists every secret in the cluster and creates a cluster-wide role binding has been taken over (ATT&CK T1609 container administration command, T1552.007 container API, then privilege escalation). The anonymous 403s are someone checking what is open: denied, but worth noting." }),
    note("cm10", { level: "Intermediate", title: "Kubernetes auditing: levels, stages and what to alert on", tags: ["kubernetes"], sources: [S.k8sAudit, S.attack], volatile: true,
      v: checked("Audit levels and stages read on the Kubernetes auditing page on 2026-12-25."),
      body: [
        { md: "The API server writes audit events according to a **policy**. Levels: **None** (don't log), **Metadata** (who, what, when; no bodies), **Request** (plus the request body), **RequestResponse** (plus the response). Stages: **RequestReceived**, **ResponseStarted**, **ResponseComplete**, **Panic**. Log secrets at Metadata only, or the audit log itself becomes a store of secrets." },
        { table: { columns: ["Alert on", "Why"], rows: [
          ["`create` on `pods/exec` or `pods/attach`", "Someone running commands inside a container"],
          ["`list`/`get` on `secrets` cluster-wide, by a workload's service account", "Credential theft; applications rarely need this"],
          ["`create` on `clusterrolebindings` or `rolebindings` to admin roles", "Privilege escalation"],
          ["Pods created with privileged mode or host mounts", "A path from the container to the node (T1611 escape to host)"],
          ["Many 403s from one user or `system:anonymous`", "Discovery of what is open"],
        ] } },
      ] }),
    qa("cm11", { level: "Intermediate", title: "Name the cloud detections you'd want on day one", tags: ["detection", "cloud"],
      answer: "Ten that cover most cloud incidents: (1) root or global-admin sign-in; (2) sign-in without MFA to an admin role; (3) a new access key or user created outside the normal pipeline; (4) admin policy attached to a user or role; (5) storage made public or its public-access block removed; (6) logging stopped, deleted or changed; (7) API calls from an access key at a new address or country; (8) a burst of AccessDenied errors from one identity; (9) security tooling disabled (guard services, flow logs); (10) in Kubernetes, exec into pods and cluster-wide secret reads. Every one maps to an event name you can show in [l15](/prep/soc/logs)." }),
    note("cm12", { level: "Advanced", title: "Worked example: the CI key incident", tags: ["walkthrough", "aws"],
      body: [
        { code: code("text", "Timeline (UTC, from l15, cm03 and cm06)", `17:11  root ConsoleLogin, MFA=No, from 203.0.113.99
17:20  ci-deploy key from 203.0.113.99: GetCallerIdentity, ListUsers, ListBuckets (to 17:22, discovery)
17:23  CreateUser support-temp      -> AccessDenied
17:24  CreateAccessKey for ravi.n   (a second key, for another person)
17:25  AttachUserPolicy to ravi.n   (admin rights)
17:27  DeletePublicAccessBlock on sc07-invoices
17:28  PutBucketPolicy: anyone may read sc07-invoices/*
17:30  4 x GetObject from 203.0.113.99 (to 17:33)
17:36  StopLogging on org-trail`) },
        { md: "Verdict: the CI pipeline's key leaked, and the root password may have too. Contain: deactivate the ci-deploy key and the new key on ravi.n, detach the admin policy, restore the bucket's public-access block, restart logging, secure root with a new password and MFA. Scope: list the four objects read and whether they hold personal data (then the [compliance](/prep/soc/compliance) clocks apply). Root cause: find where the key was exposed; move CI to short-lived credentials." },
      ] }),
  ],
};
