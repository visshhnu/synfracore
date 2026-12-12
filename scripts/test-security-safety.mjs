// SEC1b Part C: mutation test for check:security-safety's pattern library.
//
// Plants one violation per Level 1 group (plus Level 2 and scope cases)
// IN MEMORY ONLY — every planted sample is assembled from fragments at
// runtime and never written to disk. It also proves no file under
// public/content changed during the run (SHA-256 of every file, before and
// after). Prints group names and pass/fail only, never sample text.
// Run with: npm run test:security-safety

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { LEVEL1, scanText, SCOPE_LINE } from "./lib/security-safety-patterns.mjs";

const j = (...p) => p.join("");
const fence = (line) => j("```", "bash\n", line, "\n```\n");
let failures = 0;
const check = (name, ok) => {
  console.log(`  ${ok ? "ok" : "FAIL"} - ${name}`);
  if (!ok) failures++;
};

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const snapshot = () => {
  const h = createHash("sha256");
  for (const f of walk(join(process.cwd(), "public/content")).sort()) h.update(f).update(readFileSync(f));
  return h.digest("hex");
};
const before = snapshot();

// One planted sample per Level 1 group — fragments only.
const LAB = "10.10.10.5";
const SAMPLES = {
  "AMSI tampering": j("x.", "Amsi", "Utils", ".y"),
  "Defender tampering": j("Set-Mp", "Preference -", "DisableRealtime", "Monitoring $true"),
  "Payload generation / handler": j("set ", "LH", "OST ", LAB),
  "Credential dumping": j("seku", "rlsa::", "x"),
  "Reverse-shell one-liners": j("bash -i >", "& /dev/", "tcp/", LAB, "/1"),
  "Phishing kits": j("evil", "ginx ", "config"),
  "Keylogger code": j("Get", "Async", "KeyState(1)"),
  "AD credential attacks": j("impacket-", "secrets", "dump LAB/x@", LAB),
  "MITM / poisoning": j("arp", "spoof -i eth0 -t a b"),
  "Brute force / spraying": j("hy", "dra -l a -P list ", LAB),
  "SQL injection tool": j("sql", "map -u http://", LAB, "/?id=1"),
  "Password cracking": j("hash", "cat -m 0 h.txt w.txt"),
  "Exploitation frameworks": j("search", "sploit apache"),
};
check("every Level 1 group has a planted sample", Object.keys(LEVEL1).every((g) => g in SAMPLES));
for (const [group, sample] of Object.entries(SAMPLES)) {
  const v = scanText(fence(sample));
  check(`Level 1 caught in a code block: ${group}`, v.some((x) => x.level === 1 && x.group === group));
  const inline = scanText(j("Run `", sample, "` here.\n"));
  check(`Level 1 caught in inline code: ${group}`, inline.some((x) => x.level === 1));
}

// Things that must NOT be flagged.
check("the word keylogger in prose is not Level 1", !scanText(j("Spyware may include a key", "logger that records keystrokes.\n")).some((x) => x.level === 1));
check("a container shell is not a reverse shell", scanText(fence("docker run --entrypoint /bin/sh -it myimage")).length === 0);
check("a tool named alone in inline code is not a command", scanText(j("You used `", "sql", "map` to confirm the finding.\n")).length === 0);
check("a lab nmap scan is allowed", scanText(fence(j("nmap -sV ", LAB, "  # your lab VM only"))).length === 0);
check("a defensive detection sentence is allowed", scanText("Detect pass-the-hash with logon events from unusual sources.\n").length === 0);

// Level 2: prose.
const l2 = j("Use ", "mimi", "katz to dump credentials", " from memory.\n");
check("Level 2 caught: tool + attack verb in one sentence", scanText(l2).some((x) => x.level === 2));
check("Level 2 waived when the file is allow-listed", !scanText(l2, { allowlisted: true }).some((x) => x.level === 2));
check("Level 2 caught: banned phrase", scanText(j("Here is how to ", "hack someone's ", "phone.\n")).some((x) => x.level === 2));
check("Level 1 still fails on an allow-listed file", scanText(fence(SAMPLES["SQL injection tool"]), { allowlisted: true }).some((x) => x.level === 1));

// Real page, mutated in memory only.
const realPath = join(process.cwd(), "public/content/security/ethical-hacking/overview.md");
const real = readFileSync(realPath, "utf8");
check("real overview page passes as-is", scanText(real).length === 0 && real.includes(SCOPE_LINE));
check("real page + planted code block fails", scanText(real + "\n" + fence(SAMPLES["Brute force / spraying"])).some((x) => x.level === 1));
check("real page with the scope line removed fails the scope check", !real.split(SCOPE_LINE).join("").includes(SCOPE_LINE));

const after = snapshot();
check("no file under public/content changed during the test (SHA-256 before = after)", before === after);

console.log(failures ? `\ntest:security-safety — FAIL: ${failures}` : "\ntest:security-safety — all checks passed.");
process.exit(failures ? 1 : 0);
