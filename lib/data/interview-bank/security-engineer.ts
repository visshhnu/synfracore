import type { InterviewQuestion } from "./types";

// Sourced and rewritten from our own public/content/security/* (security-
// fundamentals, network-security, soc, siem, incident-response, pen-
// testing, ethical-hacking, cloud-security, ai-security). No text copied
// verbatim from any source; every answer is original wording built around
// the same underlying facts. Evergreen by design: no hard-coded version
// numbers, dates, or salary figures.

export const questions: InterviewQuestion[] = [
  // ───────────────────────── security-fundamentals (6: 2 fresher, 3 mid, 1 senior) ─────────────────────────
  {
    id: "security-engineer-security-fundamentals-001",
    role: "security-engineer",
    topic: "security-fundamentals",
    level: "fresher",
    question: "What do the three parts of the CIA triad mean, and can you give an example of a control that protects integrity but not confidentiality?",
    answer:
      "Confidentiality means only authorized people can read data; integrity means data hasn't been altered without authorization and can be trusted as accurate; availability means authorized people can access the system and data when they need to. A good example of integrity-without-confidentiality is a cryptographic hash published alongside a downloadable file: anyone can read the hash freely (it does nothing for confidentiality — there's no secret in it), but comparing the downloaded file's hash to the published one confirms the file wasn't tampered with in transit, protecting integrity specifically. This distinction matters practically because security controls often protect only one leg of the triad: encrypting data at rest protects confidentiality but does nothing to stop an authorized insider from maliciously altering it, which is why a mature security posture layers separate controls for each property rather than assuming one control covers all three.",
    lookFor: [
      "correctly defines all three properties distinctly",
      "gives a genuinely correct example of integrity without confidentiality",
      "explains why one control rarely covers all three properties at once",
    ],
    lesson: { academy: "security", technology: "security-fundamentals", section: "fundamentals" },
  },
  {
    id: "security-engineer-security-fundamentals-002",
    role: "security-engineer",
    topic: "security-fundamentals",
    level: "fresher",
    question: "What's the difference between symmetric and asymmetric encryption, and why do most real systems use both together rather than picking one?",
    answer:
      "Symmetric encryption uses one shared key for both encrypting and decrypting, which is computationally fast but requires both parties to already have that same secret key safely — the key distribution problem is the hard part. Asymmetric encryption uses a mathematically related public and private key pair: anything encrypted with the public key can only be decrypted with the matching private key, which solves key distribution (the public key can be shared openly) but is significantly slower computationally for large amounts of data. Real systems like TLS combine both specifically to get each one's strength: asymmetric encryption is used briefly, during the initial handshake, to securely exchange a symmetric session key over a connection with no pre-shared secret, and then the fast symmetric algorithm handles the actual bulk data encryption for the rest of the session, avoiding the much heavier computational cost asymmetric encryption would carry at that volume.",
    lookFor: [
      "correctly explains the shared-key versus key-pair mechanism for each",
      "correctly identifies the key-distribution problem symmetric encryption has",
      "explains the TLS-style hybrid approach and why",
    ],
    lesson: { academy: "security", technology: "security-fundamentals", section: "fundamentals" },
  },
  {
    id: "security-engineer-security-fundamentals-003",
    role: "security-engineer",
    topic: "security-fundamentals",
    level: "mid",
    question: "What does STRIDE stand for, and how would you use it to threat-model a new login feature before it ships?",
    answer:
      "STRIDE is a mnemonic for six threat categories: Spoofing (impersonating a user or system), Tampering (modifying data or code without authorization), Repudiation (denying having performed an action with no way to prove otherwise), Information Disclosure (exposing data to someone unauthorized), Denial of Service (degrading availability), and Elevation of Privilege (gaining access beyond what was granted). Walking a login feature through each category surfaces concrete questions worth answering before launch: could someone spoof another user's session (weak session token generation)? Could login attempts be tampered with in transit (missing TLS)? Is there a reliable, tamper-resistant log of login attempts for repudiation disputes? Does a failed-login error message leak whether an account exists (information disclosure)? Can an attacker lock out accounts or exhaust login-attempt capacity (denial of service)? Could a logic flaw let a regular login path grant admin-level access (elevation of privilege)? Structuring the review around all six systematically catches categories a less structured review might skip entirely.",
    lookFor: [
      "correctly names and defines all six STRIDE categories",
      "applies each category concretely to the login-feature scenario, not just defining the acronym",
      "frames STRIDE as a systematic coverage tool, not just a list to recite",
    ],
    lesson: { academy: "security", technology: "security-fundamentals", section: "intermediate" },
  },
  {
    id: "security-engineer-security-fundamentals-004",
    role: "security-engineer",
    topic: "security-fundamentals",
    level: "mid",
    question: "What's the practical difference between defense in depth and relying on one strong perimeter control, and what incident pattern tends to expose the weakness of the latter?",
    answer:
      "Relying on one strong perimeter control (a well-configured firewall, a solid network boundary) bets everything on that single layer never failing or being bypassed, which works until an attacker finds exactly one way around it — a phished credential, a vulnerable exposed service, a misconfigured rule — at which point there's nothing else standing between them and the entire internal environment. Defense in depth layers multiple independent controls (network segmentation, endpoint detection, least-privilege access, logging and monitoring, data encryption) so that a single bypassed layer doesn't translate directly into full compromise; an attacker who gets past the perimeter still has to get past internal segmentation, still triggers detection, and still can't reach data they weren't individually authorized for. The incident pattern that most clearly exposes a perimeter-only approach's weakness is lateral movement after an initial breach — once an attacker is inside a flat, unsegmented network with a hardened-but-singular boundary, they can often move freely to systems far beyond whatever was initially compromised, since nothing internal was designed to stop them specifically.",
    lookFor: [
      "correctly explains the single-point-of-failure risk of perimeter-only security",
      "correctly explains how layered controls limit the blast radius of one bypassed layer",
      "names lateral movement as the pattern that exposes perimeter-only weakness",
    ],
    lesson: { academy: "security", technology: "security-fundamentals", section: "intermediate" },
  },
  {
    id: "security-engineer-security-fundamentals-005",
    role: "security-engineer",
    topic: "security-fundamentals",
    level: "mid",
    question: "What's the difference between a vulnerability and an exploit, and why might an organization reasonably choose not to patch a known vulnerability immediately?",
    answer:
      "A vulnerability is a weakness — a flaw in code, configuration, or design that could theoretically be abused. An exploit is the specific method or code that actually takes advantage of that weakness to achieve something malicious; a vulnerability can exist for years with no known exploit, or an exploit can be published the same day a vulnerability is disclosed. A reasonable organization might delay immediate patching when the vulnerability has no known exploit in the wild, the affected system is already isolated behind compensating controls that meaningfully reduce the real risk (network segmentation, no direct exposure to untrusted input), or the patch itself carries a real risk of breaking a critical system and needs testing first — patching isn't free, and an emergency, unvetted patch to a critical production system can itself cause an outage. This isn't the same as ignoring the vulnerability — it's a documented, time-bound risk decision weighing the vulnerability's real exploitability and exposure against the cost and risk of patching immediately versus on a tested schedule.",
    lookFor: [
      "correctly distinguishes the weakness (vulnerability) from the method of abusing it (exploit)",
      "gives a legitimate reason to delay patching, grounded in real risk reduction",
      "frames delayed patching as a documented risk decision, not negligence",
    ],
    lesson: { academy: "security", technology: "security-fundamentals", section: "intermediate" },
  },
  {
    id: "security-engineer-security-fundamentals-006",
    role: "security-engineer",
    topic: "security-fundamentals",
    level: "senior",
    question: "A company wants to adopt a zero-trust architecture but currently relies heavily on 'trusted internal network' assumptions throughout its systems. What would a realistic migration path look like, rather than a single big-bang cutover?",
    answer:
      "Zero trust's core principle — verify every request explicitly regardless of where it originates, rather than trusting anything simply because it's inside the network perimeter — is a genuinely large shift when an organization's existing systems were built assuming internal network location itself implies trust, and attempting a single cutover risks breaking a large number of internal integrations simultaneously in ways that are hard to predict in advance. A realistic path starts with inventorying what actually depends on implicit network trust today (services with no authentication because 'it's internal,' broad firewall rules permitting anything inside a subnet), then incrementally introducing explicit authentication and authorization for the highest-value or highest-risk systems first, while leaving lower-risk internal traffic on the old model temporarily. Identity-aware proxies or a service mesh handling mutual authentication between services is a common incremental building block, letting teams add explicit verification service by service rather than needing every system migrated simultaneously. Measuring progress by what percentage of traffic is now explicitly verified versus implicitly trusted, rather than treating it as a binary 'done or not done' migration, keeps the effort honest about how much genuine risk reduction has really happened at any point along the way.",
    lookFor: [
      "correctly explains zero trust's core shift away from implicit network-location trust",
      "proposes an incremental, risk-prioritized migration rather than a big-bang cutover",
      "proposes a concrete measurable way to track real progress, not a binary milestone",
    ],
    lesson: { academy: "security", technology: "security-fundamentals", section: "advanced" },
  },

  {
    id: "security-engineer-security-fundamentals-007",
    role: "security-engineer",
    topic: "security-fundamentals",
    level: "fresher",
    question: "What does multi-factor authentication add beyond a strong password, and why does it meaningfully reduce the damage from a stolen or phished password?",
    answer:
      "A password alone is a single factor — something the user knows — and once it's known by someone else, whether through a data breach, a phishing page, or simple guessing, there's nothing else standing between that person and the account. Multi-factor authentication adds at least one independent factor from a different category — something the user has (a phone generating a code, a hardware key) or something the user is (a fingerprint) — so a stolen password alone is no longer sufficient to log in, since the attacker would also need to separately obtain the second factor, which is typically much harder than obtaining the password was. This is exactly why MFA is consistently one of the highest-impact, lowest-effort security controls available: it doesn't prevent password theft from happening, but it breaks the direct path from 'password known' to 'account compromised' that exists with password-only authentication, meaningfully reducing how often a leaked password actually translates into a real account takeover.",
    lookFor: [
      "correctly explains the independent-factor concept (something you know vs. have vs. are)",
      "explains MFA doesn't prevent password theft, it breaks the path from theft to takeover",
      "frames MFA as high-impact specifically because it addresses the most common real attack path",
    ],
    lesson: { academy: "security", technology: "security-fundamentals", section: "fundamentals" },
  },
  {
    id: "security-engineer-incident-response-006",
    role: "security-engineer",
    topic: "incident-response",
    level: "fresher",
    question: "What's the difference between a security event and a security incident, and why does treating every event as an incident overwhelm a response team quickly?",
    answer:
      "A security event is any observable occurrence in a system — a login, a file access, a blocked connection — the overwhelming majority of which are completely routine and harmless; systems generate enormous numbers of these constantly. A security incident is a specific event, or combination of events, that actually represents a violation of security policy or a genuine negative impact — unauthorized access, data exfiltration, a service disruption caused maliciously — a meaningfully smaller subset requiring a real response. Treating every event as if it were an incident overwhelms a response team almost immediately, simply because of the sheer volume difference between the two: a team can realistically investigate and respond to a manageable number of genuine incidents, but attempting that same depth of response for every routine event would require far more staff and time than any organization reasonably has, which is exactly why triage (deciding which events genuinely rise to the level of an incident) is a necessary first filtering step, not an optional nicety.",
    lookFor: [
      "correctly distinguishes routine events from incidents requiring real response",
      "explains the concrete volume mismatch that makes treating every event as an incident impossible",
      "frames triage as a necessary filtering step, not optional",
    ],
    lesson: { academy: "security", technology: "incident-response", section: "fundamentals" },
  },
  {
    id: "security-engineer-pen-testing-006",
    role: "security-engineer",
    topic: "pen-testing",
    level: "fresher",
    question: "What is social engineering, and why do some penetration tests deliberately include a social engineering component rather than testing technical systems alone?",
    answer:
      "Social engineering is manipulating a person — not a system — into taking an action that compromises security: clicking a phishing link, revealing a password over a pretext phone call, holding a door open for someone without a badge. Penetration tests sometimes deliberately include this because an organization's technical defenses can be excellent while the human layer remains the easiest path in — a well-configured firewall and patched systems do nothing to stop an employee from being convincingly tricked into handing over credentials directly, which bypasses the technical controls entirely rather than exploiting a flaw in any of them. Testing this specifically, with proper authorization and ethical limits agreed in advance, reveals real gaps in security awareness training and process (does anyone verify an unexpected request for credentials over the phone, does a suspicious email actually get reported) that a purely technical test would never surface, since those tests only probe systems, not the people operating and trusting them.",
    lookFor: [
      "correctly defines social engineering as targeting people, not systems",
      "explains why strong technical controls don't protect against this attack vector",
      "explains what a social engineering test actually reveals that a technical test can't",
    ],
    lesson: { academy: "security", technology: "pen-testing", section: "fundamentals" },
  },

  // ───────────────────────── network-security (5: 2 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "security-engineer-network-security-001",
    role: "security-engineer",
    topic: "network-security",
    level: "fresher",
    question: "What's the difference between an IDS and an IPS, and why might an organization deploy an IDS instead of an IPS even though an IPS can block threats directly?",
    answer:
      "An IDS (Intrusion Detection System) monitors traffic and generates an alert when it spots something matching a known malicious pattern or anomaly, but it doesn't take action to stop the traffic itself — a human or another system has to act on the alert. An IPS (Intrusion Prevention System) sits inline with traffic flow and can actively block or drop traffic it identifies as malicious in real time, without waiting for a human response. The trade-off that keeps some organizations on IDS rather than IPS, or running IPS in a detection-only mode initially, is false positives: an IPS blocking traffic automatically based on a flawed or overly broad rule can disrupt legitimate business traffic — a genuine outage caused by the security tool itself — while an IDS's alert-only behavior means a false positive just generates a noisy alert rather than breaking something real. Many organizations run new or tuned rules in IDS mode first to validate accuracy before trusting them to actively block traffic as an IPS.",
    lookFor: [
      "correctly distinguishes passive detection (IDS) from active blocking (IPS)",
      "correctly identifies false-positive risk as the real reason to prefer IDS or detection-only mode",
      "mentions the common practice of validating rules in detection mode before enabling blocking",
    ],
    lesson: { academy: "security", technology: "network-security", section: "fundamentals" },
  },
  {
    id: "security-engineer-network-security-002",
    role: "security-engineer",
    topic: "network-security",
    level: "fresher",
    question: "What does TLS protect in a typical HTTPS connection, and what does it not protect against?",
    answer:
      "TLS encrypts data in transit between the client and server, protecting confidentiality (an eavesdropper on the network can't read the contents) and integrity (the data can't be silently modified in transit without detection), and it authenticates the server to the client via its certificate, confirming the client is genuinely talking to the server it thinks it's talking to, not an impostor. What TLS doesn't protect against is anything that happens before encryption or after decryption — a compromised endpoint (malware on the client reading data before it's encrypted or after it's decrypted on the server), a phished credential entered correctly into a legitimately TLS-protected login form, or a web application vulnerability like SQL injection, since TLS only secures the transport layer and has no visibility into or control over what the application does with data once it arrives. A common misconception worth correcting directly: 'the site has HTTPS' says nothing about whether the application behind it is otherwise secure.",
    lookFor: [
      "correctly explains confidentiality, integrity, and server authentication as what TLS provides",
      "correctly identifies what TLS doesn't cover (endpoint compromise, app-layer vulnerabilities, phishing)",
      "corrects the common 'HTTPS means the site is secure' misconception",
    ],
    lesson: { academy: "security", technology: "network-security", section: "fundamentals" },
  },
  {
    id: "security-engineer-network-security-003",
    role: "security-engineer",
    topic: "network-security",
    level: "mid",
    question: "A flat internal network has no segmentation between departments. What specific risk does this create, and how would you prioritize which segments to create first with limited time?",
    answer:
      "A flat network means any compromised device — a single phished laptop, one unpatched workstation — has direct network-level reach to every other system on the network, turning what should have been a contained, single-device incident into a potential path toward the entire environment, since nothing internal stops lateral movement once an attacker has a foothold anywhere inside. With limited time, prioritizing segmentation around the highest-value and highest-risk boundaries first gives the most real risk reduction per unit of effort: isolating systems holding sensitive data (financial records, customer PII, credential stores) from general user workstations, and isolating critical infrastructure (domain controllers, backup systems) from everything else, addresses the scenarios where a breach would cause the most damage, rather than spreading segmentation effort evenly and thinly across lower-risk boundaries first. A reasonable approach treats this as a risk-ranked rollout — segment the boundaries that would most limit catastrophic lateral movement first, then continue refining segmentation granularity over time as resources allow.",
    lookFor: [
      "correctly explains unrestricted lateral movement as the core risk of a flat network",
      "proposes prioritizing by what's highest-value/highest-risk, not uniform effort",
      "frames this as an incremental, risk-ranked rollout given limited time",
    ],
    lesson: { academy: "security", technology: "network-security", section: "intermediate" },
  },
  {
    id: "security-engineer-network-security-004",
    role: "security-engineer",
    topic: "network-security",
    level: "mid",
    question: "What's the difference between a stateful and a stateless firewall, and why does stateful inspection matter for correctly allowing return traffic?",
    answer:
      "A stateless firewall evaluates every packet independently against a static rule set, with no memory of prior packets — it has to have an explicit rule permitting both the outbound request and the corresponding inbound response, since it has no concept of 'this inbound packet is a reply to a request I already approved.' A stateful firewall tracks active connections and their state, so once an outbound connection is permitted, it automatically allows the legitimate return traffic for that specific connection without needing a separate explicit rule for the response direction — it recognizes the inbound packet as part of an already-approved conversation rather than evaluating it as an independent, unrelated packet. This matters practically because writing and maintaining explicit bidirectional rules for every possible connection in a stateless setup is both tedious and error-prone (a missing return-traffic rule silently breaks legitimate functionality), while stateful inspection gets this right automatically for the overwhelming majority of normal traffic patterns.",
    lookFor: [
      "correctly explains stateless firewalls evaluate packets independently with no connection memory",
      "correctly explains stateful tracking and why it automatically permits legitimate return traffic",
      "explains the practical maintenance burden stateful inspection avoids",
    ],
    lesson: { academy: "security", technology: "network-security", section: "intermediate" },
  },
  {
    id: "security-engineer-network-security-005",
    role: "security-engineer",
    topic: "network-security",
    level: "senior",
    question: "An organization's VPN-based remote access has become a recurring source of incidents — compromised credentials granting broad network access once connected. How would you redesign this, and what would you want to verify before trusting the new design?",
    answer:
      "The underlying problem with a traditional VPN model is that a successful login, however it was obtained (phished, reused, brute-forced), grants broad network-level access as if the person were sitting on the internal network directly — a single compromised credential becomes a wide-reaching compromise, not a contained one. Redesigning around an identity-aware, application-level access model (sometimes marketed as ZTNA, Zero Trust Network Access) addresses this directly: rather than granting network-level access upon authentication, each individual application or resource access request is evaluated independently, checking identity, device posture, and context for that specific request rather than assuming a successful initial login implies trust for everything reachable on the network afterward. Before trusting the new design, verifying that device posture checks are genuinely enforced (not just logged), that access policies are scoped tightly per application rather than broadly re-creating the old VPN's wide access under a new name, and running a deliberate red-team exercise simulating a compromised credential to confirm the blast radius is genuinely contained — not just assumed to be — closes the gap between the design's intent and its real behavior.",
    lookFor: [
      "correctly explains why VPN-granted broad network access amplifies a single compromised credential",
      "proposes an identity-aware, per-application access model (ZTNA or equivalent) as the redesign",
      "proposes concretely verifying the new design's real blast-radius containment, not just trusting its intent",
    ],
    lesson: { academy: "security", technology: "network-security", section: "advanced" },
  },

  // ───────────────────────── soc-siem (5: 2 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "security-engineer-soc-siem-001",
    role: "security-engineer",
    topic: "soc-siem",
    level: "fresher",
    question: "What does a SIEM do with log data, and why is collecting logs alone not the same as having effective security monitoring?",
    answer:
      "A SIEM (Security Information and Event Management system) aggregates log and event data from many different sources across an environment — firewalls, endpoints, applications, authentication systems — into one central place, then correlates and analyzes that combined data against defined rules or patterns to surface events that genuinely look suspicious, rather than leaving a human to manually check dozens of separate log sources individually. Collecting logs alone doesn't achieve this on its own: raw logs sitting in storage with no correlation rules, no tuned alerting, and nobody actively reviewing them provide no real detection capability — they're only useful retroactively, during an after-the-fact investigation, not for catching something happening right now. Effective monitoring needs the collection, the correlation logic that genuinely turns raw events into meaningful alerts, and a team or process that reviews and acts on those alerts — missing any one of the three leaves a gap, regardless of how much log data is technically being gathered.",
    lookFor: [
      "correctly explains aggregation and correlation as the SIEM's real function",
      "explains why raw log collection alone provides no real-time detection",
      "names all three necessary pieces: collection, correlation, and active review",
    ],
    lesson: { academy: "security", technology: "siem", section: "fundamentals" },
  },
  {
    id: "security-engineer-soc-siem-002",
    role: "security-engineer",
    topic: "soc-siem",
    level: "fresher",
    question: "What's the difference between a SOC's Tier 1, Tier 2, and Tier 3 analyst roles, and why does most SOC work funnel through Tier 1 first?",
    answer:
      "Tier 1 analysts handle the initial triage of incoming alerts — checking whether an alert represents a real, actionable concern or a false positive, gathering basic context, and either closing it out or escalating it upward with the relevant details attached. Tier 2 analysts take escalated incidents and perform deeper investigation — correlating multiple data sources, confirming scope and impact, and handling response actions a Tier 1 analyst isn't equipped or authorized to do alone. Tier 3 analysts (sometimes specialized as threat hunters or incident responders) handle the most complex incidents, proactive threat hunting, and tuning detection rules based on patterns the lower tiers surface repeatedly. Funneling alert volume through Tier 1 first exists because most SOCs receive far more alerts than could be deeply investigated by senior staff individually — Tier 1's triage function filters the high volume of low-signal noise down to a much smaller set of genuinely concerning escalations, letting the more experienced and more expensive Tier 2/3 analysts focus their time where it's actually needed.",
    lookFor: [
      "correctly describes the escalating responsibility and complexity across the three tiers",
      "explains the volume-filtering function Tier 1 serves",
      "explains why this triage structure is a practical necessity, not arbitrary hierarchy",
    ],
    lesson: { academy: "security", technology: "soc", section: "fundamentals" },
  },
  {
    id: "security-engineer-soc-siem-003",
    role: "security-engineer",
    topic: "soc-siem",
    level: "mid",
    question: "A SOC's analysts report high alert fatigue, with hundreds of low-value alerts drowning out the genuinely important ones. How would you approach fixing this without just turning off entire detection rules?",
    answer:
      "Turning off a rule entirely to stop its noise risks losing real detection capability for whatever that rule was meant to catch, which trades alert fatigue for a genuine coverage gap — usually the wrong trade. The better first step is auditing which specific rules generate the highest volume of alerts and, for each one, determining the actual true-positive rate: a rule firing constantly with almost no real findings is a tuning problem (overly broad thresholds, a pattern matching too much legitimate activity) rather than a reason to disable detection for that category entirely. Tuning the rule's specific conditions — tightening thresholds, adding context-aware exceptions for known-benign patterns that currently trigger false positives, correlating multiple weaker signals into one higher-confidence alert instead of firing on each individually — usually reduces volume meaningfully while preserving the real detection intent. Where a rule genuinely has no realistic way to be tuned into something useful, retiring it specifically (documented, with the coverage gap explicitly acknowledged and either accepted as low-risk or covered by another control) is different from silently disabling noisy rules without that analysis.",
    lookFor: [
      "rejects blanket rule-disabling as trading noise for a real coverage gap",
      "proposes auditing true-positive rate per rule before deciding what to change",
      "proposes concrete tuning techniques rather than just thresholds-only adjustment",
    ],
    lesson: { academy: "security", technology: "siem", section: "intermediate" },
  },
  {
    id: "security-engineer-soc-siem-004",
    role: "security-engineer",
    topic: "soc-siem",
    level: "mid",
    question: "What's the difference between a SOC operating with signature-based detection versus behavior-based (anomaly) detection, and what kind of threat does each miss?",
    answer:
      "Signature-based detection matches activity against known patterns of previously-identified malicious behavior — a specific malware hash, a known exploit's network pattern — which is precise and low-noise for threats that have already been seen and catalogued somewhere, but it structurally can't catch a genuinely novel attack with no matching signature yet, including a zero-day exploit or malware specifically modified to avoid known signatures. Behavior-based detection instead establishes a baseline of what normal activity looks like and flags meaningful deviations from it, which can catch novel attacks with no prior signature by noticing the unusual behavior itself rather than matching a known pattern — but it's prone to both false positives (a legitimate but unusual business process getting flagged) and false negatives if the baseline itself was built on a period that already included subtle, unnoticed malicious activity. Most mature SOCs run both together specifically because they cover each other's blind spots — signatures catch known threats efficiently and precisely, behavioral detection provides a chance at catching what signatures structurally can't.",
    lookFor: [
      "correctly explains signature-based detection's precision and its blind spot for novel threats",
      "correctly explains behavior-based detection's trade-offs (false positives, baseline quality)",
      "explains why running both together covers each approach's distinct blind spot",
    ],
    lesson: { academy: "security", technology: "soc", section: "intermediate" },
  },
  {
    id: "security-engineer-soc-siem-005",
    role: "security-engineer",
    topic: "soc-siem",
    level: "senior",
    question: "A SOC wants to measure its own effectiveness beyond just 'number of alerts handled.' What metrics would you propose, and what's the risk of measuring the wrong ones?",
    answer:
      "Alert volume handled measures activity, not effectiveness — a SOC can process a large number of alerts quickly while still missing the genuinely important ones or taking too long to contain a real incident, so volume alone can look healthy while real detection and response quality is poor. Mean time to detect and mean time to respond/contain are more meaningful: they measure how quickly a real threat is noticed and acted on, which tracks much closer to actual security outcomes than throughput. False-positive rate and, harder to measure but important, false-negative rate (estimated through red-team exercises or after-the-fact review of incidents that weren't initially caught) round out a picture of whether the detection layer itself is well-tuned, not just busy. The real risk of measuring the wrong things — especially pure volume metrics — is that it incentivizes behavior that optimizes the metric rather than real security: analysts closing alerts quickly to hit a throughput target, for instance, rather than investigating thoroughly, which can make dashboards look good while real detection and response quality quietly degrades underneath.",
    lookFor: [
      "correctly identifies alert-volume metrics as measuring activity, not effectiveness",
      "proposes concrete, outcome-oriented metrics (MTTD/MTTR, false-positive/negative rate)",
      "explains the real risk: wrong metrics incentivize gaming them, not genuine security improvement",
    ],
    lesson: { academy: "security", technology: "soc", section: "advanced" },
  },

  // ───────────────────────── incident-response (5: 1 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "security-engineer-incident-response-001",
    role: "security-engineer",
    topic: "incident-response",
    level: "fresher",
    question: "What are the main phases of the incident response lifecycle, and why does 'eradication' have to come after 'containment,' not before it?",
    answer:
      "The commonly taught phases are preparation, detection and analysis, containment, eradication, recovery, and post-incident review. Containment comes before eradication because containment's job is stopping an active threat from spreading or causing further damage right now — isolating an affected system, blocking a malicious connection — while eradication is the more thorough work of fully removing the root cause (malware, a planted backdoor, the actual vulnerability that was exploited). Attempting eradication before containment risks letting the threat continue spreading or re-establishing itself elsewhere while the team is busy cleaning up one specific symptom, since nothing has stopped it from acting in the meantime. Containing first stabilizes the situation — stops the bleeding — so eradication can then proceed thoroughly and without the threat actively working against that cleanup effort at the same time.",
    lookFor: [
      "correctly names the phases in the right general order",
      "correctly explains why containment must precede eradication",
      "explains the risk of eradicating before containing (ongoing spread during cleanup)",
    ],
    lesson: { academy: "security", technology: "incident-response", section: "fundamentals" },
  },
  {
    id: "security-engineer-incident-response-002",
    role: "security-engineer",
    topic: "incident-response",
    level: "mid",
    question: "A compromised server needs to be contained quickly, but the team is debating whether to immediately shut it down or isolate it from the network while keeping it running. What factors would drive that decision?",
    answer:
      "Immediately shutting the server down stops the threat from doing anything further on that machine right away, but it also destroys volatile evidence that only exists in memory — running processes, network connections, in-memory credentials an attacker's tooling might have captured — which can be critical for understanding exactly what happened and how, especially if the incident may need forensic analysis or legal follow-up later. Isolating the server from the network while keeping it running (disconnecting network access but leaving the system powered on) preserves that volatile evidence for proper forensic capture while still stopping the immediate threat of further spread or data exfiltration, since the attacker's remote access is cut off even though the system keeps running. The deciding factors are usually how urgent the active threat is (actively exfiltrating data right now versus already contained in effect) and how much the organization needs forensic detail for this specific incident (a minor, well-understood incident may not justify the extra care, while an incident involving sensitive data or likely legal exposure usually does) — there's a real trade-off here, not a universally correct default.",
    lookFor: [
      "correctly explains the evidence-preservation cost of an immediate shutdown",
      "correctly explains network isolation as the way to preserve evidence while still stopping spread",
      "identifies the real deciding factors (urgency, forensic need) rather than picking one default",
    ],
    lesson: { academy: "security", technology: "incident-response", section: "intermediate" },
  },
  {
    id: "security-engineer-incident-response-003",
    role: "security-engineer",
    topic: "incident-response",
    level: "mid",
    question: "Why does a post-incident review (a 'lessons learned' session) matter even after an incident has been fully contained, eradicated, and recovered from?",
    answer:
      "Containing, eradicating, and recovering from an incident addresses that specific instance of the problem, but doesn't by itself answer the broader question of why the incident was possible in the first place, how quickly it was detected relative to when it started, and whether the response process itself worked well or revealed real gaps (a missing runbook, unclear ownership, a tool that didn't scale under real incident pressure). A structured post-incident review captures those answers deliberately, while details are still fresh, turning one incident into concrete process and control improvements — patching the root cause vulnerability more broadly if it exists elsewhere, fixing a detection gap that delayed discovery, clarifying an ownership question that caused confusion during response — rather than just closing the specific ticket and moving on. Skipping this step means the organization is likely to face a very similar incident again later, having learned nothing structurally from the first one beyond how to handle that one specific instance.",
    lookFor: [
      "correctly distinguishes resolving this instance from learning the broader lesson",
      "gives concrete examples of what a review surfaces (detection gaps, process gaps, ownership issues)",
      "explains the real cost of skipping it: a recurring, unlearned-from incident pattern",
    ],
    lesson: { academy: "security", technology: "incident-response", section: "intermediate" },
  },
  {
    id: "security-engineer-incident-response-004",
    role: "security-engineer",
    topic: "incident-response",
    level: "senior",
    question: "During a live, still-unfolding incident, the team under-communicates with leadership for several hours while focused on technical response, and leadership later complains about being blindsided. How would you restructure incident communication to prevent this without pulling responders off the real work?",
    answer:
      "The underlying problem is combining two genuinely different jobs into the same people during an incident — doing the technical response work and communicating status to stakeholders both demand real, continuous attention, and when the same responders try to do both, communication is naturally the first thing dropped under pressure, since it doesn't directly stop the threat the way technical work does. The structural fix is designating a separate incident commander or communications lead role, explicitly not also doing hands-on technical work, whose job during an incident is solely managing stakeholder updates on a predictable cadence (a status update every 30 or 60 minutes, say, regardless of whether there's major new information) and fielding leadership's questions, insulating the technical responders from needing to context-switch into communication mode themselves. Establishing this cadence and role assignment as a standing part of the incident response plan — decided before an incident happens, not improvised mid-crisis — means the next incident has clear communication ownership from the start, rather than leadership being blindsided again simply because nobody's explicit job was keeping them informed.",
    lookFor: [
      "correctly identifies combining technical response and communication as the structural problem",
      "proposes a dedicated incident commander/communications role, separate from technical responders",
      "proposes establishing this as a standing, pre-planned part of the IR process, not improvised",
    ],
    lesson: { academy: "security", technology: "incident-response", section: "advanced" },
  },
  {
    id: "security-engineer-incident-response-005",
    role: "security-engineer",
    topic: "incident-response",
    level: "senior",
    question: "An organization's incident response plan has never been tested against a realistic scenario — it exists only as a written document. What's the real risk in that, and how would you validate it without disrupting production?",
    answer:
      "A plan that's only ever been read, never exercised, can look complete on paper while having real gaps that only surface under the actual pressure and confusion of a live incident — unclear ownership between two teams who each assumed the other owned a step, a runbook referencing a tool or access path that's since changed, an assumption about who can be reached and how at 2am that turns out to be wrong. These gaps are exactly the kind that don't show up from reading the document calmly but reliably show up during a real incident at the worst possible time. Tabletop exercises — walking through a realistic simulated incident scenario verbally with the real responders, without touching production systems at all — are the standard, low-risk way to validate the plan: they surface confusion about ownership, outdated steps, and missing information well before a real incident does, at the cost of a few hours of exercise time rather than a real incident's full cost. Running these on a regular cadence, with different realistic scenarios each time (a ransomware scenario, a data exfiltration scenario, an insider-threat scenario), and explicitly updating the plan based on what each exercise reveals, keeps the plan honestly validated rather than just theoretically complete.",
    lookFor: [
      "correctly explains the gap between a plan looking complete and surviving real pressure",
      "proposes tabletop exercises as the concrete, low-risk validation method",
      "proposes a regular cadence with varied scenarios and explicit plan updates afterward",
    ],
    lesson: { academy: "security", technology: "incident-response", section: "advanced" },
  },

  // ───────────────────────── pen-testing (5: 1 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "security-engineer-pen-testing-001",
    role: "security-engineer",
    topic: "pen-testing",
    level: "fresher",
    question: "What's the difference between a vulnerability scan and a penetration test, and why can't an automated scan replace a human tester entirely?",
    answer:
      "A vulnerability scan is an automated process that matches systems against a catalog of known weakness signatures and common misconfigurations, producing a list of potential issues quickly and broadly across many systems, but without confirming whether any of them are genuinely exploitable in this specific environment's real context. A penetration test goes further: a human tester (or team) actively attempts to exploit discovered weaknesses, chain multiple smaller issues together into something more impactful, and think creatively about attack paths an automated tool's fixed signature database simply wouldn't recognize, like a business-logic flaw (manipulating a legitimate feature in an unintended way) that has no corresponding 'known vulnerability' signature to match against at all. Automated scanning is valuable for broad, fast, repeatable coverage, but it structurally can't replace the creative, context-aware exploitation and chaining a skilled human tester brings — which is exactly why both are typically used together, scanning for broad coverage and a human test for genuine depth.",
    lookFor: [
      "correctly explains automated scanning's breadth versus confirmed exploitability",
      "names business-logic flaws or creative chaining as something automated scanning structurally misses",
      "frames the two as complementary, not interchangeable",
    ],
    lesson: { academy: "security", technology: "pen-testing", section: "fundamentals" },
  },
  {
    id: "security-engineer-pen-testing-002",
    role: "security-engineer",
    topic: "pen-testing",
    level: "mid",
    question: "What should a rules of engagement document for a penetration test specify, and why does skipping this step create real legal and operational risk?",
    answer:
      "Rules of engagement define exactly what's in scope and out of scope (which systems, networks, or applications can be tested, and which explicitly can't), what techniques are permitted or forbidden (whether denial-of-service testing is allowed, whether social engineering against employees is in scope), the testing window (specific dates and times, which matters if production systems could be affected), and the emergency contact and stop-work procedure if something unexpected goes wrong during testing. Skipping this creates real legal risk because, without explicit written authorization defining exactly what's permitted, actions that would otherwise be clearly illegal unauthorized access become legally ambiguous at best — the written rules of engagement are what distinguish authorized testing from a crime, legally speaking. Operationally, it also protects against real accidental harm: a tester attempting something destructive against a system that was never meant to be in scope, or triggering a production outage during a critical business period nobody warned the tester to avoid, are exactly the incidents a clear, agreed-upon scope and testing window prevent.",
    lookFor: [
      "names the concrete elements a rules of engagement document should cover",
      "correctly explains the legal distinction authorization draws (authorized testing versus a crime)",
      "explains the operational harm-prevention purpose, not just the legal one",
    ],
    lesson: { academy: "security", technology: "pen-testing", section: "intermediate" },
  },
  {
    id: "security-engineer-pen-testing-003",
    role: "security-engineer",
    topic: "pen-testing",
    level: "mid",
    question: "A penetration test report lists dozens of findings with no prioritization beyond CVSS scores. What's the limitation of relying on CVSS alone, and how would you prioritize remediation differently?",
    answer:
      "CVSS scores a vulnerability's severity based on generic technical characteristics — how it could theoretically be exploited, what impact it could theoretically have — without knowing anything about this specific organization's actual environment, so a high-CVSS vulnerability on an isolated, non-critical test system and the same vulnerability on a system directly exposed to the internet holding sensitive customer data get the same generic score despite representing wildly different real risk. Prioritizing remediation more usefully means layering real context on top of the generic score: how exposed is the affected system (internet-facing versus deeply internal), how sensitive or critical is what it protects, is there a known exploit actively being used in the wild for this specific vulnerability right now, and how difficult or disruptive remediation genuinely would be. A lower-CVSS finding on a critical, exposed system with an active known exploit can genuinely warrant more urgent attention than a higher-CVSS finding buried deep in an isolated internal system, which is exactly the kind of prioritization a CVSS-only ranking misses entirely by design, since it was never meant to capture organization-specific context in the first place.",
    lookFor: [
      "correctly explains CVSS measures generic severity, not organization-specific risk",
      "proposes layering real context (exposure, data sensitivity, active exploitation) on top",
      "gives a concrete example of CVSS-only ranking getting the real priority wrong",
    ],
    lesson: { academy: "security", technology: "pen-testing", section: "intermediate" },
  },
  {
    id: "security-engineer-pen-testing-004",
    role: "security-engineer",
    topic: "pen-testing",
    level: "senior",
    question: "An organization only runs penetration tests once a year, right before a compliance audit, and otherwise has no ongoing security testing. What's the real gap this creates, and how would you make the case for changing it?",
    answer:
      "An annual test gives a snapshot of security posture at one specific point in time, but systems, configurations, and the threat landscape all keep changing continuously in between — a new deployment introducing a fresh vulnerability three months after the annual test has eleven months to be exploited before the next scheduled test would even have a chance of finding it, assuming it's still present and in scope by then. Testing timed specifically around a compliance audit also creates a subtle incentive problem: the goal quietly shifts toward passing the audit rather than genuinely improving security continuously, which are related but not identical goals, and an organization optimizing for the former can end up with real gaps the audit's specific checklist simply doesn't happen to cover. Making the case for more continuous testing works better grounded in the organization's own change rate than in abstract best-practice language: if deployments, infrastructure changes, or new features ship continuously throughout the year, security validation covering only one day a year is structurally mismatched to how fast the actual attack surface changes — continuous or more frequent testing (automated scanning between full tests, testing tied to major releases rather than only a fixed calendar date) closes that gap directly rather than leaving it for eleven months at a time.",
    lookFor: [
      "correctly explains the point-in-time snapshot limitation of annual-only testing",
      "identifies the compliance-driven incentive problem (passing the audit versus real security)",
      "grounds the case for change in the organization's actual rate of system change",
    ],
    lesson: { academy: "security", technology: "pen-testing", section: "advanced" },
  },
  {
    id: "security-engineer-pen-testing-005",
    role: "security-engineer",
    topic: "pen-testing",
    level: "senior",
    question: "A red team exercise successfully compromises a critical system in a way the blue team's detection tools never flagged at all. How would you structure the follow-up to turn this into a lasting improvement rather than a one-time embarrassing finding?",
    answer:
      "Treating this purely as a pass/fail finding against the blue team risks the wrong lesson — a red team exercise's goal isn't scoring the defenders, it's finding real detection gaps while no real attacker is exploiting them, which is exactly what happened here and should count as a valuable outcome, not a failure to be defensive about. A structured follow-up starts with a detailed technical walkthrough — the red team showing which techniques were used and where detection should have triggered but didn't — so the blue team can trace precisely why each expected point was missed (a genuinely missing rule, a misconfigured one, an uncollected log source). From there, each gap gets a concrete owner and a fix, and critically, the fix gets re-tested against the same technique afterward to confirm the gap is genuinely closed, not just assumed fixed because a rule was written. Running this on a recurring basis, tracking how many previously-successful techniques are caught on repeat, turns the program into a measured improvement loop instead of one memorable incident everyone eventually stops discussing.",
    lookFor: [
      "frames the red team success as a valuable finding, not a blue-team failure to be defensive about",
      "proposes a detailed technical walkthrough to find the specific reason each detection point failed",
      "proposes re-testing fixes and running this as a recurring, measured improvement loop",
    ],
    lesson: { academy: "security", technology: "pen-testing", section: "advanced" },
  },

  // ───────────────────────── cloud-security (5: 2 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "security-engineer-cloud-security-001",
    role: "security-engineer",
    topic: "cloud-security",
    level: "fresher",
    question: "What does the cloud shared responsibility model divide between a cloud provider and its customer, and where do most real cloud security incidents happen as a result?",
    answer:
      "The shared responsibility model splits security obligations based on what each party genuinely controls: the cloud provider is responsible for the security of the underlying infrastructure — physical data centers, the host hardware, the virtualization layer, and in managed services, often the underlying operating system — while the customer is responsible for security in how they configure and use that infrastructure — access control settings, data encryption choices, network configuration, and which services are exposed publicly. Most real cloud security incidents trace back to the customer's side of that line, not the provider's — a misconfigured storage bucket left publicly accessible, overly broad identity and access management permissions, an exposed database with no authentication required — because cloud providers generally secure their own infrastructure layer well, and the customer-controlled configuration layer is where human error and oversight most commonly introduce real risk. This is exactly why 'the cloud provider handles security' is a dangerous misunderstanding of what the model really divides between the two parties.",
    lookFor: [
      "correctly explains the provider/customer split based on what each genuinely controls",
      "correctly identifies customer misconfiguration as where most real incidents originate",
      "corrects the 'the provider handles security' misconception directly",
    ],
    lesson: { academy: "security", technology: "cloud-security", section: "fundamentals" },
  },
  {
    id: "security-engineer-cloud-security-002",
    role: "security-engineer",
    topic: "cloud-security",
    level: "fresher",
    question: "What's the principle of least privilege, and why does a cloud IAM role with wildcard (`*`) permissions attached 'just to get something working' represent a real, lingering risk?",
    answer:
      "Least privilege means granting an identity (a user, a service, an application) only the specific permissions it genuinely needs to do its job, and nothing beyond that — no broader access just in case it might be useful later. A wildcard permission granted temporarily to unblock development quickly is a common real pattern, but it tends to linger far longer than intended, since once something works, there's rarely a forcing function that comes back later to narrow the permission down to only what's genuinely used — the task that was blocking progress is done, and tightening the permission afterward competes with new priorities and usually loses. The lingering risk is concrete: if that identity (or its credentials) is ever compromised, the attacker inherits whatever broad access was granted, not just what the identity's real job actually required — a wildcard permission on a service account turns what should have been a narrow, contained compromise into a much broader one, purely because the permission was never revisited after the initial reason for granting it was resolved.",
    lookFor: [
      "correctly defines least privilege",
      "explains why temporary wildcard grants tend to become permanent in practice",
      "explains the concrete compromise-amplification risk this creates",
    ],
    lesson: { academy: "security", technology: "cloud-security", section: "fundamentals" },
  },
  {
    id: "security-engineer-cloud-security-003",
    role: "security-engineer",
    topic: "cloud-security",
    level: "mid",
    question: "What does a Cloud Security Posture Management (CSPM) tool check for, and why does an organization with dozens of cloud accounts need something like it rather than relying on manual review?",
    answer:
      "A CSPM tool continuously scans cloud environment configuration against known security best practices and compliance baselines — flagging publicly exposed storage, overly permissive IAM policies, unencrypted data stores, disabled logging, and similar misconfigurations — across potentially many accounts, regions, and services simultaneously, surfacing a prioritized list of findings rather than requiring someone to manually inspect every resource's configuration individually. Manual review doesn't scale to dozens of accounts for a fairly direct reason: the sheer combinatorial surface area of resources, settings, and permissions across that many accounts grows far faster than any reasonably-sized team's manual review capacity, and cloud configurations change continuously as teams deploy new resources — a manual review captures one point in time and is stale again almost immediately. Continuous, automated scanning is what keeps pace with that rate of change, catching a newly-introduced misconfiguration within hours or days of it appearing rather than at the next scheduled manual audit, which could be months away.",
    lookFor: [
      "correctly describes what a CSPM tool checks for",
      "explains why manual review doesn't scale to this combinatorial surface area",
      "explains the continuous-change problem that makes automated, ongoing scanning necessary",
    ],
    lesson: { academy: "security", technology: "cloud-security", section: "intermediate" },
  },
  {
    id: "security-engineer-cloud-security-004",
    role: "security-engineer",
    topic: "cloud-security",
    level: "mid",
    question: "A team stores application secrets (API keys, database passwords) directly in environment variables set through the cloud console UI, with no secrets manager in use. What's the real risk in this, beyond general best-practice advice?",
    answer:
      "Secrets set as plain environment variables through a console UI typically have no built-in rotation mechanism, no granular access auditing of who viewed or used them, and often end up visible in multiple places over time — deployment logs, a CI/CD pipeline's configuration, a screen-share during a debugging session — each of which is a real place a secret can leak that a dedicated secrets manager is specifically designed to avoid. A proper secrets manager provides automated rotation (reducing how long a leaked secret remains valid if it's ever exposed), fine-grained access control and audit logging (knowing exactly which service or person retrieved a given secret and when), and injects secrets at runtime without them sitting as plain, persistently-visible configuration anywhere — closing off a meaningfully larger set of accidental-exposure paths than a plain environment variable ever had a chance of closing. The real risk isn't abstract 'best practice violated' — it's a longer exposure window if a secret leaks, with fewer reliable ways to even know a leak happened, and a harder, more disruptive rotation process once it's finally discovered.",
    lookFor: [
      "names concrete leak paths plain environment variables create (logs, CI/CD config, screen-shares)",
      "explains what a secrets manager concretely adds (rotation, audit logging, runtime injection)",
      "grounds the risk in real exposure-window and detection consequences, not abstract best practice",
    ],
    lesson: { academy: "security", technology: "cloud-security", section: "intermediate" },
  },
  {
    id: "security-engineer-cloud-security-005",
    role: "security-engineer",
    topic: "cloud-security",
    level: "senior",
    question: "An organization adopts multi-cloud (running workloads across two different cloud providers) partly for security resilience, expecting that a compromise in one provider can't affect the other. Is that assumption sound, and what's a more realistic security posture for multi-cloud?",
    answer:
      "The assumption is only partly sound — a genuine compromise of one provider's underlying infrastructure wouldn't directly give an attacker access to a workload running on a completely separate provider's infrastructure, which is a real, if narrow, isolation benefit. What the assumption misses is that most real breaches don't happen through compromising a cloud provider's infrastructure at all — they happen through the customer's own configuration, identity, and credential management, and if the same organization reuses similar identity providers, similar IAM patterns, or genuinely shared credentials and secrets across both clouds, a compromise of the shared identity layer or shared secret can affect both providers simultaneously regardless of how separate the underlying infrastructure is. A more realistic posture treats each cloud's configuration, identity boundaries, and secrets as genuinely independent — not sharing credentials across providers, maintaining separate monitoring and detection coverage tuned to each provider's specific risk patterns rather than assuming one unified security approach covers both equally well — while also accepting that multi-cloud meaningfully increases total operational complexity and attack surface in its own right, which is a real cost that has to be weighed against whatever resilience benefit it's actually providing for this organization's specific risk profile.",
    lookFor: [
      "correctly identifies the narrow, real isolation benefit multi-cloud does provide",
      "correctly identifies shared identity/credentials as the thing that undermines the isolation assumption",
      "names the real complexity/attack-surface cost multi-cloud adds, not just its benefit",
    ],
    lesson: { academy: "security", technology: "cloud-security", section: "advanced" },
  },

  // ───────────────────────── ai-security (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "security-engineer-ai-security-001",
    role: "security-engineer",
    topic: "ai-security",
    level: "fresher",
    question: "What is prompt injection, and why doesn't traditional input sanitization close it off the way it closes off SQL injection?",
    answer:
      "Prompt injection is an attempt to override an LLM's intended instructions using crafted input, exploiting the fact that a model has no structural boundary separating a developer's trusted instructions from untrusted text arriving later in the same context — the system prompt, user input, and any retrieved content all look like the same kind of thing to the model: just more text. SQL injection has a cleaner fix available because a database engine can reliably distinguish code from data through parameterization, closing the gap almost completely. An LLM has no equivalent syntactic marker reliably separating 'this is an instruction to follow' from 'this is just data to process,' which is why sanitizing input — stripping or escaping suspicious characters, the SQL-injection playbook — doesn't close prompt injection the same way, since the attack doesn't rely on a parsing trick, it relies on the model's fundamental inability to distinguish instruction from data in the first place.",
    lookFor: [
      "correctly explains the collapsed instruction/data boundary as the root cause",
      "correctly explains why SQL's parameterization fix doesn't have an LLM equivalent",
      "doesn't claim input sanitization is a complete fix",
    ],
    lesson: { academy: "security", technology: "ai-security", section: "fundamentals" },
  },
  {
    id: "security-engineer-ai-security-002",
    role: "security-engineer",
    topic: "ai-security",
    level: "mid",
    question: "An internal chatbot built on an LLM has read access to a company's internal documents and a tool that can send emails. What's the realistic worst-case risk this combination creates, and how would you scope it down?",
    answer:
      "The combination of broad read access to potentially sensitive internal data and an outbound-capable tool is a textbook data exfiltration setup: a successful prompt injection — hidden in a document the chatbot is asked to summarize, for instance — could instruct the bot to email sensitive content to an attacker-controlled address, and this can happen without the visible chat response ever looking obviously wrong, since the exfiltration happens through the tool call itself, not the displayed text. Scoping this down means applying least privilege at the tool level specifically: if the chatbot's actual job is answering questions about internal documents, it likely doesn't need an email-sending capability at all, and removing that tool closes the exfiltration path entirely regardless of how convincing a future injection attempt might be. Where an email capability is genuinely needed for some legitimate function, scoping it narrowly (restricting which addresses it can send to, requiring human confirmation before any email genuinely sends) limits the damage a successful injection could cause without eliminating the chatbot's legitimate functionality.",
    lookFor: [
      "correctly identifies the realistic exfiltration risk from this specific tool combination",
      "proposes removing the unnecessary tool as the strongest fix, not just monitoring it",
      "proposes scoped alternatives (restricted recipients, human confirmation) where the tool is genuinely needed",
    ],
    lesson: { academy: "security", technology: "ai-security", section: "intermediate" },
  },
  {
    id: "security-engineer-ai-security-003",
    role: "security-engineer",
    topic: "ai-security",
    level: "mid",
    question: "What does 'excessive agency' mean as an AI security risk, and why does it exist as a risk the moment an overprovisioned tool is connected, regardless of whether the AI system has misused it yet?",
    answer:
      "Excessive agency describes an AI system granted more capability than its actual task genuinely requires — an agent with delete or write access when its real job only ever needs to read, for instance. This is treated as a risk from the moment that overprovisioned connection exists, not from the moment it's first misused, because the capability itself is what creates the exposure: a vulnerability doesn't need to have been exploited yet to be a real weakness worth fixing, and waiting for a real misuse incident before scoping down unnecessary access means accepting the full risk window in the meantime for no real benefit, since the excess capability likely wasn't needed in the first place. Treating this as a design-time problem to fix before deployment — auditing what an AI system can really do against what its task genuinely requires, and removing the gap — is the correct posture, rather than treating it as acceptable until something goes wrong and only then responding.",
    lookFor: [
      "correctly defines excessive agency as capability beyond genuine task need",
      "correctly explains why the risk exists from the moment of overprovisioning, not from first misuse",
      "frames this as a design-time fix, not a wait-and-respond posture",
    ],
    lesson: { academy: "security", technology: "ai-security", section: "intermediate" },
  },
  {
    id: "security-engineer-ai-security-004",
    role: "security-engineer",
    topic: "ai-security",
    level: "senior",
    question: "Your organization wants to deploy an AI agent with access to multiple internal tools, reviewed by a human before any consequential action executes. What would you want verified before trusting that human-review gate as a sufficient control on its own?",
    answer:
      "A human review gate degrades specifically under volume and repetition — if the agent proposes many actions and most of them are routine and harmless, the human reviewer's attention naturally drifts toward quick approval, which is exactly the condition under which a genuinely malicious or mistaken proposed action is most likely to slip through unnoticed, since the reviewer has been trained by repetition to approve quickly rather than scrutinize carefully. Verifying the review gate is genuinely effective, not just procedurally present, means checking the actual volume of approvals a reviewer handles per session (a reviewer approving dozens of actions per hour isn't meaningfully scrutinizing each one), and whether the interface surfaces enough real context for a genuinely informed decision rather than a one-line summary that invites a reflexive approve. Beyond the human gate itself, layering independent controls — tool-level scoping limiting what the agent can even propose in the first place, logging and after-the-fact audit of what was approved, anomaly detection on approval patterns themselves — means the system doesn't rest its entire safety case on one human's sustained attention never lapsing, which is a fragile assumption at any real operational scale.",
    lookFor: [
      "correctly explains why review quality degrades under volume and repetition",
      "proposes concretely checking review volume/context, not just the gate's existence",
      "proposes additional independent layers rather than relying solely on the human gate",
    ],
    lesson: { academy: "security", technology: "ai-security", section: "interview" },
  },

  // ───────────────────────── ai-era (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "security-engineer-ai-era-001",
    role: "security-engineer",
    topic: "ai-era",
    level: "fresher",
    question: "An AI assistant generates a firewall rule or IAM policy for you from a plain-English request. What should you check before applying it?",
    answer:
      "A generated rule that looks syntactically correct and matches the general shape of what was asked for can still be meaningfully wrong in security-relevant ways that aren't obvious from a quick glance — an overly broad source range on a firewall rule, a wildcard permission where a specific one would have sufficed, or a rule that technically achieves the stated goal while also permitting far more than intended as a side effect. The habit worth building is reading the generated policy the same way you'd review a colleague's proposed change: checking exactly what's being permitted or denied, confirming the scope matches the real intent rather than a broader convenient default, and testing it against both the case it's meant to allow and a case it's meant to deny, rather than just confirming it doesn't throw an error when applied. Treating a security-relevant AI suggestion as a draft needing the same scrutiny as a hand-written one, not as a trusted final answer because it came from a tool, catches this category of subtle over-permissioning before it becomes a real exposure.",
    lookFor: [
      "names a concrete category of subtle security mistake AI-generated rules can have",
      "proposes checking both the allow and deny cases, not just that it doesn't error",
      "frames generated security rules as needing the same scrutiny as hand-written ones",
    ],
    lesson: { academy: "security", technology: "cloud-security", section: "fundamentals" },
  },
  {
    id: "security-engineer-ai-era-002",
    role: "security-engineer",
    topic: "ai-era",
    level: "mid",
    question: "A teammate pastes a snippet of a real alert, including some log data, into a public AI chat tool to get help understanding what it means. What's the real risk here, and how would you address it on your team?",
    answer:
      "Log data and alert details from a real security incident often contain more than the alert itself — internal hostnames, IP addressing schemes, usernames, sometimes fragments of the actual malicious payload or indicator of compromise being investigated — information that, once pasted into a public tool with no data-handling agreement in place, leaves the organization's control with no way to know how it's retained or who might see it in aggregate later. This is a particularly sensitive case because during an active investigation, the details being shared are often exactly the information a real attacker would benefit from knowing was being observed or how it was detected. Addressing this on a team means establishing a clear, simple rule — redact or replace specific identifying details (real hostnames, real IPs, real usernames) with clearly fake placeholders before pasting anything into a public tool — which in practice rarely changes whether the tool can still help explain the alert's general meaning, since the analytical question usually doesn't depend on the specific real values involved.",
    lookFor: [
      "identifies concrete sensitive content real alerts/logs can contain beyond the obvious",
      "explains why this matters especially during an active investigation",
      "proposes a clear, practical redaction rule rather than banning the tool outright",
    ],
    lesson: { academy: "security", technology: "security-fundamentals", section: "intermediate" },
  },
  {
    id: "security-engineer-ai-era-003",
    role: "security-engineer",
    topic: "ai-era",
    level: "mid",
    question: "Your SOC starts using an AI tool to auto-triage incoming alerts and suggest whether each is a true or false positive. What would you want validated before trusting its suggestions at face value?",
    answer:
      "The tool's suggestions are only as good as whatever it learned to recognize as 'normal' or 'malicious,' and that learned judgment can be wrong in ways that aren't obvious from the suggestions alone — it might consistently misjudge a specific category of alert (a legitimate but unusual internal tool's traffic pattern it's never seen enough of to recognize as benign) or, more concerning, it might have a systematic blind spot for a genuinely novel attack pattern that doesn't resemble anything in whatever it learned from. Validating this before trusting it at face value means running the tool's suggestions alongside full human review for a meaningful period first, specifically checking its false-negative rate on real or injected test incidents, not just its overall accuracy — a tool that's broadly accurate on routine alerts but occasionally misses a genuinely serious one in a way nobody catches because they trusted the suggestion is a worse outcome than a tool that's less convenient but more consistently escalates anything uncertain. Keeping a human reviewing a meaningful sample of its 'false positive, no action needed' calls specifically — the category where a wrong call is most costly and least visible — rather than only reviewing what it flagged as concerning, is what actually catches this risk before it causes real harm.",
    lookFor: [
      "correctly identifies the tool's judgment can be systematically wrong in non-obvious ways",
      "proposes measuring false-negative rate specifically, not just overall accuracy",
      "proposes specifically auditing the 'no action needed' calls, where a wrong call is most costly",
    ],
    lesson: { academy: "security", technology: "siem", section: "intermediate" },
  },
  {
    id: "security-engineer-ai-era-004",
    role: "security-engineer",
    topic: "ai-era",
    level: "senior",
    question: "Your organization is considering an AI agent that can autonomously respond to certain detected threats — isolating a host, disabling an account — without waiting for human approval, to reduce response time. What would you want in place before trusting it to act autonomously?",
    answer:
      "Autonomous response trades response speed for a different kind of risk: a false positive that would have been caught by a human reviewer now takes a real, consequential action immediately — isolating a legitimate production host or disabling a real employee's account — with no human in the loop to catch the mistake before it happens, which means the cost of the tool's own error rate changes from 'an alert that gets dismissed' to 'a real operational disruption,' a meaningfully different risk profile than a tool that only recommends. The first thing to validate is the tool's real false-positive rate on this organization's own traffic patterns, specifically for the categories of action it's allowed to take autonomously, not a generic claimed accuracy figure — a high false-positive rate on exactly the trigger condition for an irreversible action is a much bigger problem than the same rate on a low-stakes alert. Scoping autonomy carefully — starting with only the lowest-risk, most reversible actions (temporarily isolating a host is more reversible than permanently disabling an account), requiring a rapid but still-present human confirmation for higher-stakes actions initially, and maintaining full logging and an easy rollback path for every autonomous action taken — builds trust incrementally rather than granting full autonomy on day one based on a vendor's accuracy claim alone.",
    lookFor: [
      "correctly explains how autonomous response changes the cost of a false positive",
      "proposes validating false-positive rate on this organization's own data for the specific autonomous actions",
      "proposes incremental, reversibility-based scoping of autonomy rather than granting it fully upfront",
    ],
    lesson: { academy: "security", technology: "incident-response", section: "advanced" },
  },
];
