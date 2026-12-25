// SOC Analyst & Blue Team prep workbook (PREP13, 2026-12-25): generates the
// synthetic practice logs in public/downloads/prep/soc/. Deterministic (a
// seeded PRNG): `node scripts/prep/soc-data.mjs` rewrites the files, and
// `npm run test:prep-soc` regenerates them in memory and fails if a
// download differs byte for byte.
//
// Synthetic data only (task rule): IPv4 only from 192.0.2.0/24 (internal),
// 198.51.100.0/24 (known external) and 203.0.113.0/24 (hostile), IPv6 only
// from 2001:db8::/32, domains only example.com / example.net and their
// subdomains, users of the fictional "SynfraCore Retail 07". No real malware
// or live indicators: the one file hash in iocs.csv is the SHA-256 of a
// harmless sentence (LAB_FILE_TEXT) that task ti02 recreates.
//
// One fictional night, Monday 2026-12-14 (IST, UTC+05:30):
//   - 03:12-03:21 IST: SSH password guessing on sc07-web01, then a success.
//   - 01:20 IST anil.r signs in from Pune; 01:52 IST "anil.r" signs in from
//     Frankfurt (impossible travel); 02:03 RDP to SC07-DC01 from the VPN
//     pool; 02:07 new account svc-backup2, 02:08 added to Administrators;
//     02:31 Security log cleared on SC07-FS01; 02:15-03:40 large uploads from
//     SC07-FS01 to files.example.net.
//   - 10:15-12:15 IST: SC07-WS-015 beacons every ~60 s after a Word document
//     started a shell; long TXT lookups under t.example.net.
//   - Benign look-alikes on purpose: meera.k's stale saved password (failed
//     logons + lockout), the approved nightly backup to backup.example.com,
//     and 20 EDR agents offline after a recorded change.
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const OUT_DIR = join(process.cwd(), "public/downloads/prep/soc");
export const LAB_FILE_TEXT = "SynfraCore lab file: harmless text, not malware.\n";

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n, w = 2) => String(n).padStart(w, "0");
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Minutes and seconds from 2026-12-14 00:00 IST -> a Date in UTC. */
const IST0 = Date.UTC(2026, 11, 13, 18, 30, 0); // 2026-12-14 00:00 IST
const at = (sec) => new Date(IST0 + sec * 1000);
const iso = (d) => d.toISOString().replace(/\.\d{3}Z$/, "Z");
/** syslog style local (IST) time, no year, no zone: "Dec 14 03:12:05". */
const syslogIST = (d) => {
  const l = new Date(d.getTime() + 330 * 60000);
  return `${MON[l.getUTCMonth()]} ${String(l.getUTCDate()).padStart(2, " ")} ${pad(l.getUTCHours())}:${pad(l.getUTCMinutes())}:${pad(l.getUTCSeconds())}`;
};
const hms = (h, m, s = 0) => h * 3600 + m * 60 + s;
const csvCell = (v) => { const s = v === undefined || v === null ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const csv = (header, rows) => [header.join(","), ...rows.map((r) => header.map((h) => csvCell(r[h])).join(","))].join("\n") + "\n";
const byTime = (a, b) => (a.t - b.t) || (a.k ?? 0) - (b.k ?? 0);

export const USERS = ["kiran.t", "priya.s", "anil.r", "meera.k", "ravi.n", "divya.p", "arjun.m", "sana.f", "rahul.v", "neha.j", "vikram.b", "asha.d"];
const WS = Object.fromEntries(USERS.map((u, i) => [u, { host: `SC07-WS-${pad(10 + i, 3)}`, ip: `192.0.2.${60 + i}` }]));
const FS01 = { host: "SC07-FS01", ip: "192.0.2.30" };
const DC01 = { host: "SC07-DC01", ip: "192.0.2.10" };
const WEB01 = { host: "sc07-web01", ip: "192.0.2.5" };
const JUMP = "192.0.2.40";
const OFFICE_NAT = "198.51.100.10";

// ---------------------------------------------------------------------------
function authLog(r) {
  const ev = [];
  let pid = 2100;
  const add = (t, msg, k = 0) => ev.push({ t, k, msg });
  // Normal: ops logins by key from the jump host, sudo, and the hourly cron.
  for (let h = 0; h < 24; h++) add(hms(h, 17, 1), `CRON[${4000 + h}]: pam_unix(cron:session): session opened for user root(uid=0) by root(uid=0)`);
  for (let i = 0; i < 18; i++) {
    const t = hms(9 + Math.floor(i / 2), Math.floor(r() * 50), Math.floor(r() * 60));
    const p = pid++;
    add(t, `sshd[${p}]: Accepted publickey for deploy from ${JUMP} port ${40000 + Math.floor(r() * 20000)} ssh2: ED25519 SHA256:lab-ops-key-01`);
    add(t + 1, `sshd[${p}]: pam_unix(sshd:session): session opened for user deploy(uid=1001) by deploy(uid=0)`);
    if (i % 3 === 0) add(t + 40, `sudo:   deploy : TTY=pts/0 ; PWD=/home/deploy ; USER=root ; COMMAND=/usr/bin/systemctl restart nginx`);
  }
  // Password guessing from 203.0.113.45: exactly 500 failures 03:12:05-03:21:20.
  const names = ["admin", "test", "oracle", "ubuntu", "user", "postgres", "git", "ftp", "guest", "support"];
  let t = hms(3, 12, 5);
  for (let i = 0; i < 500; i++) {
    const p = pid++;
    const u = i % 5 === 4 ? "deploy" : names[i % names.length];
    const port = 30000 + Math.floor(r() * 30000);
    add(t, u === "deploy" ? `sshd[${p}]: Failed password for deploy from 203.0.113.45 port ${port} ssh2` : `sshd[${p}]: Failed password for invalid user ${u} from 203.0.113.45 port ${port} ssh2`);
    t += 1 + (i % 9 === 0 ? 1 : 0);
  }
  const ok = pid++;
  add(hms(3, 21, 40), `sshd[${ok}]: Accepted password for deploy from 203.0.113.45 port 51812 ssh2`);
  add(hms(3, 21, 40), `sshd[${ok}]: pam_unix(sshd:session): session opened for user deploy(uid=1001) by deploy(uid=0)`, 1);
  add(hms(3, 23, 2), `sudo:   deploy : TTY=pts/1 ; PWD=/home/deploy ; USER=root ; COMMAND=/usr/sbin/useradd -m -s /bin/bash backup2`);
  add(hms(3, 23, 2), `useradd[${pid++}]: new user: name=backup2, UID=1002, GID=1002, home=/home/backup2, shell=/bin/bash, from=/dev/pts/1`, 1);
  add(hms(3, 24, 10), `sshd[${ok}]: pam_unix(sshd:session): session closed for user deploy`);
  // Slow password spray from 203.0.113.80: 12 users x 3 rounds, 5 minutes apart.
  for (let round = 0; round < 3; round++) for (let i = 0; i < USERS.length; i++) {
    add(hms(14, 5 + round * 5, i * 4), `sshd[${pid++}]: Failed password for invalid user ${USERS[i]} from 203.0.113.80 port ${45000 + round * 100 + i} ssh2`);
  }
  ev.sort(byTime);
  return ev.map((e) => `${syslogIST(at(e.t))} ${WEB01.host} ${e.msg}`).join("\n") + "\n";
}

// ---------------------------------------------------------------------------
const WIN_HEADER = ["TimeCreated", "EventID", "Computer", "SubjectUserName", "TargetUserName", "LogonType", "IpAddress", "Status", "SubStatus", "NewProcessId", "NewProcessName", "ProcessId", "ParentProcessName", "CommandLine", "GroupName", "MemberName"];
function windowsSecurity(r) {
  const ev = [];
  const add = (t, row, k = 0) => ev.push({ t, k, row });
  // Normal interactive and network logons.
  for (const u of USERS) for (let i = 0; i < 4; i++) {
    const t = hms(8 + i * 2, Math.floor(r() * 60), Math.floor(r() * 60));
    add(t, { EventID: 4624, Computer: WS[u].host, TargetUserName: u, LogonType: 2, IpAddress: "-" });
    add(t + 30, { EventID: 4624, Computer: FS01.host, TargetUserName: u, LogonType: 3, IpAddress: WS[u].ip });
  }
  // Benign: meera.k's phone keeps an old password after a reset -> 40 failures, lockout.
  for (let i = 0; i < 40; i++) add(hms(9, 30, 0) + i * 45, { EventID: 4625, Computer: DC01.host, TargetUserName: "meera.k", LogonType: 3, IpAddress: "192.0.2.77", Status: "0xC000006D", SubStatus: "0xC000006A" });
  add(hms(9, 30, 0) + 40 * 45, { EventID: 4740, Computer: DC01.host, SubjectUserName: "SC07-DC01$", TargetUserName: "meera.k" });
  // Unknown user names from one internal host: a misconfigured scanner.
  for (let i = 0; i < 12; i++) add(hms(11, 0, i * 5), { EventID: 4625, Computer: FS01.host, TargetUserName: `scan${pad(i)}`, LogonType: 3, IpAddress: "192.0.2.90", Status: "0xC000006D", SubStatus: "0xC0000064" });
  // The night: anil.r over RDP from the VPN pool, new account, added to Administrators.
  add(hms(2, 3, 12), { EventID: 4624, Computer: DC01.host, TargetUserName: "anil.r", LogonType: 10, IpAddress: "192.0.2.201" });
  add(hms(2, 7, 31), { EventID: 4720, Computer: DC01.host, SubjectUserName: "anil.r", TargetUserName: "svc-backup2" });
  add(hms(2, 8, 2), { EventID: 4732, Computer: DC01.host, SubjectUserName: "anil.r", TargetUserName: "Administrators", GroupName: "Administrators", MemberName: "CN=svc-backup2,OU=Service,DC=corp,DC=example,DC=com" });
  add(hms(2, 12, 45), { EventID: 4624, Computer: FS01.host, TargetUserName: "svc-backup2", LogonType: 3, IpAddress: DC01.ip });
  add(hms(2, 31, 9), { EventID: 1102, Computer: FS01.host, SubjectUserName: "svc-backup2" });
  // The day: a Word document starts a shell on SC07-WS-015 (divya.p).
  // 4688 carries the new process id and the creator's id: build trees from those, not from names.
  const w = WS["divya.p"];
  const EXPLORER = "0x1f40";
  add(hms(10, 14, 2), { EventID: 4688, Computer: w.host, SubjectUserName: "divya.p", NewProcessId: "0x2a10", NewProcessName: "C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE", ProcessId: EXPLORER, ParentProcessName: "C:\\Windows\\explorer.exe", CommandLine: "\"WINWORD.EXE\" /n \"C:\\Users\\divya.p\\Downloads\\Invoice_Dec.docm\"" });
  add(hms(10, 14, 40), { EventID: 4688, Computer: w.host, SubjectUserName: "divya.p", NewProcessId: "0x2b04", NewProcessName: "C:\\Windows\\System32\\cmd.exe", ProcessId: "0x2a10", ParentProcessName: "C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE", CommandLine: "cmd.exe /c C:\\Users\\Public\\inv_update.cmd" });
  add(hms(10, 14, 41), { EventID: 4688, Computer: w.host, SubjectUserName: "divya.p", NewProcessId: "0x2b18", NewProcessName: "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe", ProcessId: "0x2b04", ParentProcessName: "C:\\Windows\\System32\\cmd.exe", CommandLine: "powershell.exe -NoProfile -File C:\\Users\\Public\\inv_update.ps1" });
  add(hms(10, 15, 3), { EventID: 4688, Computer: w.host, SubjectUserName: "divya.p", NewProcessId: "0x2c3c", NewProcessName: "C:\\Users\\Public\\svchelper.exe", ProcessId: "0x2b18", ParentProcessName: "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe", CommandLine: "C:\\Users\\Public\\svchelper.exe" });
  // Normal process starts (noise).
  const normal = [["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Windows\\explorer.exe"], ["C:\\Program Files\\Microsoft Office\\root\\Office16\\EXCEL.EXE", "C:\\Windows\\explorer.exe"], ["C:\\Windows\\System32\\notepad.exe", "C:\\Windows\\explorer.exe"], ["C:\\Program Files\\Microsoft Office\\root\\Office16\\OUTLOOK.EXE", "C:\\Windows\\explorer.exe"], ["C:\\Windows\\System32\\cmd.exe", "C:\\Windows\\explorer.exe"]];
  let nextPid = 0x3000;
  for (const u of USERS) for (let i = 0; i < 6; i++) {
    const [p, pp] = normal[Math.floor(r() * normal.length)];
    const name = p.split("\\").pop();
    add(hms(8, 0, 0) + Math.floor(r() * 36000), { EventID: 4688, Computer: WS[u].host, SubjectUserName: u, NewProcessId: `0x${(nextPid += 0x14).toString(16)}`, NewProcessName: p, ProcessId: EXPLORER, ParentProcessName: pp, CommandLine: `"${name}"` });
  }
  ev.sort(byTime);
  return csv(WIN_HEADER, ev.map((e) => ({ TimeCreated: iso(at(e.t)), ...e.row })));
}

// ---------------------------------------------------------------------------
const PROXY_HEADER = ["time", "src_ip", "user", "method", "host", "path", "status", "bytes_out", "bytes_in", "category"];
function proxy(r) {
  const ev = [];
  const sites = [["intranet.corp.example.com", "Business"], ["mail.example.com", "Email"], ["docs.example.com", "Business"], ["news.example.net", "News"], ["shop.example.net", "Shopping"], ["video.example.net", "Streaming"]];
  for (const u of USERS) for (let i = 0; i < 70; i++) {
    const [host, cat] = sites[Math.floor(r() * sites.length)];
    ev.push({ t: hms(8, 0, 0) + Math.floor(r() * 39600), row: { src_ip: WS[u].ip, user: u, method: "GET", host, path: `/p/${Math.floor(r() * 900)}`, status: 200, bytes_out: 400 + Math.floor(r() * 900), bytes_in: 2000 + Math.floor(r() * 90000), category: cat } });
  }
  // Approved nightly backup: SC07-FS01 -> backup.example.com, 01:00-01:30 IST.
  for (let i = 0; i < 30; i++) ev.push({ t: hms(1, 0, 0) + i * 60, row: { src_ip: FS01.ip, user: "svc-backup", method: "PUT", host: "backup.example.com", path: `/vault/sc07/${pad(i, 3)}`, status: 201, bytes_out: 20000000 + Math.floor(r() * 4000000), bytes_in: 600, category: "Business" } });
  // Not approved: SC07-FS01 -> files.example.net, 02:15-03:40 IST.
  for (let i = 0; i < 86; i++) ev.push({ t: hms(2, 15, 0) + i * 60 + Math.floor(r() * 20), row: { src_ip: FS01.ip, user: "svc-backup2", method: "POST", host: "files.example.net", path: "/upload", status: 200, bytes_out: 30000000 + Math.floor(r() * 9000000), bytes_in: 350, category: "File Sharing" } });
  // Beacon: SC07-WS-015 -> cdn-check.example.net every 60 s +- 3 s, 10:15-12:15 IST.
  const w = WS["divya.p"];
  for (let i = 0; i < 120; i++) ev.push({ t: hms(10, 15, 10) + i * 60 + Math.floor(r() * 7) - 3, row: { src_ip: w.ip, user: "divya.p", method: "GET", host: "cdn-check.example.net", path: "/c", status: 200, bytes_out: 310 + Math.floor(r() * 20), bytes_in: 180 + Math.floor(r() * 30), category: "Uncategorized" } });
  ev.sort(byTime);
  return csv(PROXY_HEADER, ev.map((e) => ({ time: iso(at(e.t)), ...e.row })));
}

// ---------------------------------------------------------------------------
const DNS_HEADER = ["time", "src_ip", "query", "qtype", "rcode", "answer"];
function dns(r) {
  const ev = [];
  const names = [["intranet.corp.example.com", "192.0.2.20"], ["mail.example.com", "198.51.100.25"], ["docs.example.com", "198.51.100.26"], ["news.example.net", "198.51.100.40"], ["shop.example.net", "198.51.100.41"], ["video.example.net", "198.51.100.42"]];
  for (const u of USERS) for (let i = 0; i < 60; i++) {
    const [q, a] = names[Math.floor(r() * names.length)];
    ev.push({ t: hms(8, 0, 0) + Math.floor(r() * 39600), row: { src_ip: WS[u].ip, query: q, qtype: "A", rcode: "NOERROR", answer: a } });
  }
  // Typos -> a few NXDOMAIN.
  for (let i = 0; i < 9; i++) ev.push({ t: hms(9, 0, 0) + Math.floor(r() * 30000), row: { src_ip: WS[USERS[i]].ip, query: `inranet${i}.corp.example.com`, qtype: "A", rcode: "NXDOMAIN", answer: "" } });
  const w = WS["divya.p"];
  ev.push({ t: hms(10, 15, 8), row: { src_ip: w.ip, query: "cdn-check.example.net", qtype: "A", rcode: "NOERROR", answer: "203.0.113.50" } });
  // Long encoded-looking TXT lookups under t.example.net (data in the name).
  const hex = "0123456789abcdef";
  for (let i = 0; i < 64; i++) {
    let label = "";
    for (let j = 0; j < 48; j++) label += hex[Math.floor(r() * 16)];
    ev.push({ t: hms(11, 2, 0) + i * 9, row: { src_ip: w.ip, query: `${label}.${pad(i, 3)}.t.example.net`, qtype: "TXT", rcode: "NOERROR", answer: "\"ok\"" } });
  }
  ev.push({ t: hms(2, 14, 50), row: { src_ip: FS01.ip, query: "files.example.net", qtype: "A", rcode: "NOERROR", answer: "203.0.113.70" } });
  ev.push({ t: hms(0, 59, 50), row: { src_ip: FS01.ip, query: "backup.example.com", qtype: "A", rcode: "NOERROR", answer: "198.51.100.30" } });
  ev.sort(byTime);
  return csv(DNS_HEADER, ev.map((e) => ({ time: iso(at(e.t)), ...e.row })));
}

// ---------------------------------------------------------------------------
const FW_HEADER = ["time", "action", "proto", "src_ip", "src_port", "dst_ip", "dst_port", "bytes"];
function firewall(r) {
  const ev = [];
  // Normal inbound web traffic to the web server and SSH from the jump host.
  for (let i = 0; i < 300; i++) ev.push({ t: hms(7, 0, 0) + Math.floor(r() * 50000), row: { action: "allow", proto: "tcp", src_ip: `198.51.100.${100 + Math.floor(r() * 50)}`, src_port: 40000 + Math.floor(r() * 20000), dst_ip: WEB01.ip, dst_port: 443, bytes: 2000 + Math.floor(r() * 40000) } });
  // Port scan: 203.0.113.23 -> 192.0.2.5, 200 distinct ports in about 90 s.
  for (let i = 0; i < 200; i++) {
    const port = i < 197 ? 1 + i * 5 : [22, 80, 443][i - 197];
    ev.push({ t: hms(6, 40, 0) + Math.floor(i * 0.45), k: i, row: { action: [22, 80, 443].includes(port) ? "allow" : "deny", proto: "tcp", src_ip: "203.0.113.23", src_port: 61000, dst_ip: WEB01.ip, dst_port: port, bytes: 60 } });
  }
  // SSH guessing as the firewall saw it (one row per connection batch).
  for (let i = 0; i < 25; i++) ev.push({ t: hms(3, 12, 5) + i * 22, k: i, row: { action: "allow", proto: "tcp", src_ip: "203.0.113.45", src_port: 30000 + i, dst_ip: WEB01.ip, dst_port: 22, bytes: 4200 } });
  ev.sort(byTime);
  return csv(FW_HEADER, ev.map((e) => ({ time: iso(at(e.t)), ...e.row })));
}

// ---------------------------------------------------------------------------
const ACCOUNT = "123456789012"; // the AWS documentation example account id
function cloudtrail() {
  const recs = [];
  const id = (type, userName, extra = {}) => ({ type, ...(userName ? { userName } : {}), arn: type === "Root" ? `arn:aws:iam::${ACCOUNT}:root` : `arn:aws:iam::${ACCOUNT}:user/${userName}`, accountId: ACCOUNT, ...extra });
  const add = (t, e) => recs.push({ t, e: { eventVersion: "1.11", eventTime: iso(at(t)), awsRegion: "ap-south-1", ...e } });
  // Normal: engineers via the console from the office, with MFA.
  for (const [i, u] of ["kiran.t", "ravi.n", "priya.s"].entries()) {
    add(hms(9, 5 + i * 7), { eventSource: "signin.amazonaws.com", eventName: "ConsoleLogin", sourceIPAddress: OFFICE_NAT, userIdentity: id("IAMUser", u), responseElements: { ConsoleLogin: "Success" }, additionalEventData: { MFAUsed: "Yes" } });
    add(hms(9, 6 + i * 7), { eventSource: "ec2.amazonaws.com", eventName: "DescribeInstances", sourceIPAddress: OFFICE_NAT, userIdentity: id("IAMUser", u) });
  }
  // CI user's key, normally used only from 198.51.100.15 (the CI runner).
  for (let i = 0; i < 6; i++) add(hms(13, i * 10), { eventSource: "s3.amazonaws.com", eventName: "PutObject", sourceIPAddress: "198.51.100.15", userIdentity: id("IAMUser", "ci-deploy", { accessKeyId: "AKIAIOSFODNN7EXAMPLE" }), requestParameters: { bucketName: "sc07-web-assets", key: `build/${i}.js` } });
  // Root sign-in without MFA from a hostile address.
  add(hms(22, 41), { eventSource: "signin.amazonaws.com", eventName: "ConsoleLogin", sourceIPAddress: "203.0.113.99", userIdentity: id("Root"), responseElements: { ConsoleLogin: "Success" }, additionalEventData: { MFAUsed: "No" } });
  // The CI key from a new address: discovery, persistence, exposure, then logging stopped.
  const k = (t, eventSource, eventName, requestParameters, extra = {}) => add(t, { eventSource, eventName, sourceIPAddress: "203.0.113.99", userIdentity: id("IAMUser", "ci-deploy", { accessKeyId: "AKIAIOSFODNN7EXAMPLE" }), ...(requestParameters ? { requestParameters } : {}), ...extra });
  k(hms(22, 50), "sts.amazonaws.com", "GetCallerIdentity");
  k(hms(22, 51), "iam.amazonaws.com", "ListUsers");
  k(hms(22, 52), "s3.amazonaws.com", "ListBuckets");
  k(hms(22, 53), "iam.amazonaws.com", "CreateUser", { userName: "support-temp" }, { errorCode: "AccessDenied", errorMessage: "User is not authorized to perform: iam:CreateUser" });
  k(hms(22, 54), "iam.amazonaws.com", "CreateAccessKey", { userName: "ravi.n" });
  k(hms(22, 55), "iam.amazonaws.com", "AttachUserPolicy", { userName: "ravi.n", policyArn: "arn:aws:iam::aws:policy/AdministratorAccess" });
  k(hms(22, 57), "s3.amazonaws.com", "DeletePublicAccessBlock", { bucketName: "sc07-invoices" });
  k(hms(22, 58), "s3.amazonaws.com", "PutBucketPolicy", { bucketName: "sc07-invoices", bucketPolicy: { Statement: [{ Effect: "Allow", Principal: "*", Action: "s3:GetObject", Resource: "arn:aws:s3:::sc07-invoices/*" }] } });
  for (let i = 0; i < 4; i++) k(hms(23, i), "s3.amazonaws.com", "GetObject", { bucketName: "sc07-invoices", key: `2026/12/inv-${pad(i + 1, 4)}.pdf` });
  k(hms(23, 6), "cloudtrail.amazonaws.com", "StopLogging", { name: `arn:aws:cloudtrail:ap-south-1:${ACCOUNT}:trail/org-trail` });
  recs.sort(byTime);
  return JSON.stringify({ Records: recs.map((x) => x.e) }, null, 1) + "\n";
}

// ---------------------------------------------------------------------------
const CITIES = { Pune: { city: "Pune", countryOrRegion: "IN", lat: 18.5204, lon: 73.8567 }, Chennai: { city: "Chennai", countryOrRegion: "IN", lat: 13.0827, lon: 80.2707 }, Mumbai: { city: "Mumbai", countryOrRegion: "IN", lat: 19.076, lon: 72.8777 }, Frankfurt: { city: "Frankfurt am Main", countryOrRegion: "DE", lat: 50.1109, lon: 8.6821 } };
function signins(r) {
  const out = [];
  const add = (t, upn, ip, loc, app, ok, auth, k = 0, err = 0, reason = "") => out.push({ t, k, e: {
    createdDateTime: iso(at(t)), userPrincipalName: `${upn}@corp.example.com`, ipAddress: ip, appDisplayName: app, clientAppUsed: "Browser",
    location: { city: loc.city, countryOrRegion: loc.countryOrRegion, geoCoordinates: { latitude: loc.lat, longitude: loc.lon } },
    status: { errorCode: err, ...(reason ? { failureReason: reason } : {}) }, authenticationRequirement: auth, conditionalAccessStatus: ok ? "success" : "notApplied",
  } });
  const home = ["Pune", "Chennai", "Mumbai"];
  for (const [i, u] of USERS.entries()) for (let d = 0; d < 3; d++) add(hms(8 + d * 3, Math.floor(r() * 60)), u, OFFICE_NAT, CITIES[home[i % 3]], ["Microsoft 365", "Microsoft Teams", "SynfraCore HR Portal"][d], true, "multiFactorAuthentication");
  // anil.r at home in Pune, then "anil.r" in Frankfurt 32 minutes later.
  add(hms(1, 20, 4), "anil.r", "198.51.100.140", CITIES.Pune, "Microsoft 365", true, "multiFactorAuthentication");
  add(hms(1, 52, 17), "anil.r", "203.0.113.60", CITIES.Frankfurt, "SynfraCore VPN", true, "singleFactorAuthentication");
  // Password spray: one wrong password per user from 203.0.113.80 (error 50126).
  for (const [i, u] of USERS.entries()) add(hms(14, 30, i * 20), u, "203.0.113.80", CITIES.Frankfurt, "Microsoft 365", false, "singleFactorAuthentication", i, 50126, "Error validating credentials due to invalid username or password.");
  out.sort(byTime);
  return JSON.stringify(out.map((x) => x.e), null, 1) + "\n";
}

// ---------------------------------------------------------------------------
function emailHeaders() {
  const m1 = [
    "Return-Path: <billing@example.com>",
    "Received: from mail.example.com (mail.example.com [198.51.100.25]) by mx.corp.example.com with ESMTPS id A1B2C3; Mon, 14 Dec 2026 09:12:03 +0530",
    "Authentication-Results: mx.corp.example.com; spf=pass smtp.mailfrom=example.com; dkim=pass header.d=example.com; dmarc=pass header.from=example.com",
    "From: Example Supplies Billing <billing@example.com>",
    "To: priya.s@corp.example.com",
    "Subject: Invoice INV-20441 for November",
    "Date: Mon, 14 Dec 2026 09:11:58 +0530",
    "Message-ID: <20441.1765684918@mail.example.com>",
  ];
  const m2 = [
    "Return-Path: <bounce@example.net>",
    "Received: from relay.example.net (relay.example.net [203.0.113.120]) by mx.corp.example.com with ESMTP id D4E5F6; Mon, 14 Dec 2026 09:40:11 +0530",
    "Authentication-Results: mx.corp.example.com; spf=fail smtp.mailfrom=example.net; dkim=none; dmarc=fail (p=reject) header.from=corp.example.com",
    "From: SynfraCore Payroll <payroll@corp.example.com>",
    "Reply-To: payroll-desk@example.net",
    "To: divya.p@corp.example.com",
    "Subject: Action needed: confirm your salary account today",
    "Date: Mon, 14 Dec 2026 09:40:02 +0530",
    "Message-ID: <a9f3@relay.example.net>",
  ];
  const m3 = [
    "Return-Path: <payroll@corp.example.net>",
    "Received: from mta.example.net (mta.example.net [203.0.113.121]) by mx.corp.example.com with ESMTPS id G7H8I9; Mon, 14 Dec 2026 10:02:44 +0530",
    "Authentication-Results: mx.corp.example.com; spf=pass smtp.mailfrom=corp.example.net; dkim=pass header.d=corp.example.net; dmarc=pass header.from=corp.example.net",
    "From: SynfraCore Payroll <payroll@corp.example.net>",
    "To: divya.p@corp.example.com",
    "Subject: Invoice_Dec.docm - please enable editing to view",
    "Date: Mon, 14 Dec 2026 10:02:40 +0530",
    "Message-ID: <77c1@mta.example.net>",
    "X-Attachment: Invoice_Dec.docm",
  ];
  return [m1, m2, m3].map((m) => m.join("\n")).join("\n\n") + "\n";
}

// ---------------------------------------------------------------------------
function k8sAudit() {
  const ev = [];
  let n = 0;
  const add = (t, user, groups, verb, resource, ns, name, code, ip, sub) => {
    n++;
    ev.push({ t, e: { kind: "Event", apiVersion: "audit.k8s.io/v1", level: "Metadata", auditID: `00000000-0000-4000-8000-${pad(n, 12)}`, stage: "ResponseComplete", requestURI: `/api/v1/${ns ? `namespaces/${ns}/` : ""}${resource}${name ? `/${name}` : ""}${sub ? `/${sub}` : ""}`, verb, user: { username: user, groups }, sourceIPs: [ip], objectRef: { resource, ...(ns ? { namespace: ns } : {}), ...(name ? { name } : {}), ...(sub ? { subresource: sub } : {}) }, responseStatus: { code }, requestReceivedTimestamp: iso(at(t)) } });
  };
  const ci = ["system:serviceaccounts", "system:serviceaccounts:shop", "system:authenticated"];
  for (let i = 0; i < 20; i++) add(hms(9, 0) + i * 600, "system:serviceaccount:shop:web", ci, "get", "configmaps", "shop", "web-config", 200, "192.0.2.150");
  add(hms(15, 2, 10), "system:anonymous", ["system:unauthenticated"], "list", "secrets", "kube-system", "", 403, "203.0.113.31");
  add(hms(15, 2, 12), "system:anonymous", ["system:unauthenticated"], "get", "pods", "", "", 403, "203.0.113.31");
  add(hms(15, 20, 0), "system:serviceaccount:shop:web", ci, "create", "pods", "shop", "web-7d4b9c-x2k8p", 101, "192.0.2.150", "exec");
  add(hms(15, 21, 30), "system:serviceaccount:shop:web", ci, "list", "secrets", "", "", 200, "192.0.2.150");
  add(hms(15, 22, 5), "system:serviceaccount:shop:web", ci, "create", "clusterrolebindings", "", "web-admin", 201, "192.0.2.150");
  ev.sort(byTime);
  return ev.map((x) => JSON.stringify(x.e)).join("\n") + "\n";
}

// ---------------------------------------------------------------------------
function edrHeartbeat() {
  const rows = [];
  const sites = ["Pune-1", "Chennai-1", "Chennai-2", "Mumbai-1"];
  for (let i = 0; i < 120; i++) {
    const site = sites[Math.floor(i / 30)];
    const pilot = site === "Chennai-2" && i % 30 < 20;
    rows.push({ host: `SC07-${site.replace("-", "")}-${pad(i + 1, 3)}`, site, agent_version: pilot ? "7.4.0" : "7.3.2", last_seen: iso(at(pilot ? hms(3, 12) : hms(5, 25) + (i % 7) * 20)), status: pilot ? "offline" : "online" });
  }
  return csv(["host", "site", "agent_version", "last_seen", "status"], rows);
}
function changes() {
  return csv(["change_id", "start", "end", "summary", "owner"], [
    { change_id: "CHG-1039", start: iso(at(hms(1, 0))), end: iso(at(hms(1, 30))), summary: "Nightly backup SC07-FS01 to backup.example.com (standing change)", owner: "infra-team" },
    { change_id: "CHG-1042", start: iso(at(hms(3, 0))), end: iso(at(hms(3, 30))), summary: "EDR agent 7.4.0 pilot: Chennai-2 pilot group (20 hosts)", owner: "endpoint-team" },
  ]);
}
function assets() {
  const rows = [
    { ip: DC01.ip, host: DC01.host, owner: "infra-team", criticality: "critical", role: "domain controller" },
    { ip: FS01.ip, host: FS01.host, owner: "infra-team", criticality: "high", role: "file server" },
    { ip: WEB01.ip, host: WEB01.host, owner: "web-team", criticality: "high", role: "internet-facing web server" },
    { ip: JUMP, host: "sc07-jump01", owner: "infra-team", criticality: "high", role: "ops jump host" },
    { ip: "192.0.2.90", host: "sc07-vulnscan01", owner: "security-team", criticality: "medium", role: "vulnerability scanner" },
  ];
  for (const u of USERS) rows.push({ ip: WS[u].ip, host: WS[u].host, owner: u, criticality: "medium", role: "workstation" });
  return csv(["ip", "host", "owner", "criticality", "role"], rows);
}
function iocs() {
  const h = createHash("sha256").update(LAB_FILE_TEXT).digest("hex");
  return csv(["type", "value", "source", "first_seen", "confidence"], [
    { type: "ipv4", value: "203.0.113.45", source: "lab-feed", first_seen: "2026-12-01", confidence: "medium" },
    { type: "ipv4", value: "203.0.113.99", source: "lab-feed", first_seen: "2026-12-10", confidence: "high" },
    { type: "ipv4", value: "203.0.113.200", source: "lab-feed", first_seen: "2026-11-02", confidence: "low" },
    { type: "domain", value: "cdn-check.example.net", source: "lab-feed", first_seen: "2026-12-12", confidence: "high" },
    { type: "domain", value: "files.example.net", source: "lab-feed", first_seen: "2026-12-09", confidence: "medium" },
    { type: "sha256", value: h, source: "lab-feed", first_seen: "2026-12-13", confidence: "high" },
  ]);
}

// ---------------------------------------------------------------------------
/** A tiny classic pcap (DLT_EN10MB): DNS and HTTP between documentation addresses. */
function pcap() {
  const parts = [];
  const gh = Buffer.alloc(24);
  gh.writeUInt32LE(0xa1b2c3d4, 0); gh.writeUInt16LE(2, 4); gh.writeUInt16LE(4, 6); gh.writeInt32LE(0, 8); gh.writeUInt32LE(0, 12); gh.writeUInt32LE(65535, 16); gh.writeUInt32LE(1, 20);
  parts.push(gh);
  const ip4 = (s) => Buffer.from(s.split(".").map(Number));
  const csum = (b) => { let s = 0; for (let i = 0; i < b.length; i += 2) s += (b[i] << 8) + (b[i + 1] ?? 0); while (s >> 16) s = (s & 0xffff) + (s >> 16); return (~s) & 0xffff; };
  const frame = (sec, src, dst, proto, sport, dport, payload, flags = 0x18) => {
    const l4 = proto === 17 ? Buffer.alloc(8) : Buffer.alloc(20);
    l4.writeUInt16BE(sport, 0); l4.writeUInt16BE(dport, 2);
    if (proto === 17) l4.writeUInt16BE(8 + payload.length, 4);
    else { l4.writeUInt32BE(1000, 4); l4.writeUInt32BE(1, 8); l4[12] = 0x50; l4[13] = flags; l4.writeUInt16BE(64240, 14); }
    const ip = Buffer.alloc(20);
    ip[0] = 0x45; ip.writeUInt16BE(20 + l4.length + payload.length, 2); ip[8] = 64; ip[9] = proto; ip4(src).copy(ip, 12); ip4(dst).copy(ip, 16);
    ip.writeUInt16BE(csum(ip), 10);
    const eth = Buffer.from([0x02, 0, 0, 0, 0, 2, 0x02, 0, 0, 0, 0, 1, 0x08, 0x00]);
    const data = Buffer.concat([eth, ip, l4, payload]);
    const ph = Buffer.alloc(16);
    ph.writeUInt32LE(Math.floor(IST0 / 1000) + sec, 0); ph.writeUInt32LE(0, 4); ph.writeUInt32LE(data.length, 8); ph.writeUInt32LE(data.length, 12);
    parts.push(ph, data);
  };
  const dnsQ = (name) => { const h = Buffer.from([0x12, 0x34, 0x01, 0x00, 0, 1, 0, 0, 0, 0, 0, 0]); const q = Buffer.concat([...name.split(".").map((l) => Buffer.concat([Buffer.from([l.length]), Buffer.from(l)])), Buffer.from([0, 0, 1, 0, 1])]); return Buffer.concat([h, q]); };
  const w = WS["divya.p"].ip;
  frame(hms(10, 15, 8), w, "192.0.2.53", 17, 53001, 53, dnsQ("cdn-check.example.net"));
  for (let i = 0; i < 5; i++) {
    const s = hms(10, 15, 10) + i * 60;
    frame(s, w, "203.0.113.50", 6, 49700 + i, 80, Buffer.alloc(0), 0x02);
    frame(s, w, "203.0.113.50", 6, 49700 + i, 80, Buffer.from("GET /c HTTP/1.1\r\nHost: cdn-check.example.net\r\nUser-Agent: svchelper/1.0\r\n\r\n"));
  }
  frame(hms(10, 20, 0), w, "192.0.2.53", 17, 53002, 53, dnsQ("intranet.corp.example.com"));
  frame(hms(10, 20, 1), w, "192.0.2.20", 6, 49800, 443, Buffer.alloc(0), 0x02);
  return Buffer.concat(parts);
}

function readme() {
  return [
    "# SOC Analyst & Blue Team workbook: practice files",
    "",
    "All data is synthetic, for the fictional company SynfraCore Retail 07. Addresses come only from the documentation ranges 192.0.2.0/24 (internal), 198.51.100.0/24 (known external) and 203.0.113.0/24 (hostile); domains are example.com and example.net. Nothing here is a real indicator or real malware.",
    "",
    "Time zones: auth.log uses the server's local time (IST, UTC+05:30) with no zone or year, as syslog does. Every other file uses UTC (a trailing Z). Convert before you build a timeline.",
    "",
    "| File | What it is |",
    "|---|---|",
    "| auth.log | Linux SSH and sudo log from sc07-web01 (internet-facing) |",
    "| windows_security.csv | Windows Security events (4624, 4625, 4688, 4720, 4732, 4740, 1102) |",
    "| proxy.csv | Web proxy log |",
    "| dns.csv | DNS resolver log |",
    "| firewall.csv | Perimeter firewall log |",
    "| cloudtrail.json | AWS CloudTrail records (account 123456789012, the AWS documentation example) |",
    "| signins.json | Microsoft Entra ID sign-in records |",
    "| email_headers.txt | Headers of three emails, separated by a blank line |",
    "| k8s_audit.jsonl | Kubernetes API audit events, one JSON object per line |",
    "| edr_heartbeat.csv | Last check-in of 120 EDR agents |",
    "| changes.csv | Approved changes for the night |",
    "| assets.csv | Asset list: owner, criticality and role by IP |",
    "| iocs.csv | A small threat-intelligence feed (lab values) |",
    "| beacon.pcap | A short packet capture (classic pcap format) |",
    "",
  ].join("\n");
}

/** Every download, by file name, as bytes. */
export function generate() {
  const r = mulberry32(20261225);
  const files = {
    "auth.log": authLog(r),
    "windows_security.csv": windowsSecurity(r),
    "proxy.csv": proxy(r),
    "dns.csv": dns(r),
    "firewall.csv": firewall(r),
    "cloudtrail.json": cloudtrail(),
    "signins.json": signins(r),
    "email_headers.txt": emailHeaders(),
    "k8s_audit.jsonl": k8sAudit(),
    "edr_heartbeat.csv": edrHeartbeat(),
    "changes.csv": changes(),
    "assets.csv": assets(),
    "iocs.csv": iocs(),
    "beacon.pcap": pcap(),
    "README.md": readme(),
  };
  return Object.fromEntries(Object.entries(files).map(([k, v]) => [k, Buffer.isBuffer(v) ? v : Buffer.from(v, "utf8")]));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  mkdirSync(OUT_DIR, { recursive: true });
  for (const [name, buf] of Object.entries(generate())) { writeFileSync(join(OUT_DIR, name), buf); console.log(`${name}\t${buf.length}`); }
}
