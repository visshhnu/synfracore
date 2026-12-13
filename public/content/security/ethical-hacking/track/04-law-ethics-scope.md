# Module 4 — Law, Ethics, Scope and Rules of Engagement

> The only technical difference between a criminal intrusion and a professional penetration test is a piece of paper: written permission from someone who has the right to give it.

## Goal

By the end of this module you can:

- explain what India's Information Technology Act, 2000 says in Sections 43 and 66, and why they matter to anyone learning security;
- describe what written authorisation must contain before any test;
- define scope and rules of engagement, and write a simple version for your own lab;
- explain responsible disclosure and what to do if you find a weakness by accident.

**Before you start:** Modules 1–3. This module has no commands. The [Penetration Testing overview](/academies/security/pen-testing/overview) and its [FAQ](/academies/security/pen-testing/faq) show where this fits in a real engagement.

:::warning Not legal advice
This module explains the law in plain English for learners. It is not legal advice. For a real engagement or a real dispute, read the official text and speak to a qualified lawyer.
:::

## Why the law comes before the tools

:::simple
Breaking into a computer system without permission is against the law, even if you meant no harm, even if you didn't damage anything, and even if the system was badly protected. Permission is what makes security testing legal.
:::

**Analogy.** A locksmith who opens your front door because you hired them is doing a job. A locksmith who opens a stranger's door "just to show it was weak" has committed an offence — the skill is the same, the permission is not. Security testing works exactly the same way.

Three ideas follow from this:

1. **Intent is not a defence.** "I was only testing" or "I was going to tell them" does not make unauthorised access legal.
2. **Weak security is not permission.** A default password or an unlocked page does not invite you in.
3. **Permission must come from someone entitled to give it** — the owner of the system or a person in charge of it, not a friend who works there.

## India's IT Act, 2000 — Sections 43 and 66

The Information Technology Act, 2000 is India's main law on computer misuse. The two sections every security learner in India should know are **Section 43** and **Section 66**. What follows is a plain-English summary of the official text published on India Code (source at the end of this section).

### Section 43 — "Penalty and compensation for damage to computer, computer system, etc."

Section 43 applies when a person does any of the listed acts **without permission of the owner or any other person who is in charge of** the computer, computer system or computer network. In summary, the listed acts are:

| Clause | In plain English |
|---|---|
| (a) | Accessing, or getting access to, the computer, system, network or computer resource |
| (b) | Downloading, copying or extracting data or information from it, including from removable storage |
| (c) | Introducing a computer contaminant or computer virus |
| (d) | Damaging the computer, system, network, data, database or programs |
| (e) | Disrupting the computer, system or network |
| (f) | Denying access to a person who is authorised to use it |
| (g) | Helping someone else get access in breach of the Act, rules or regulations |
| (h) | Charging services used by one person to another person's account by tampering with a system |
| (i) | Destroying, deleting or altering information in a computer resource, or reducing its value or usefulness |
| (j) | Stealing, concealing, destroying or altering computer source code with an intention to cause damage |

**The consequence under Section 43:** the person is **liable to pay damages by way of compensation** to the person affected. This is a civil liability — it is about compensating the victim.

Notice clause (a): simply **accessing** a system without permission is on the list. Nothing needs to be damaged or copied.

### Section 66 — "Computer related offences"

Section 66 makes the same acts a **criminal offence** when they are done **dishonestly or fraudulently**. If a person dishonestly or fraudulently does any act referred to in Section 43, the punishment can be **imprisonment for up to three years, or a fine of up to five lakh rupees, or both**.

### How the two fit together

```flow
{
  "title": "Sections 43 and 66 of the IT Act, 2000 (plain-English summary)",
  "layout": "stack",
  "steps": [
    { "label": "An act listed in Section 43, done without permission", "sublabel": "Access, copying data, introducing a virus, damage, disruption, denial of access and the other clauses", "color": "amber" },
    { "label": "Section 43: liable to pay compensation", "sublabel": "Civil liability to the person affected", "color": "purple" },
    { "label": "Done dishonestly or fraudulently? → Section 66", "sublabel": "Criminal offence: up to 3 years' imprisonment, or a fine up to ₹5 lakh, or both", "color": "red" }
  ]
}
```

The thread running through both sections is **permission**. Written authorisation from the owner or the person in charge is what keeps a security test outside them.

### Other sections you will hear about

The same Act contains further offences that security learners should recognise by name, for example **66C** (identity theft), **66D** (cheating by personation using a computer resource), **66E** (violation of privacy) and **66F** (cyber terrorism), and **43A** (compensation when a company that handles sensitive personal data fails to protect it). Read the official text for each before relying on it.

**Section 43A and the DPDP Act.** Section 44(2)(a) of the Digital Personal Data Protection Act, 2023 says "section 43A shall be omitted" from the IT Act. That happens when Section 44(2) comes into force — the DPDP Act lets the government bring different provisions into force on different dates — so check the current status before relying on Section 43A.

### Source

- *The Information Technology Act, 2000* (updated text), India Code, Legislative Department, Ministry of Law and Justice, Government of India — https://www.indiacode.nic.in/bitstream/123456789/13116/1/it_act_2000_updated.pdf (Section 43 on PDF pages 18–19, Section 66 on PDF pages 23–24). Checked on 13 December 2026.
- (needs verification) The footnotes in that PDF record amendments up to 2017. Section 43 was last amended, and Section 66 substituted, by the Information Technology (Amendment) Act, 2008 (Act 10 of 2009, in force from 27 October 2009). Check India Code for any later amendment before relying on these sections.
- *The Digital Personal Data Protection Act, 2023* (No. 22 of 2023), official text published by the Ministry of Electronics and Information Technology — https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf (Section 44(2)(a) omits Section 43A; Section 1(2) allows different commencement dates). Checked on 13 December 2026. The date Section 44(2) comes into force could not be confirmed from an official source on that date — check the current status.

### Other countries

Most countries have a similar law — for example the Computer Misuse Act 1990 in the United Kingdom and the Computer Fraud and Abuse Act in the United States. The principle is the same everywhere: access without authorisation is an offence. If a test involves systems or people in another country, that country's law applies too.

## Ethics: what professionals hold themselves to

The law sets the minimum. Professional ethics go further:

- **Do no harm.** Choose the least disruptive way to prove a finding. Never run anything that could take a production system down unless the client explicitly agreed to it, in writing, with a time window.
- **Confidentiality.** Everything you see during a test — data, passwords, weaknesses — belongs to the client. You don't keep it, share it or talk about it.
- **Honesty.** Report what you found and what you didn't test. Never exaggerate a finding to look impressive, and never hide one to avoid an awkward conversation.
- **Stay in scope.** If something interesting sits just outside scope, you ask first. You don't "just have a quick look".
- **Minimal data.** Prove access with the smallest possible evidence (a screenshot of a file listing, not a copy of the customer database).

## Written authorisation: what it must say

Before any test, the tester holds a signed authorisation (often part of a contract or statement of work). At minimum it states:

| Item | Why it matters |
|---|---|
| **Who authorises** — name, role, organisation, signature, date | Must be someone with authority over the systems |
| **Who tests** — named testers or company | Only the named people are covered |
| **What is in scope** — exact IP ranges, domains, applications, accounts | Anything not listed is out of scope |
| **What is out of scope** — listed explicitly | Removes doubt about shared or third-party systems |
| **When** — start and end dates, allowed hours | Testing outside the window is unauthorised |
| **How** — allowed and forbidden techniques | For example: no denial-of-service, no social engineering unless stated |
| **Third parties** — hosting and cloud providers | Systems hosted by someone else may need that provider's terms or permission too; check the provider's own testing policy |
| **Data handling** — what may be collected, how it is stored and destroyed | Protects the client's data and you |
| **Emergency contacts and stop conditions** | Who to call if something breaks, and when to stop immediately |

**Third-party systems are the classic trap.** A company can authorise testing of its own servers, but not of the shared hosting platform, the payment gateway or the email provider it uses. Those belong to someone else.

## Scope and rules of engagement (RoE)

**Scope** says *what* may be tested. **Rules of engagement** say *how* the test will be run. Below is a simple RoE template for a fictional company. Use it as a pattern, not a legal document.

```text
RULES OF ENGAGEMENT — Example Pvt Ltd (fictional)

Authorised by : Priya Sharma, Head of IT, Example Pvt Ltd (signed 2 Jan)
Testers       : A. Kumar (named individual only)
Window        : 6–10 Jan, 10:00–18:00 IST, weekdays only

IN SCOPE
  - 10.10.10.0/24        (test network)
  - app.lab.example      (staging web application)
  - Two test accounts provided by the client

OUT OF SCOPE
  - Production systems, payment gateway, email provider
  - Any employee's personal device or account
  - Social engineering of staff

ALLOWED
  - Port and service scanning of in-scope hosts
  - Manual and automated web testing of the staging app

NOT ALLOWED
  - Denial-of-service or load testing
  - Changing or deleting data; copying real personal data

STOP AND CALL IMMEDIATELY IF
  - A system becomes slow or unavailable
  - Real personal or financial data is found
  - Evidence of a real, earlier intrusion is found

Emergency contact : IT on-call, +91-00000-00000 (placeholder)
Evidence handling : Encrypted storage; deleted 30 days after the report
```

## Responsible disclosure and bug bounties

Sometimes you find a weakness without an engagement — in a website you use, for example. The safe path is:

1. **Stop.** Don't explore further, don't download data, don't try to "confirm" it more deeply.
2. **Write down** what you saw and when, in plain words.
3. **Find the official channel.** Many organisations publish a vulnerability disclosure policy or a `security.txt` file (a standard file at `/.well-known/security.txt`, defined in RFC 9116) that names a security contact.
4. **Report privately** and give them reasonable time to fix it. Don't publish details while users are still at risk.

**Bug bounty programmes** (run directly by companies or through platforms such as HackerOne and Bugcrowd) give written permission to test — but **only within the programme's published scope and rules**. Testing a domain the programme does not list is not covered, even if it belongs to the same company.

## Three quick cases

| Situation | Right call |
|---|---|
| A friend who works at a company says "go ahead, test our website" | Not enough. Get written authorisation from someone with authority over that system. |
| While testing an in-scope server you find a password file for an out-of-scope system | Stop, don't use it, record it, and report it to your contact. |
| You notice a public page exposing other customers' data while shopping online | Don't collect more. Report it through the company's security contact or disclosure programme. |

:::tip Try it (2 minutes)
Open the vulnerability disclosure or bug bounty policy of any large company you use (search for its name plus "security.txt" or "vulnerability disclosure"). Find the list of in-scope and out-of-scope items. Is anything there that surprises you?
:::

## Lab: authorise your own lab

**Where:** paper or a text file. This lab prepares the paperwork for the home lab you build in Module 5.

1. Write a one-page authorisation for your own home lab: you are both the owner and the tester. List the lab network (10.10.10.0/24) and the lab domain (lab.example) as in scope.
2. List what is out of scope: your home router, family members' devices, your work laptop, and every system outside the lab network.
3. Copy the RoE template above and fill it in for your lab, including stop conditions.
4. Read the scope section of one public bug bounty programme. Write three things it forbids.
5. Write, in your own words, what Sections 43 and 66 of the IT Act cover and what makes the difference between them.

## Detect and fix (the organisation's side)

| What a defender sees | What it might mean | How to fix or reduce it |
|---|---|---|
| Scans or login attempts from an unknown source during no planned test | Unauthorised testing or a real attack | Treat it as an incident; keep a list of approved tester addresses and test windows |
| Researchers report issues by email to random staff, or publicly | No clear reporting channel | Publish a vulnerability disclosure policy and a `security.txt` contact |
| A test contract with vague scope ("test our systems") | Testers may touch third-party or production systems by mistake | Write exact IP ranges, domains, windows, allowed techniques and stop conditions |
| Test evidence stored on testers' laptops indefinitely | Client data at risk long after the test | Agree data handling and deletion dates in the contract |

## Checklist

- ☐ I can explain why permission, not intent or skill, makes testing legal.
- ☐ I can summarise IT Act Section 43 (listed acts without permission → compensation) and Section 66 (done dishonestly or fraudulently → up to 3 years and/or up to ₹5 lakh).
- ☐ I know what written authorisation must contain, including third-party systems.
- ☐ I can tell scope from rules of engagement.
- ☐ I wrote an authorisation and RoE for my own lab.
- ☐ I know the four steps of responsible disclosure.

## Where to go next

- Real engagements: [Penetration Testing overview](/academies/security/pen-testing/overview) and [FAQ](/academies/security/pen-testing/faq).
- Next module: **Module 5 — Setting up a safe home lab**.

Only test systems you own or have written permission to test.
