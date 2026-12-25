// SOC Analyst & Blue Team prep workbook: the 40-question mock test (PREP13,
// 2026-12-25). Original questions written with Claude for this workbook from
// its own sections; not real exam questions, not from any vendor/course
// material or exam dump. Blue team only. Domains: Foundations 4, Logs 7,
// SIEM and queries 5, Triage 4, Incident response 5, Endpoint and network 4,
// Phishing and email 4, Cloud monitoring 4, Threat intel 2, Compliance 1.
// Questions on the practice night match the workbook's run records
// (lib/data/prep/soc/runs); changing facts were read in the official sources
// below on 2026-12-25. RAW keeps the correct option first for review;
// balanceAnswerPositions spreads the positions.
// Premium option B (owner, 2026-12-18): label only, no gating.
import type { PracticeQuestion, PracticeSet } from "../types";
import { balanceAnswerPositions } from "../balanceAnswerPositions";

const q = (n: number, domain: string, question: string, options: string[], explanation: string): PracticeQuestion => ({
  id: `prep-soc-mock-${String(n).padStart(2, "0")}`, domain, question, options, correct: 0, explanation,
});

const RAW: PracticeQuestion[] = [
  q(1, "Foundations", "Which statement about events, alerts and incidents is right?", ["Many events are recorded; rules turn some into alerts; triage confirms a few as incidents", "Every alert is an incident", "Incidents are raised automatically before any alert", "Events and incidents are the same thing"], "Use \"incident\" only once triage confirms a real security problem."),
  q(2, "Foundations", "A rule fires correctly on a nightly backup that an approved change ticket covers. What is that called?", ["A benign true positive", "A false negative", "A true negative", "A missed detection"], "The behaviour the rule describes really happened, but it is approved; close it with the reason and consider a narrow exception."),
  q(3, "Foundations", "Which are the six Functions of NIST CSF 2.0?", ["Govern, Identify, Protect, Detect, Respond, Recover", "Plan, Do, Check, Act, Report, Close", "Identify, Protect, Detect, Respond, Recover, Audit", "Prepare, Detect, Contain, Eradicate, Recover, Review"], "Govern was added in CSF 2.0; a SOC lives mainly in Detect and Respond."),
  q(4, "Foundations", "Why convert every timestamp to UTC before building a timeline?", ["Sources log in different zones, some without saying which, so their printed times can't be compared directly", "UTC timestamps are shorter", "SIEMs refuse local times", "UTC hides the user's location"], "In the practice files auth.log is IST with no zone while the Windows and cloud logs are UTC."),
  q(5, "Logs", "A 4625 event has SubStatus 0xC000006A. What does it mean?", ["Bad password for an account that exists", "The user name does not exist", "The account is disabled", "The logon succeeded"], "Microsoft describes 0xC000006A as a logon with a misspelled or bad password; 0xC0000064 is a bad user name."),
  q(6, "Logs", "Which 4624 logon type is a Remote Desktop session?", ["10 (RemoteInteractive)", "3 (Network)", "2 (Interactive)", "5 (Service)"], "Type 3 is network access such as a file share; type 2 is at the keyboard."),
  q(7, "Logs", "Event 4688 shows process creation but the CommandLine field is empty. Most likely cause?", ["The \"Include command line in process creation events\" policy is not enabled", "The process never ran", "The event is a forgery", "Command lines are only in event 1102"], "By default the field is empty; the extra policy setting fills it."),
  q(8, "Logs", "In the practice auth.log, what turns the SSH alert from noise into a likely compromise?", ["500 failures from one address followed by an accepted password from the same address", "Failures from two addresses", "Any failed password on a web server", "A sudo command restarting nginx"], "Failures alone are routine on internet-facing servers; a success after them is the signal."),
  q(9, "Logs", "Which sequence on SC07-DC01 and SC07-FS01 is the night's main incident?", ["4720 account created, 4732 added to Administrators, then 1102 log cleared", "4740 lockout, then 4624 success", "4688 notepad, then 4688 Excel", "Two 4625 events from a scanner"], "New account, admin rights, then a cleared log: persistence, privilege change and defense impairment."),
  q(10, "Logs", "Which proxy field shows data leaving the company?", ["bytes_out", "bytes_in", "status", "method"], "bytes_out is what the client sent; 2.96 GB to files.example.net at night stood out."),
  q(11, "Logs", "Two successful sign-ins for one user, Pune then Frankfurt, 32 minutes apart. What should you check before calling it a compromise?", ["VPN or proxy egress, device and authentication method", "Only the user's job title", "Whether Frankfurt is in the EU", "Nothing: it is always a compromise"], "Here the second sign-in was single-factor, to the VPN application: that made it a real red flag."),
  q(12, "SIEM and queries", "What does KQL's bin(TimeGenerated, 5m) do inside summarize?", ["Rounds each time down to a 5-minute bucket so counts can be grouped by time", "Deletes events older than 5 minutes", "Waits 5 minutes before running", "Converts times to UTC"], "bin() rounds values down to a multiple of the bin size."),
  q(13, "SIEM and queries", "Why does a per-account brute-force rule miss a password spray?", ["A spray tries few passwords against many accounts, so no single account crosses the threshold", "Sprays never fail", "Sprays only happen on Linux", "SIEMs cannot count accounts"], "Count distinct users per source address instead (dcount in KQL)."),
  q(14, "SIEM and queries", "In a Sigma rule, which three parts are required?", ["title, logsource and detection (with its condition)", "id, author and level", "tags, falsepositives and status", "backend, pipeline and query"], "Other fields such as id, status, level and tags are optional metadata."),
  q(15, "SIEM and queries", "What does a Sigma pipeline do during conversion?", ["Maps the rule's generic field names onto the names used in a specific environment", "Runs the rule in the SIEM", "Encrypts the rule", "Chooses the alert severity"], "The backend picks the query language; the pipeline handles field mapping."),
  q(16, "SIEM and queries", "A rule fires 300 times a day on one backup job. Best fix?", ["Exclude the exact account-to-destination pair, documented with an expiry, and test that other cases still fire", "Disable the rule", "Exclude the whole server", "Raise the severity so someone looks faster"], "Broad exclusions are hiding places; narrow, documented ones keep the rule useful."),
  q(17, "Triage", "Which question most often separates an incident from a noisy alert?", ["Did it succeed?", "What colour is the alert?", "Which analyst is on shift?", "How long is the rule's name?"], "A success, an execution or data leaving is the outcome that matters."),
  q(18, "Triage", "By criticality × attack stage, which practice alert ranks highest?", ["A new admin account on the domain controller", "A port scan of the web server", "A user locked out after 40 wrong passwords", "A vulnerability scanner's unknown user names"], "4 × 4 = 16: crown-jewel asset and a privilege change."),
  q(19, "Triage", "What makes a good ticket note?", ["Times in UTC, the evidence checked, the decision and why, and what to do next", "A one-word verdict", "Only the rule name", "A screenshot without text"], "Someone who never saw the alert should be able to repeat your reasoning."),
  q(20, "Triage", "Which triage step should a SOAR playbook automate freely?", ["Lookups such as asset owner, intel reputation and related alerts", "Disabling any executive's account", "Wiping a laptop", "Deleting the logs it read"], "Automate reversible, well-understood steps; keep a human on disruptive actions."),
  q(21, "Incident response", "What is the current revision of NIST SP 800-61?", ["Revision 3 (April 2025), a CSF 2.0 Community Profile", "Revision 2 (2012), still current", "Revision 4 (2026)", "There is only one revision"], "Rev. 2 was withdrawn on 3 April 2025; its four phases are still widely taught."),
  q(22, "Incident response", "Which comes first under the order of volatility?", ["Memory and running processes", "Backups", "Archived logs", "Printed reports"], "Collect the shortest-lived evidence first; isolate rather than power off."),
  q(23, "Incident response", "Why hash collected evidence at once?", ["To prove later that it was not changed", "To compress it", "To hide it from attackers", "To make it searchable"], "Store the manifest separately and re-check before analysis."),
  q(24, "Incident response", "During containment, what should you avoid doing to a compromised server?", ["Rebooting or wiping it before evidence is collected", "Isolating it from the network", "Disabling the attacker's account", "Recording the time of each action"], "Reboots and wipes destroy memory evidence and the trail."),
  q(25, "Incident response", "In a blameless post-incident review, what is the goal?", ["Improve systems and processes, with owners and dates for each action", "Find who to punish", "Close the ticket faster", "Avoid writing anything down"], "Blame makes people hide mistakes."),
  q(26, "Endpoint and network", "Word starting cmd.exe, then PowerShell, then an executable in C:\\Users\\Public suggests what?", ["A malicious document that led to code running", "A normal Office update", "A printer driver install", "A user saving a file"], "Office programs rarely have a reason to start a shell."),
  q(27, "Endpoint and network", "A host contacts one domain every 60 seconds with low jitter. What is the right conclusion?", ["It is a candidate beacon: check the process, destination and change log before deciding", "It is certainly malware", "It is certainly safe", "Jitter proves the data is encrypted"], "The approved backup job in the practice data is perfectly regular too."),
  q(28, "Endpoint and network", "What does EDR host isolation do?", ["Blocks the host's network traffic except to the EDR console, keeping it powered on", "Deletes the host from the directory", "Shuts the host down", "Reinstalls the operating system"], "The attacker loses contact; responders keep remote access and memory evidence survives."),
  q(29, "Endpoint and network", "Which Sysmon event records which process made a network connection?", ["Event ID 3", "Event ID 1", "Event ID 22", "Event ID 1102"], "1 is process creation, 22 is a DNS query."),
  q(30, "Phishing and email", "An email passes SPF, DKIM and DMARC from corp.example.net; the company is corp.example.com. What is true?", ["It can still be phishing: authentication proves the look-alike domain sent it, not that it is honest", "It is guaranteed safe", "DMARC would have rejected it", "SPF is misconfigured"], "Look-alike domains can set up all three correctly."),
  q(31, "Phishing and email", "Which document is DMARC's current specification?", ["RFC 9989 (May 2026)", "RFC 7489 (2015), still current", "RFC 7208", "RFC 6376"], "RFC 9989 obsoletes RFC 7489; 7208 is SPF and 6376 is DKIM."),
  q(32, "Phishing and email", "How should Received headers be read to trace a message's path?", ["Bottom-up, since each server adds its line at the top", "Top-down, oldest first", "Only the first line matters", "They are random"], "And trust only the Authentication-Results header your own server added."),
  q(33, "Phishing and email", "A user clicked a phishing link and typed their password. Which action belongs first?", ["Reset the password and revoke all sessions and tokens", "Wait for a second report", "Delete the user's mailbox", "Ask the user to change it next week"], "A reset alone may leave existing sessions working."),
  q(34, "Cloud monitoring", "What does the CloudTrail API call StopLogging do?", ["Suspends recording of API calls and log delivery for the trail", "Deletes old log files only", "Stops billing", "Turns off MFA"], "After it, the account is unmonitored; restart logging and treat the caller as suspect."),
  q(35, "Cloud monitoring", "How far back does the CloudTrail console's event history go?", ["90 days of management events", "7 days", "One year", "Forever"], "Investigations need a trail delivering to storage and the SIEM."),
  q(36, "Cloud monitoring", "A CI access key suddenly calls ListUsers, CreateAccessKey and AttachUserPolicy from a new address. First move?", ["Deactivate the key, keep it for the investigation, and pull every call it made", "Delete the CI pipeline", "Ignore it: CI keys are trusted", "Rotate the root password only"], "Then undo what it did and find how it leaked."),
  q(37, "Cloud monitoring", "A workload's Kubernetes service account lists secrets in all namespaces and creates a cluster role binding. What does that indicate?", ["The workload is likely compromised and escalating privileges", "Normal application start-up", "A healthy autoscaler", "A routine certificate renewal"], "Applications rarely need cluster-wide secret reads or new bindings."),
  q(38, "Threat intel", "After ATT&CK v19, which tactic covers clearing Windows event logs?", ["Defense Impairment (TA0112), technique T1685.005", "Defense Evasion, T1070.001", "Collection, T1005", "Impact, T1486"], "Defense Evasion was split into Stealth (TA0005) and Defense Impairment (TA0112); T1070.001 was revoked."),
  q(39, "Threat intel", "Why are behaviour-based detections worth more effort than hash lists?", ["Attackers change hashes trivially but find behaviours much harder to change", "Hashes are illegal to store", "Behaviours never cause false positives", "Hash lookups are slow"], "That is the pyramid of pain."),
  q(40, "Compliance", "Under CERT-In's Directions of April 2022, how soon must in-scope organisations report the listed cyber incidents?", ["Within 6 hours of noticing or being told", "Within 30 days", "Within 72 hours only if data was lost", "There is no deadline"], "They also require ICT logs for a rolling 180 days within India. Information, not legal advice."),
];

export const prepSocMock: PracticeSet = {
  slug: "prep-soc-mock",
  title: "SOC Analyst & Blue Team Interview Mock Test (Prep Workbook)",
  academy: "security",
  technology: "soc",
  level: "Beginner",
  premiumLabel: true,
  lastVerified: "2026-12-25",
  sources: [
    { label: "Microsoft Learn: event 4625", url: "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4625" },
    { label: "Microsoft Learn: event 4688", url: "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4688" },
    { label: "Microsoft Learn: Sysmon", url: "https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon" },
    { label: "Microsoft Learn: KQL bin() function", url: "https://learn.microsoft.com/en-us/kusto/query/bin-function" },
    { label: "Sigma docs: rules", url: "https://sigmahq.io/docs/basics/rules.html" },
    { label: "NIST SP 800-61 Rev. 3", url: "https://csrc.nist.gov/pubs/sp/800/61/r3/final" },
    { label: "NIST Cybersecurity Framework FAQs", url: "https://www.nist.gov/cyberframework/faqs" },
    { label: "RFC 9989: DMARC", url: "https://www.rfc-editor.org/rfc/rfc9989" },
    { label: "AWS CloudTrail API: StopLogging", url: "https://docs.aws.amazon.com/awscloudtrail/latest/APIReference/API_StopLogging.html" },
    { label: "AWS CloudTrail: event history", url: "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events.html" },
    { label: "MITRE ATT&CK", url: "https://attack.mitre.org/" },
    { label: "CERT-In Directions, 28 April 2022", url: "https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf" },
  ],
  questions: balanceAnswerPositions(RAW, "prep-soc-mock"),
};
