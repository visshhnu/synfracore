// SOC workbook: SIEM and queries. SPL/KQL/ES|QL are reviewed against the
// vendor docs, never executed; Sigma rules are validated and converted with
// sigma-cli from stored records, never run in a SIEM.
import type { PrepSection } from "../types";
import { ATTACK, S, checked, code, glossary, note, qa, queryTask, sigmaTask } from "./sources";

const SIEM = "a SIEM (Splunk, Microsoft Sentinel or Defender XDR, or Elastic Security) with these logs ingested";
const FIELDS = "Field names depend on how your logs are ingested (the add-on, connector or index mapping): check them in your SIEM before you trust a zero result.";

export const siem: PrepSection = {
  slug: "siem",
  title: "SIEM and queries",
  intro: "What a SIEM does, the same question in three query languages (Splunk SPL, Microsoft KQL, Elastic ES|QL), and four detection rules written in Sigma, the vendor-neutral rule format. Queries are reviewed against the official docs, not executed; Sigma rules are validated and converted with sigma-cli, not run in a SIEM. Lessons: [SIEM](/academies/security/siem), [Splunk](/academies/devops/splunk), [ELK](/academies/devops/elk-stack), [Loki](/academies/devops/loki).",
  items: [
    qa("sq01", { level: "Basic", title: "What does a SIEM actually do?", tags: ["siem"],
      answer: "Six jobs, in order: **collect** logs from many sources (agents, syslog, cloud connectors); **parse and normalise** them into named fields so a source address is called the same thing everywhere; **store** them for a retention period (hot and searchable, then cheaper cold storage); **search** them with a query language; **correlate** events across sources with detection rules; and **alert** when a rule matches, with the events attached. Most SOC frustrations trace back to step two: a log that arrives unparsed cannot be searched or correlated." }),
    glossary("sq02", { level: "Basic", title: "Glossary: SIEM words", tags: ["siem", "terms"],
      terms: [
        { term: "Index / table", meaning: "Where a type of data is stored and searched (Splunk index, KQL table such as SigninLogs, Elastic index or data stream)." },
        { term: "Source type / data connector", meaning: "Tells the SIEM how to read a log source, and so which fields to extract." },
        { term: "Normalisation", meaning: "Mapping each vendor's field names onto one schema so one query works across sources." },
        { term: "Correlation rule", meaning: "A rule over several events, often across sources and within a time window (\"10 failures then a success within 15 minutes\")." },
        { term: "Scheduled vs real-time rule", meaning: "Most rules run on a schedule over the last N minutes; a gap between the schedule and the window misses events." },
        { term: "Retention", meaning: "How long data stays searchable. Regulations can set a minimum (see the [compliance section](/prep/soc/compliance))." },
        { term: "Suppression / throttling", meaning: "Stops one noisy condition from raising hundreds of identical alerts." },
        { term: "Watchlist / lookup", meaning: "A table the SIEM joins against (VIP users, critical assets, known-bad addresses)." },
      ] }),
    note("sq03", { level: "Basic", title: "SPL, KQL and ES|QL side by side", tags: ["spl", "kql", "esql"], sources: [S.splStats, S.kqlSummarize, S.esqlStats], volatile: true,
      v: checked("Pipe syntax, stats/summarize/STATS ... BY forms read on the Splunk SPL 10.9 reference, the Microsoft Learn KQL summarize page and the Elastic ES|QL STATS ... BY page on 2026-12-25."),
      body: [
        { table: { columns: ["Step", "Splunk SPL", "Microsoft KQL", "Elastic ES|QL"], rows: [
          ["Choose data", "`index=… sourcetype=…`", "`SigninLogs`", "`FROM logs-*`"],
          ["Filter", "`field=value` or `| where …`", "`| where field == \"value\"`", "`| WHERE field == \"value\"`"],
          ["Count by", "`| stats count by user`", "`| summarize count() by user`", "`| STATS count = COUNT(*) BY user`"],
          ["Sort, top N", "`| sort - count | head 10`", "`| top 10 by count_`", "`| SORT count DESC | LIMIT 10`"],
          ["Over time", "`| timechart span=5m count`", "`| summarize count() by bin(TimeGenerated, 5m)`", "(group by a time bucket)"],
        ] } },
        { md: "All three are **pipelines**: start from data, then each `|` step filters or reshapes the result of the previous one. Learn the pattern \"filter early, then count by the fields that answer the question\" and you can read any of them. Watch the small differences: KQL and ES|QL compare with `==`, while SPL's search step uses `field=value`; check case-sensitivity rules in your SIEM's docs before relying on them." },
      ] }),
    queryTask("sq04", { level: "Basic", title: "Failed sign-ins by user and address, in three languages", tags: ["spl", "kql", "esql", "identity"], sources: [S.splStats, S.signinLogs, S.esqlStats, S.entraErrors],
      task: "Count failed Entra ID sign-ins by user and source address over the last 24 hours, most first. Write it in SPL, KQL and ES|QL.",
      queries: [
        code("spl", "Splunk SPL", `index=azure sourcetype="azure:aad:signin" status.errorCode!=0
| stats count by userPrincipalName, ipAddress
| sort - count`),
        code("kql", "Microsoft KQL (Sentinel)", `SigninLogs
| where TimeGenerated > ago(24h) and ResultType != "0"
| summarize failures = count() by UserPrincipalName, IPAddress
| sort by failures desc`),
        code("esql", "Elastic ES|QL", `FROM logs-azure.signinlogs-*
| WHERE azure.signinlogs.properties.status.error_code != 0
| STATS failures = COUNT(*) BY user.name, source.ip
| SORT failures DESC`),
      ],
      expected: `On the practice night: 203.0.113.80 with one failure for each of 12 users (error 50126, a wrong password), the shape of a password spray. ${FIELDS} In SigninLogs, ResultType is a string and "0" means success.`,
      docs: `the Splunk SPL 10.9 stats page, the Microsoft Learn SigninLogs table reference and the Elastic ES|QL STATS page`, engine: SIEM }),
    queryTask("sq05", { level: "Intermediate", title: "Failures over time: spotting the burst", tags: ["spl", "kql", "timechart"], sources: [S.splTimechart, S.kqlBin, S.signinLogs],
      task: "Chart failed sign-ins in 5-minute buckets so a burst stands out from the background.",
      queries: [
        code("spl", "Splunk SPL", `index=azure sourcetype="azure:aad:signin" status.errorCode!=0
| timechart span=5m count by ipAddress`),
        code("kql", "Microsoft KQL", `SigninLogs
| where TimeGenerated > ago(24h) and ResultType != "0"
| summarize failures = count() by bin(TimeGenerated, 5m), IPAddress
| render timechart`),
      ],
      expected: `A flat line near zero with one spike from 203.0.113.80 around 09:00 UTC (14:30 IST). bin() rounds each time down to a multiple of the bucket size. ${FIELDS}`,
      docs: "the Splunk SPL 10.9 timechart page and the Microsoft Learn KQL bin() page", engine: SIEM }),
    queryTask("sq06", { level: "Intermediate", title: "Pull a field out of raw text with rex", tags: ["spl", "regex", "linux"], sources: [S.splRex, S.splStats],
      task: "The Linux auth logs arrived in Splunk as raw text with no fields. Extract the user and source address from SSH lines and count failures by source.",
      queries: [
        code("spl", "Splunk SPL", `index=linux sourcetype=linux_secure "Failed password"
| rex field=_raw "Failed password for (invalid user )?(?<user>\\S+) from (?<src_ip>\\S+)"
| stats count by src_ip
| sort - count`),
      ],
      expected: "On the practice files: 500 from 203.0.113.45 and 36 from 203.0.113.80, the same answer as [l03](/prep/soc/logs). rex fields exist only in that search: if you need them every time, ask for a proper field extraction at ingest.",
      docs: "the Splunk SPL 10.9 rex and stats pages", engine: SIEM }),
    queryTask("sq07", { level: "Advanced", title: "Password spray: one address, many users, few tries each", tags: ["kql", "identity", "spray"], sources: [S.signinLogs, S.entraErrors, S.kqlSummarize],
      task: "A brute-force rule counts failures **per user** and misses a spray, which tries one password against many users. Write a KQL rule that counts **distinct users** per source address with wrong-password errors.",
      queries: [
        code("kql", "Microsoft KQL (Sentinel analytics rule query)", `SigninLogs
| where TimeGenerated > ago(1h) and ResultType == "50126"
| summarize users = dcount(UserPrincipalName), attempts = count(),
            first = min(TimeGenerated), last = max(TimeGenerated) by IPAddress
| where users >= 10`),
      ],
      expected: "203.0.113.80: 12 users, 12 attempts. AADSTS50126 is \"Error validating credentials due to invalid username or password\". Respond by blocking the address, checking for any **success** from it (none here), and confirming the targeted accounts have MFA. ATT&CK T1110.003 Password Spraying.",
      docs: "the Microsoft Learn SigninLogs table reference, the Entra error-codes page and the KQL summarize page", engine: SIEM }),
    qa("sq08", { level: "Intermediate", title: "What makes a good detection rule?", tags: ["detection-engineering"],
      answer: "Seven things: (1) it detects a **behaviour** you can name, ideally an ATT&CK technique; (2) it is **precise**: an analyst can act on most of its alerts; (3) it is **tested** against a sample of real logs, both the bad case and a week of normal data; (4) it says **what to do** when it fires (a short triage note or playbook link); (5) it has an **owner** and a review date; (6) its **exceptions** are narrow and documented, with an expiry; (7) it is **version-controlled**, so you can see who changed it and why. A rule that fires 2,000 times a day trains people to ignore it, which is worse than no rule." }),
    sigmaTask("sq09", { level: "Intermediate", title: "Sigma: Office application starts a command shell", tags: ["sigma", "windows", "process"], sources: [S.sigma, S.deviceProcess],
      task: "Write a Sigma rule for the pattern in [l09](/prep/soc/logs): Word, Excel, PowerPoint or Outlook starting `cmd.exe` or `powershell.exe`. Check it, then convert it to Splunk SPL and Microsoft KQL.",
      why: "One rule, many SIEMs: Sigma is how detection teams share rules without rewriting them per vendor. The KQL output targets the DeviceProcessEvents table of Defender XDR advanced hunting." }),
    sigmaTask("sq10", { level: "Intermediate", title: "Sigma: member added to the local Administrators group", tags: ["sigma", "windows", "4732"], sources: [S.sigma, S.e4732],
      task: "Write a Sigma rule for event 4732 where the group is the built-in Administrators group (SID S-1-5-32-544, the same in every language of Windows). Check it and convert it to SPL.",
      why: "Matching the group by SID, not by name, keeps the rule working on a French or German server where the group is called something else." }),
    sigmaTask("sq11", { level: "Basic", title: "Sigma: Windows Security event log cleared", tags: ["sigma", "windows", "1102"], sources: [S.sigma, S.e1102, S.attack],
      task: "Write a Sigma rule for event 1102 (the audit log was cleared), tagged with the current ATT&CK technique. Check it and convert it to SPL.",
      why: `Log clearing is ATT&CK T1685.005, Clear Windows Event Logs, under Defense Impairment (TA0112) ${ATTACK}. Older rules carry T1070.001, which ATT&CK has revoked and replaced.` }),
    sigmaTask("sq12", { level: "Intermediate", title: "Sigma: CloudTrail logging stopped or trail deleted", tags: ["sigma", "aws", "cloudtrail"], sources: [S.sigma, S.ctStop, S.attack],
      task: "Write a Sigma rule for the CloudTrail events StopLogging and DeleteTrail. Check it and convert it to SPL.",
      why: `StopLogging "suspends the recording of AWS API calls and log file delivery for the specified trail" (AWS docs): after it, you are blind in that account. ATT&CK T1685.002, Disable or Modify Cloud Log, under Defense Impairment ${ATTACK}.` }),
    qa("sq13", { level: "Basic", title: "Sigma in one minute", tags: ["sigma"], sources: [S.sigma], volatile: true,
      answer: "Sigma is an open, YAML-based format for detection rules. A rule needs a **title**, a **logsource** (the kind of log: `product: windows, service: security`, or `category: process_creation`) and a **detection** block of named selections plus a **condition** that combines them. Optional metadata includes `id`, `status` (stable, test, experimental, deprecated, unsupported), `level` (informational, low, medium, high, critical), `tags` (ATT&CK IDs) and `falsepositives`. A converter such as sigma-cli turns the rule into a query for a specific SIEM through a **backend** (the target language) and a **pipeline** (the field-name mapping for that environment). The same rule needs a different pipeline in a different SOC.",
      v: checked("Required fields and the status and level values read on the Sigma rules documentation page on 2026-12-25.") }),
    note("sq14", { level: "Intermediate", title: "Tuning a noisy rule without blinding it", tags: ["tuning"],
      body: [
        { md: "A rule fires 300 times a day and almost all are the same backup server. The wrong fix is to disable it or exclude the whole server. The right fix, in order:" },
        { table: { columns: ["Step", "Example"], rows: [
          ["1. Find what the noise has in common", "Same source host, same account (svc-backup), same destination, same hour"],
          ["2. Exclude the narrowest combination", "Exclude svc-backup **to** backup.example.com, not \"anything from the backup server\""],
          ["3. Record why, and an expiry", "\"Approved nightly backup, CHG-1039; review 2027-03-31\""],
          ["4. Test both ways", "The old alerts disappear; the bad case (a different account or destination) still fires"],
          ["5. Watch the count", "Alerts per day before and after, in the rule's change note"],
        ] } },
        { md: "An exclusion is a place an attacker can hide: a broad one (\"ignore svc-*\") is how the svc-backup2 account in this night's incident would have slipped through." },
      ] }),
    qa("sq15", { level: "Advanced", title: "Correlation: how would you detect 'failures, then a success'?", tags: ["correlation"],
      answer: "Join two conditions on the same key within a time window: **many failures** (say 20 or more) from one source address, **followed by a success** from the same address within 30 minutes. In a SIEM that is a correlation rule or a query that groups by source and checks the order of outcomes ([l04](/prep/soc/logs) does it in Python). Choices to justify in the interview: the key (source address, user, or both), the threshold (from your baseline, not a guess), the window, and what you do with a match (high priority: someone may now be logged in). The same shape detects \"account created, then added to Administrators within minutes\" ([l10](/prep/soc/logs))." }),
    qa("sq16", { level: "Intermediate", title: "How do you notice that a log source has gone silent?", tags: ["monitoring", "coverage"],
      answer: "With a rule about **absence**: for each important source (domain controllers, firewalls, EDR, CloudTrail), alert when no events arrive for longer than normal, say 30 minutes for a domain controller. Keep a list of expected sources and their normal volume, and compare daily. Silence has three causes: a broken forwarder or expired credential (common), a change that moved or renamed the data (check the change log), or someone turning logging off (StopLogging, a cleared log, a stopped agent). The third is why a silent source is a security event until proved otherwise. [t05](/prep/soc/troubleshooting) works through 20 EDR agents going offline." }),
  ],
};
