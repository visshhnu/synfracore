// SOC Analyst & Blue Team workbook (PREP13, 2026-12-25): sources,
// verification helpers and stored outputs.
//
// Blue team only (owner rule): detect, triage, investigate, contain, report.
// No attack tooling, exploit steps, payloads or "how to bypass" content; an
// attack is described by what it looks like in logs and how to respond.
// check:security-safety scans every file of this workbook, its runs and its
// downloads.
//
// Honesty rule (owner, Phase 10, carried forward): every task in runs/build
// is re-run by scripts/test-prep-soc.mjs on every predeploy against the
// downloadable practice files (public/downloads/prep/soc, made by
// scripts/prep/soc-data.mjs from a fixed seed) and must print exactly the
// stored output. Sigma rules in runs/sigma were checked and converted with
// sigma-cli and stored as records with `check`: they are "validated and
// converted", never "run in a SIEM". SPL, KQL and ES|QL queries are
// "Reviewed against <docs page, date>, not executed": no live SIEM, cloud
// account or attack simulation was used. Definitions are never run-verified.
//
// All data is synthetic: documentation IP ranges (192.0.2.0/24,
// 198.51.100.0/24, 203.0.113.0/24, 2001:db8::/32), example.com/.net domains,
// fictional users of the fictional SynfraCore company. No malware: the only
// hash is of a harmless text file the lab creates.
import type { CodeBlock, GlossaryItem, Level, NoteItem, QaItem, Source, TaskItem, Verification } from "../types";
import buildRecords from "./runs/build-records.json";
import sigmaRecords from "./runs/sigma-records.json";

export const CHECKED = "2026-12-25";
/** Security+ and CySA+ facts come from lib/data/certFacts.ts, read on this date. */
export const CERT_FACTS_CHECKED = "2026-12-12";
export const V = { lastChecked: CHECKED };
export const ATTACK = "since v19 (current v20.2)";

export type RunRecord = { sha: string; command: string; output: string; exit: number; engine: string; date: string; check?: string };
const REC = {
  build: buildRecords as Record<string, RunRecord>,
  sigma: sigmaRecords as Record<string, RunRecord>,
};
/** Build tasks written in bash (the rest are Python 3). test-prep-soc checks this list against runs/build/*.sh. */
export const SH_TASKS = ["l03", "l06", "l14"];
/** A usable record: present and exited 0. */
const ok = (r: RunRecord | undefined): r is RunRecord => Boolean(r && r.exit === 0 && r.output.trim());

const s = (label: string, url: string): Source => ({ label, url });
const ms = (label: string, path: string) => s(`Microsoft Learn: ${label}`, `https://learn.microsoft.com/en-us/${path}`);
const ev = (id: string, title: string) => ms(`event ${id}, ${title}`, `previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-${id}`);
const rfc = (n: number, title: string) => s(`RFC ${n}: ${title}`, `https://www.rfc-editor.org/rfc/rfc${n}`);

export const S = {
  // Windows and Entra ID
  e4624: ev("4624", "an account was successfully logged on"),
  e4625: ev("4625", "an account failed to log on"),
  e4688: ev("4688", "a new process has been created"),
  e4720: ev("4720", "a user account was created"),
  e4732: ev("4732", "a member was added to a security-enabled local group"),
  e4740: ev("4740", "a user account was locked out"),
  e1102: ev("1102", "the audit log was cleared"),
  sysmon: ms("Sysmon", "sysinternals/downloads/sysmon"),
  entraErrors: ms("Microsoft Entra authentication and authorization error codes", "entra/identity-platform/reference-error-codes"),
  entraName: ms("Microsoft Entra ID, formerly Azure Active Directory: the new name", "entra/fundamentals/new-name"),
  signinLogs: ms("SigninLogs table reference", "azure/azure-monitor/reference/tables/signinlogs"),
  // Query languages and SIEMs
  kqlSummarize: ms("KQL summarize operator", "kusto/query/summarize-operator"),
  kqlBin: ms("KQL bin() function", "kusto/query/bin-function"),
  deviceProcess: ms("DeviceProcessEvents table (advanced hunting)", "defender-xdr/advanced-hunting-deviceprocessevents-table"),
  defenderXdr: ms("What is Microsoft Defender XDR?", "defender-xdr/microsoft-365-defender"),
  sentinel: ms("What is Microsoft Sentinel?", "azure/sentinel/overview"),
  defenderCloud: ms("What is Microsoft Defender for Cloud?", "azure/defender-for-cloud/defender-for-cloud-introduction"),
  splStats: s("Splunk SPL reference 10.9: stats", "https://help.splunk.com/en/splunk-enterprise/search/spl-search-reference/10.9/search-commands/stats"),
  splTimechart: s("Splunk SPL reference 10.9: timechart", "https://help.splunk.com/en/splunk-enterprise/search/spl-search-reference/10.9/search-commands/timechart"),
  splRex: s("Splunk SPL reference 10.9: rex", "https://help.splunk.com/en/splunk-enterprise/search/spl-search-reference/10.9/search-commands/rex"),
  esql: s("Elastic docs: ES|QL", "https://www.elastic.co/docs/reference/query-languages/esql"),
  esqlStats: s("Elastic docs: ES|QL STATS ... BY", "https://www.elastic.co/docs/reference/query-languages/esql/commands/stats-by"),
  elasticCert: s("Elastic certification", "https://www.elastic.co/training/certification"),
  secops: s("Google Security Operations (Google SecOps) overview", "https://cloud.google.com/chronicle/docs/secops/secops-overview"),
  sigma: s("Sigma docs: rules", "https://sigmahq.io/docs/basics/rules.html"),
  // Cloud
  ctRecord: s("AWS CloudTrail: record contents", "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-record-contents.html"),
  ctHistory: s("AWS CloudTrail: event history", "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events.html"),
  ctStop: s("AWS CloudTrail API: StopLogging", "https://docs.aws.amazon.com/awscloudtrail/latest/APIReference/API_StopLogging.html"),
  k8sAudit: s("Kubernetes docs: auditing", "https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/"),
  // Email
  spf: rfc(7208, "Sender Policy Framework (SPF)"),
  dkim: rfc(6376, "DomainKeys Identified Mail (DKIM) Signatures"),
  dmarc: rfc(9989, "DMARC (May 2026; obsoletes RFC 7489)"),
  dmarcAgg: rfc(9990, "DMARC aggregate reporting"),
  dmarcOld: rfc(7489, "DMARC (2015, now obsolete)"),
  authResults: rfc(8601, "Message header field for indicating message authentication status"),
  // Frameworks and intel
  nist61: s("NIST SP 800-61 Rev. 3 (CSRC)", "https://csrc.nist.gov/pubs/sp/800/61/r3/final"),
  nist61r2: s("NIST SP 800-61 Rev. 2 (withdrawn)", "https://csrc.nist.gov/pubs/sp/800/61/r2/final"),
  csf: s("NIST Cybersecurity Framework FAQs (CSF 2.0 Functions)", "https://www.nist.gov/cyberframework/faqs"),
  attack: s("MITRE ATT&CK", "https://attack.mitre.org/"),
  attackStix: s("MITRE ATT&CK STIX data (GitHub)", "https://github.com/mitre-attack/attack-stix-data"),
  tlp: s("FIRST: Traffic Light Protocol (TLP) 2.0", "https://www.first.org/tlp/"),
  cvss: s("FIRST: CVSS v4.0 specification", "https://www.first.org/cvss/v4-0/specification-document"),
  // Compliance (information, not legal advice)
  certIn: s("CERT-In Directions under section 70B(6), 28 April 2022 (PDF)", "https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf"),
  dpdp: s("PIB: Digital Personal Data Protection Rules, 2025 explainer (PDF, 17 Nov 2025)", "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf"),
  // Certifications
  isc2cc: s("ISC2 CC exam outline", "https://www.isc2.org/certifications/cc/cc-certification-exam-outline"),
  sc200: ms("Microsoft Certified: Security Operations Analyst Associate", "credentials/certifications/security-operations-analyst/"),
  secPlus: s("CompTIA Security+ V8", "https://www.comptia.org/en-us/certifications/security/v8/"),
  cysa: s("CompTIA CySA+ V4", "https://www.comptia.org/en-us/certifications/cybersecurity-analyst/v4/"),
};

/** Read against the cited source on CHECKED, or on the date given. */
export const checked = (method: string, on: string = CHECKED): Verification => ({ status: "source-checked", method, checkedOn: on });
/** Plain teaching content with no changing facts. */
export const plain: Verification = { status: "author-reviewed", method: "Teaching content with no changing facts.", checkedOn: CHECKED };
/** A fact not yet checked against a current source. */
export const unchecked = (what: string): Verification => ({ status: "needs-verification", method: what, checkedOn: CHECKED });

export const code = (lang: string, label: string, text: string): CodeBlock => ({ label, lang, code: text });

type Base = { level: Level; title: string; tags: string[]; sources?: Source[]; why?: string; mistake?: [string, string]; volatile?: boolean };
const base = (id: string, b: Base) => ({
  id, level: b.level, title: b.title, tags: b.tags, sources: b.sources ?? [],
  ...(b.why ? { whyItMatters: b.why } : {}),
  ...(b.mistake ? { mistake: { mistake: b.mistake[0], fix: b.mistake[1] } } : {}),
  ...(b.volatile ? { volatile: V } : {}),
});

// A volatile Q&A shows the date its verification was read.
export const qa = (id: string, b: Base & { answer: string; v?: Verification }): QaItem => ({
  ...base(id, b), ...(b.volatile && b.v ? { volatile: { lastChecked: b.v.checkedOn } } : {}), type: "qa", answer: b.answer, verification: b.v ?? plain,
});
export const note = (id: string, b: Base & { body: NoteItem["body"]; v?: Verification }): NoteItem => ({
  ...base(id, b), ...(b.volatile && b.v ? { volatile: { lastChecked: b.v.checkedOn } } : {}), type: "note", body: b.body, verification: b.v ?? plain,
});
export const glossary = (id: string, b: Base & { terms: GlossaryItem["terms"]; v?: Verification }): GlossaryItem => ({ ...base(id, b), type: "glossary", terms: b.terms, verification: b.v ?? plain });

type TaskArgs = Base & { task: string; tryIn?: string; codeLabel?: string; after?: TaskItem["after"] };

/** A task on the downloadable practice files: re-run on every predeploy. */
export const buildTask = (id: string, b: TaskArgs): TaskItem => {
  const r = REC.build[id];
  const bash = SH_TASKS.includes(id);
  if (!ok(r)) {
    return {
      ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn, solution: [{ label: b.codeLabel ?? "Solution", lang: bash ? "bash" : "python", code: (r as RunRecord | undefined)?.command ?? "" }], after: b.after,
      expected: "No stored run for this task yet.", verification: unchecked("No usable run record for this task."),
    };
  }
  return {
    ...base(id, b), type: "task", task: b.task,
    tryIn: b.tryIn ?? (bash ? "A bash shell (Linux, macOS, WSL or Git Bash) in the folder with the downloaded practice files." : "Python 3 (standard library only) in the folder with the downloaded practice files."),
    solution: [{ label: b.codeLabel ?? (bash ? "Solution (bash: grep, awk, sort)" : "Solution (Python 3)"), lang: bash ? "bash" : "python", code: r.command }], after: b.after,
    output: { label: "Output (re-run on every build)", text: r.output },
    verification: { status: "run-verified", method: "This exact script runs on every build of this site against the downloadable practice files, and its output must match the one shown.", checkedOn: CHECKED },
  };
};

/** A Sigma rule: checked and converted with sigma-cli (record with `check`); never run in a SIEM. */
export const sigmaTask = (id: string, b: TaskArgs): TaskItem => {
  const r = REC.sigma[id];
  if (!ok(r) || !r.check) {
    return {
      ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn, solution: [{ label: "Sigma rule (YAML)", lang: "yaml", code: (r as RunRecord | undefined)?.command ?? "" }], after: b.after,
      expected: "No stored validation for this rule yet.", verification: unchecked("Not validated yet."),
    };
  }
  const kql = /-t kusto/.test(r.check);
  const cli = r.engine.split(" (")[0];
  const headline = kql
    ? `Validated and converted to SPL and KQL (${cli}), not run in a SIEM.`
    : `Validated and converted to SPL (${cli}); Kusto conversion not supported by this backend. Not run in a SIEM.`;
  return {
    ...base(id, b), type: "task", task: b.task,
    tryIn: b.tryIn ?? "sigma-cli on your laptop (`pip install sigma-cli` plus the Splunk and Kusto backends), on a copy of the rule saved under the file name in the check.",
    solution: [{ label: "Sigma rule (YAML)", lang: "yaml", code: r.command }], after: b.after,
    output: { label: `Output of ${cli}: check, then conversion`, text: r.output },
    verification: {
      status: "validated", headline,
      method: `Validated by the SynfraCore team with ${r.engine} on ${r.date}: \`${r.check}\` on this exact rule. The converted queries were not run in any SIEM; field names depend on how your logs are ingested.`,
      checkedOn: r.date,
    },
  };
};

/** SPL, KQL or ES|QL: reviewed against the vendor docs page, never executed (no live SIEM). */
export const queryTask = (id: string, b: Base & { task: string; queries: CodeBlock[]; expected: string; docs: string; engine: string; tryIn?: string; after?: TaskItem["after"] }): TaskItem => ({
  ...base(id, b), type: "task", task: b.task, tryIn: b.tryIn, solution: b.queries, expected: b.expected, after: b.after,
  verification: { status: "code-reviewed", engine: b.engine, method: `Reviewed against ${b.docs}, read ${CHECKED}, not executed.`, checkedOn: CHECKED },
});
