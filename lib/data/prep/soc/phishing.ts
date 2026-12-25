// SOC workbook: phishing and email. Defender side only: how to read,
// triage and respond to suspicious email. No phishing kits or lures.
import type { PrepSection } from "../types";
import { S, buildTask, checked, note, qa } from "./sources";

export const phishing: PrepSection = {
  slug: "phishing",
  title: "Phishing and email",
  intro: "Most intrusions still start with an email. How to read headers, what SPF, DKIM and DMARC prove (and don't), and the playbook from \"a user reported this\" to \"every copy is gone\".",
  items: [
    qa("pe01", { level: "Basic", title: "How does phishing reach the SOC?", tags: ["phishing"],
      answer: "Three ways: a **user reports** it (the report button, or a forward to a security mailbox), the **mail gateway** flags or quarantines it, or a **later alert** leads back to it (an Office program starting a shell, a sign-in from abroad after someone entered their password on a fake page). The third is the worst case, so a SOC values user reports: thank every reporter, even for a false alarm, or they stop reporting. ATT&CK groups phishing as T1566 (.001 attachment, .002 link)." }),
    note("pe02", { level: "Intermediate", title: "SPF, DKIM and DMARC: what each one proves", tags: ["spf", "dkim", "dmarc"], sources: [S.spf, S.dkim, S.dmarc, S.dmarcOld], volatile: true,
      v: checked("RFC titles, dates and status, SPF result names, DMARC policy values and the obsoleting of RFC 7489 by RFC 9989, 9990 and 9991 read on rfc-editor.org on 2026-12-25."),
      body: [
        { table: { columns: ["Check", "Proves", "Does not prove"], rows: [
          ["SPF (RFC 7208)", "The sending server's address is allowed by the domain in the envelope sender (Return-Path)", "Anything about the From address people see"],
          ["DKIM (RFC 6376)", "The domain in the signature (d=) signed these headers and body, unchanged since", "That the signing domain is the one in From"],
          ["DMARC (RFC 9989)", "The visible From domain **aligns** with a domain that passed SPF or DKIM; tells receivers what to do on failure", "That the sender is honest: a look-alike domain can pass all three"],
        ] } },
        { md: "SPF results are none, neutral, pass, fail, softfail, temperror and permerror. A DMARC policy (`p=`) is **none** (monitor only), **quarantine** (treat as suspicious) or **reject**. DMARC's specification changed in **May 2026**: RFC 9989 (with RFC 9990 for aggregate reports and RFC 9991 for failure reports) obsoletes RFC 7489, and the old `pct` tag is no longer part of the policy record. Many articles still cite RFC 7489; cite RFC 9989 now." },
      ] }),
    buildTask("pe03", { level: "Intermediate", title: "Header verdicts for three emails", tags: ["headers", "email"],
      task: "From `email_headers.txt`, print for each message: the subject, the From, Return-Path and Reply-To domains, the SPF, DKIM and DMARC results from Authentication-Results, and the first external relay address.",
      why: "Message 2 fails SPF and DMARC and its Return-Path and Reply-To point at another domain: a spoof of the company's own domain. Message 3 passes everything, from a look-alike domain, with a macro-enabled attachment. Both need action; only one is caught by authentication." }),
    qa("pe04", { level: "Intermediate", title: "Message 3 passed SPF, DKIM and DMARC. Why is it still phishing?", tags: ["look-alike"],
      answer: "Because authentication proves the message really came from **corp.example.net**, and the company's domain is **corp.example.com**. The attacker owns the look-alike domain and set up SPF, DKIM and DMARC for it properly. What gives it away: a domain one word away from the real one, a first-time sender, a subject pushing urgency, and a **.docm** attachment (a Word document that can contain macros) with an instruction to \"enable editing\". Response: quarantine every copy, block the domain, ask the mail team for a look-alike-domain alert, and check whether anyone opened the attachment ([en12](/prep/soc/endpoint-network) shows what happens if they do)." }),
    qa("pe05", { level: "Intermediate", title: "How do you read Received headers and Authentication-Results?", tags: ["headers"], sources: [S.authResults], volatile: true,
      answer: "**Received** lines are added by each mail server on the way, newest at the **top**, so read them **bottom-up** to follow the message from the sender to you; the first one added by your own organisation's servers is the last one you can fully trust, and the address it records is the real sending server. **Authentication-Results** (RFC 8601, *Message Header Field for Indicating Message Authentication Status*) is added by your receiving server and summarises SPF, DKIM and DMARC as it saw them. Trust only the one added by your own server: an attacker can write a fake Authentication-Results header into the message before sending it.",
      v: checked("RFC 8601 title and status read on rfc-editor.org on 2026-12-25.") }),
    note("pe06", { level: "Intermediate", title: "Phishing playbook: from report to cleanup", tags: ["playbook"],
      body: [
        { table: { columns: ["Step", "Action"], rows: [
          ["1. Acknowledge", "Thank the reporter; tell them not to click or forward it further"],
          ["2. Analyse", "Headers ([pe03](/prep/soc/phishing)), sender domain age and reputation, links and attachment hashes against intel"],
          ["3. Scope", "Search all mailboxes for the same sender, subject or attachment hash: who else got it?"],
          ["4. Contain", "Remove every copy (the mail platform's search-and-purge), block the sender domain, links and hashes"],
          ["5. Check impact", "Proxy logs: who clicked? Sign-in logs: any odd sign-in after? EDR: did any attachment run?"],
          ["6. Respond per user", "Clicked and typed a password: reset it, revoke sessions, check MFA methods and mailbox rules ([pe09](/prep/soc/phishing))"],
          ["7. Close", "Note the numbers (received, clicked, compromised), feed indicators to intel, tell users if it was widespread"],
        ] } },
      ] }),
    qa("pe07", { level: "Intermediate", title: "How do you analyse a suspicious attachment or link safely?", tags: ["analysis", "safety"],
      answer: "Never on your own workstation. Start with what needs no opening: the **hash** of the attachment against intel, the **domain** of the link (age, reputation, look-alike), the **file type** (a .docm, an archive with a script inside, a shortcut file). If your company provides an approved **sandbox** or detonation service, submit it there, following its policy on confidential documents. Record what you did. If you are unsure, escalate: a careless click by an analyst is still a click." }),
    qa("pe08", { level: "Intermediate", title: "Business email compromise: what does it look like?", tags: ["bec"],
      answer: "No malware, just a convincing request: \"please change the bank account for our next invoice\", \"buy gift cards for a client today\". It arrives from a look-alike domain, a free mailbox using an executive's name, or a **real** supplier or colleague mailbox that was taken over. Signs: a Reply-To that differs from From, urgency and secrecy, a new payment detail, and in the compromised mailbox itself new **inbox rules** that hide replies. Response: confirm by phone on a number you already had, stop the payment, check the mailbox for rules and odd sign-ins, and tell finance. The control that works best is a process rule: no payment change without a call-back." }),
    qa("pe09", { level: "Intermediate", title: "A user clicked and typed their password. Your steps?", tags: ["credential-phishing", "response"], sources: [S.signinLogs],
      answer: "Act fast, in this order: (1) **reset the password** and **revoke all sessions and refresh tokens** (a reset alone may leave sessions alive); (2) check the **sign-in logs** since the click for new addresses, countries or devices, successful or not; (3) check **MFA methods**: was a new phone or authenticator added?; (4) check **mailbox rules** and forwarding; (5) check what the account could reach and whether anything was downloaded or shared; (6) look for the same link in other mailboxes and proxy logs. Thank the user for telling you quickly: that speed is what makes this a small incident." }),
    qa("pe10", { level: "Basic", title: "How would you measure whether phishing defences work?", tags: ["metrics", "awareness"],
      answer: "Measure the **reporting rate** and **time to first report** (the first report starts the cleanup), not just the click rate. Add: share of malicious mail stopped at the gateway, time from first report to all copies purged, and the number of credential resets after phishing. A company where many people click but someone reports within five minutes is safer than one with fewer clicks and no reports." }),
  ],
};
