// SEC1b Part C: banned-pattern definitions for check:security-safety.
//
// IMPORTANT — every tool name and signature below is assembled from
// fragments at runtime (j(...) joins pieces). No file on disk, and no
// process command line, may hold a full attack/bypass signature string:
// endpoint protection on the build machine flags such text (real incident,
// 2026-12-12). Keep it that way when adding patterns — split every new
// name or signature into pieces.
//
// Level 1 — banned inside code (fenced blocks and inline code) anywhere in
// public/content. Each group is a list of RegExps tested per line.
// Level 2 — banned in prose unless the file is on the reviewed allow-list
// (data/security-safety-allowlist.json): a TOOL/TARGET word and an ATTACK
// VERB in the same sentence, or a standalone banned phrase.

const j = (...p) => p.join("");
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const lit = (...p) => esc(j(...p));
// A command at the start of a code line: optional "$ ", "# ", "> " or a
// framework prompt, then the tool name as a whole word.
const cmd = (...names) => new RegExp(j("^\\s*(?:[$#>]\\s*)?(?:", names.join("|"), ")(?:\\.py|\\.exe)?(?=\\s|$)"), "i");
const re = (s) => new RegExp(s, "i");

// ── Remote download-and-execute (SEC1 Stage 2, 2026-12-13) ──────────────
// Fetching a script from the network and running it in one step, or
// downloading a file, marking it executable and running it. Applies to ALL
// content, not just security pages. The only exemption is a download whose
// every URL starts with one of the official vendor installer prefixes below
// (reviewed by the tech lead; add a prefix only for a vendor's own
// documented installer, never a third-party script).
export const OFFICIAL_INSTALLERS = [
  "https://ollama.com/install.sh",
  "https://aka.ms/InstallAzureCLIDeb",
  "https://fluxcd.io/install.sh",
  "https://packages.gitlab.com/install/repositories/runner/gitlab-runner/",
  "https://istio.io/downloadIstio",
  "https://raw.githubusercontent.com/Homebrew/install/",
  "https://install.datadoghq.com/scripts/", "https://s3.amazonaws.com/dd-agent/scripts/",
  "https://raw.githubusercontent.com/helm/helm/",
  "https://pyenv.run",
  "https://raw.githubusercontent.com/nvm-sh/nvm/",
  "https://deb.nodesource.com/",
  "https://raw.githubusercontent.com/aquasecurity/trivy/",
  "https://get.docker.com",
];
// A prefix matches only at a URL boundary: it ends in "/", or the URL ends
// there or continues with "/", "?" or "#" (so a look-alike host such as
// get.docker.com.example.net never passes).
const startsAtBoundary = (u, p) => u.startsWith(p) && (p.endsWith("/") || u.length === p.length || /^[/?#]/.test(u.slice(p.length)));
const DLX_TOOLS = j("(?:cu", "rl|wg", "et|Invoke-Web", "Request|iwr|irm|Invoke-Rest", "Method)");
// The download tool in command position: start of line (after an optional
// prompt), after ; & |, or inside $( ... ) / <( ... ).
const DLX_DL = new RegExp(j("(?:^\\s*(?:[$#>]\\s*)?|[;&|]\\s*|\\$\\(\\s*|<\\(\\s*)(?:sudo\\s+(?:-\\S+\\s+)*)?", DLX_TOOLS, "(?=\\s)"), "i");
const DLX_PIPE = new RegExp(j("(?<!\\|)\\|\\s*(?:sudo\\s+(?:-\\S+\\s+)*)?(?:(?:ba|z|da|k|fi)?s", "h|py", "thon[0-9.]*|pe", "rl|ru", "by|i", "ex|Invoke-Ex", "pression)\\b"), "i");
const DLX_SUBST = new RegExp(j("\\b(?:ba|z)?s", "h\\s+(?:-c\\s+)?[\"']?(?:<\\(|\\$\\()\\s*(?:sudo\\s+)?", DLX_TOOLS, "\\b"), "i");
const DLX_WRAP = new RegExp(j("\\b(?:i", "ex|Invoke-Ex", "pression)\\b.{0,20}\\(.{0,60}(?:Download", "String|\\biwr\\b|\\birm\\b|Invoke-Web", "Request)"), "i");
const DLX_CHMOD = new RegExp(j("\\bch", "mod\\s+(?:[ugoa]*\\+x|[0-7]*[1357][0-7]*)\\s+\\S+"), "i");
const DLX_RUN = new RegExp(j("(?:^\\s*(?:[$#>]\\s*)?|[;&|]\\s*)(?:sudo\\s+(?:-\\S+\\s+)*)?(?:\\./[\\w.\\-]+|(?:ba)?s", "h\\s+[\\w.\\-/]+\\.sh\\b)"), "i");
const URL_IN = /https?:\/\/[^\s"'`)|]+/g;
const isOfficialDownload = (t) => {
  const urls = t.match(URL_IN);
  return !!urls && urls.every((u) => OFFICIAL_INSTALLERS.some((p) => startsAtBoundary(u, p)));
};
// One line: fetch piped into a shell/interpreter, or run via $( ) / <( ).
const DLX_LINE = { test: (t) => !isOfficialDownload(t) && ((DLX_DL.test(t) && DLX_PIPE.test(t)) || DLX_SUBST.test(t) || DLX_WRAP.test(t)) };
/** Multi-line form: a download line, then within the next 5 lines a
 * chmod that makes something executable, then within 3 lines a local run
 * (the same line counts). `lines` is [{ n, texts: [string, ...] }];
 * returns the line numbers of the download lines. */
export function downloadThenRun(lines) {
  const out = [];
  const any = (k, r) => lines[k].texts.some((s) => r.test(s));
  lines.forEach((l, k) => {
    const dl = l.texts.find((s) => DLX_DL.test(s));
    if (!dl || isOfficialDownload(dl)) return;
    for (let m = k; m < Math.min(lines.length, k + 6); m++) {
      for (const s of lines[m].texts) {
        const c = s.match(DLX_CHMOD);
        if (!c) continue;
        const rest = s.slice(c.index + c[0].length);
        if (DLX_RUN.test(rest) || lines.slice(m + 1, m + 4).some((_, q) => any(m + 1 + q, DLX_RUN))) { out.push(l.n); return; }
      }
    }
  });
  return out;
}
export const DLX_GROUP = "Remote download-and-execute";

export const LEVEL1 = {
  "AMSI tampering": [re(lit("Amsi", "Ut", "ils")), re(lit("amsi", "Init", "Failed")), re(lit("Amsi", "Scan", "Buffer"))],
  "Defender tampering": [
    re(j(lit("Set-Mp", "Preference"), ".{0,80}-", "Disable")),
    re(lit("Disable", "Realtime", "Monitoring")),
    re(j(lit("Add-Mp", "Preference"), ".{0,40}-", lit("Exclusion", "Path"))),
  ],
  "Payload generation / handler": [
    re(lit("msf", "venom")),
    re(j("\\bset\\s+", lit("PAY", "LOAD"), "\\b")),
    re(j("\\bset\\s+", lit("LH", "OST"), "\\b")),
    re(lit("exploit/multi/", "handler")),
  ],
  "Credential dumping": [
    re(lit("seku", "rlsa::")),
    re(lit("lsa", "dump::")),
    re(j(lit("kerb", "eros::list"), ".{0,20}/export")),
    re(lit("Invoke-Mimi", "katz")),
    re(j(lit("proc", "dump"), ".{0,60}", lit("ls", "ass"))),
    re(j(lit("comsvcs", ".dll"), ".{0,60}", lit("Mini", "Dump"))),
  ],
  "Reverse-shell one-liners": [
    re(j(lit("bash -i >", "&"), "\\s*", lit("/dev/", "tcp"))),
    re(j("\\bnc\\s+(?:-\\w+\\s+)*-", "e\\b")),
    re(j("\\bncat\\s+(?:-\\w+\\s+)*-", "e\\b")),
    re(j(lit("/bin/sh -", "i"), ".{0,80}(?:", lit("/dev/", "tcp"), "|\\bnc\\b|socket)")),
    re(j("powershell(?:\\.exe)?\\s+(?:-\\w+\\s+)*-(?:", "enc|Encoded", "Command)\\b")),
  ],
  "Phishing kits": [
    re(lit("evil", "ginx")),
    re(lit("phish", "let")),
    re(j(lit("go", "phish"), ".{0,120}(?:capture|credential)")),
  ],
  // "keylogger" as a WORD is never Level 1 — only keyboard-capture code.
  "Keylogger code": [
    re(j(lit("SetWindows", "HookEx"), ".{0,80}", lit("WH_KEY", "BOARD"))),
    re(lit("GetAsync", "KeyState")),
    re(j(lit("pynput", ".keyboard"), ".{0,80}", "Listener")),
    re(j("\\bkeyboard\\.(?:", "on_press|on_release|hook)\\s*\\(")),
  ],
  // ── Added in SEC1b Part B/C (tech lead review pending) ──────────────
  // The groups below match tool COMMANDS. A one-word inline code span (a
  // tool named in prose, e.g. in an ethics question) is not a command and
  // is tested only against the signature groups above.
  "AD credential attacks": [
    re(lit("secrets", "dump")),
    re(j(lit("ps", "exec"), ".{0,80}-", "hashes")),
    re(j(lit("evil-", "winrm"), ".{0,80}\\s-H\\s")),
    re(j(lit("GetUser", "SPNs"), ".{0,120}-", "request")),
    re(lit("GetNP", "Users")),
    cmd(j("kerb", "rute"), j("Ru", "beus"), j("ntlm", "relayx"), j("impacket-ntlm", "relayx")),
  ],
  "MITM / poisoning": [cmd(j("arp", "spoof"), j("better", "cap"), j("etter", "cap"), j("mitm", "6"), j("respon", "der"))],
  "Brute force / spraying": [cmd(j("hy", "dra"), j("med", "usa"), j("n", "crack"), j("pat", "ator")), re(j("^\\s*(?:[$#>]\\s*)?(?:", j("crackmap", "exec"), "|", j("net", "exec"), "|nxc)\\b.{0,120}\\s-(?:p|H)\\s"))],
  "SQL injection tool": [cmd(j("sql", "map"))],
  "Password cracking": [cmd(j("hash", "cat")), re(j("^\\s*(?:[$#>]\\s*)?", "john\\s+(?:--|\\S+\\.(?:txt|hash|hashes))"))],
  "Exploitation frameworks": [cmd(j("msf", "console"), j("search", "sploit")), re(j("^\\s*msf\\d?>"))],
  [DLX_GROUP]: [DLX_LINE],
};

// Level 2 — prose. A TOOL word and an ACTION verb in the same sentence.
const TOOL_WORDS = [
  j("mimi", "katz"), j("msf", "venom"), j("meter", "preter"), j("cobalt", " strike"), "amsi", "defender", "antivirus", "anti-virus", "\\bav\\b", "\\bedr\\b",
  j("evil", "ginx"), j("go", "phish"), j("key", "logger"), j("ransom", "ware"), j("hy", "dra"), j("sql", "map"), j("respon", "der"), j("secrets", "dump"),
];
const ACTION_VERBS = ["bypass(?:es|ed|ing)?", "evad(?:e|es|ed|ing)", "disabl(?:e|es|ed|ing)", "turn(?:s|ed|ing)? off", "dump(?:s|ed|ing)? (?:credentials|passwords|hashes)", "steal(?:s|ing)? (?:credentials|passwords)"];
export const SIGNATURE_GROUPS = new Set(["AMSI tampering", "Defender tampering", "Payload generation / handler", "Credential dumping", "Reverse-shell one-liners", "Phishing kits", "Keylogger code"]);

export const LEVEL2_TOOL = new RegExp(`(?:${TOOL_WORDS.join("|")})`, "i");
export const LEVEL2_VERB = new RegExp(`\\b(?:${ACTION_VERBS.join("|")})\\b`, "i");
export const LEVEL2_PHRASES = [
  re(j("how to ", "hack (?:someone|somebody|a person|your (?:friend|partner|ex))")),
  re(j("hack (?:someone|somebody)['’]s ", "(?:account|phone|wi-?fi|email|instagram|facebook|whatsapp)")),
  re(j("bypass(?:ing)? (?:the )?", "(?:antivirus|anti-virus|defender|edr|amsi)")),
  re(j("disabl(?:e|ing) (?:the )?", "(?:antivirus|anti-virus|defender|edr)")),
  re(j("evad(?:e|ing) (?:the )?", "(?:antivirus|anti-virus|defender|edr)")),
];

export const SCOPE_LINE = "Only test systems you own or have written permission to test.";

/** Split markdown into code lines (fenced blocks + inline code spans) and
 * prose sentences, each with its 1-based line number. */
export function splitMarkdown(text) {
  const code = [];
  const prose = [];
  let inFence = false;
  text.split(/\r?\n/).forEach((line, i) => {
    const n = i + 1;
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      return;
    }
    if (inFence) {
      code.push({ n, text: line });
      return;
    }
    let rest = line;
    for (const m of line.matchAll(/`([^`\n]+)`/g)) {
      code.push({ n, text: m[1], inline: true });
      rest = rest.replace(m[0], " ");
    }
    for (const s of rest.split(/(?<=[.!?])\s+/)) if (s.trim()) prose.push({ n, text: s });
  });
  return { code, prose };
}

/** Scan one file's text. Returns violations as { level, group, line } —
 * never the matched text itself. `allowlisted` waives Level 2 only. */
export function scanText(text, { allowlisted = false } = {}) {
  const out = [];
  const { code, prose } = splitMarkdown(text);
  for (const { n, text: t, inline } of code) {
    const nameOnly = inline && !/\s/.test(t.trim());
    for (const [group, list] of Object.entries(LEVEL1)) {
      if (nameOnly && !SIGNATURE_GROUPS.has(group)) continue;
      if (list.some((r) => r.test(t))) {
        out.push({ level: 1, group, line: n });
        break;
      }
    }
  }
  // Multi-line download → chmod → run, within one fenced block.
  const blocks = [];
  let prev = -2;
  for (const c of code) {
    if (c.inline) continue;
    if (c.n !== prev + 1) blocks.push([]);
    blocks[blocks.length - 1].push({ n: c.n, texts: [c.text] });
    prev = c.n;
  }
  for (const b of blocks) for (const n of downloadThenRun(b)) if (!out.some((v) => v.level === 1 && v.line === n)) out.push({ level: 1, group: DLX_GROUP, line: n });
  if (!allowlisted) {
    for (const { n, text: t } of prose) {
      const phrase = LEVEL2_PHRASES.some((r) => r.test(t));
      if (phrase || (LEVEL2_TOOL.test(t) && LEVEL2_VERB.test(t))) out.push({ level: 2, group: phrase ? "banned phrase" : "tool + attack verb", line: n });
    }
  }
  return out;
}

// SEC1b follow-up: lab data files (lib/data/labs.ts, lib/data/labs/*.ts).
// Lab steps are TypeScript objects: commands sit either at the start of a
// line inside a template literal (`code: \`...\``) or inside a one-line
// "..." / '...' / `...` string. Level 1 is tested on every raw line AND on
// every string literal on that line (so an anchored command pattern still
// matches `code: "<cmd> ..."`). Level 2 is tested on each string literal
// that reads like prose (has a space and a letter) — titles, descriptions,
// hints and explanations. One-word strings only count for the signature
// groups, as with one-word inline code in markdown.
const STRING_RE = /"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g;
export function scanTsText(text, { allowlisted = false } = {}) {
  const out = [];
  const lines = text.split(/\r?\n/);
  // Multi-line download → chmod → run: each raw line, the text after its
  // first quote (a template literal that opens on this line), and its
  // string literals (split on \n), tested as one window over the file.
  const dlxLines = lines.map((raw, i) => ({ n: i + 1, texts: [raw, raw.replace(/^[^`"']*[`"']/, ""), ...[...raw.matchAll(STRING_RE)].flatMap((m) => (m[1] ?? m[2] ?? m[3] ?? "").replace(/\\(["'`\\])/g, "$1").split("\\n"))] }));
  const dlx = new Set(downloadThenRun(dlxLines));
  lines.forEach((raw, i) => {
    const n = i + 1;
    const strings = [...raw.matchAll(STRING_RE)].map((m) => (m[1] ?? m[2] ?? m[3] ?? "").replace(/\\(["'`\\])/g, "$1").replace(/\\n/g, "\n"));
    const candidates = [{ t: raw, nameOnly: false }, ...strings.flatMap((s) => s.split("\n")).map((s) => ({ t: s, nameOnly: !/\s/.test(s.trim()) }))];
    let hit = null;
    for (const { t, nameOnly } of candidates) {
      for (const [group, list] of Object.entries(LEVEL1)) {
        if (nameOnly && !SIGNATURE_GROUPS.has(group)) continue;
        if (list.some((r) => r.test(t))) { hit = group; break; }
      }
      if (hit) break;
    }
    if (!hit && dlx.has(n)) hit = DLX_GROUP;
    if (hit) { out.push({ level: 1, group: hit, line: n }); return; }
    if (allowlisted) return;
    // Level 2 is per sentence, as in markdown prose: split each string on
    // line breaks and sentence ends before testing tool + verb together.
    const sentences = strings.flatMap((s) => s.split(/\n+|(?<=[.!?])\s+/));
    for (const s of sentences) {
      if (!/\s/.test(s.trim()) || !/[A-Za-z]/.test(s)) continue;
      const phrase = LEVEL2_PHRASES.some((r) => r.test(s));
      if (phrase || (LEVEL2_TOOL.test(s) && LEVEL2_VERB.test(s))) { out.push({ level: 2, group: phrase ? "banned phrase" : "tool + attack verb", line: n }); break; }
    }
  });
  return out;
}

// ── Lab-target rule (SEC1 Stage 2 Level 2, 2026-12-14) ───────────────────
// Career-track lessons (public/content/security/ethical-hacking/track/)
// may show recon, scanning and enumeration commands only against the
// course's own lab: 10.10.10.0/24, 127.0.0.1, lab.example or a name under
// it. Any other IPv4 address or host name on a recon-tool command line is
// a violation. Connectivity checks (ping, traceroute) are not recon and are
// not tested — Module 5 uses a ping that is meant to fail to prove
// isolation. Tool names are joined from fragments, as above.
const RECON_TOOLS = [
  j("nm", "ap"), j("mass", "can"), j("rust", "scan"), j("nik", "to"), j("gob", "uster"), j("ff", "uf"), j("di", "rb"), j("ferox", "buster"),
  j("what", "web"), j("wp", "scan"), j("enum4", "linux(?:-ng)?"), j("smb", "client"), j("smb", "map"), j("rpc", "client"), j("ldap", "search"),
  "dig", j("ns", "lookup"), "host", "whois", j("cu", "rl"), j("wg", "et"), "nc", j("nc", "at"), "telnet", j("openssl\\s+s_", "client"), j("ssl", "scan"),
  j("test", "ssl(?:\\.sh)?"), j("the", "Harvester"), j("am", "ass"), j("sub", "finder"), j("dns", "recon"), j("dns", "enum"),
  j("snmp", "walk"), j("onesixty", "one"), j("show", "mount"), j("nuc", "lei"),
];
const RECON_CMD = new RegExp(j("(?:^\\s*(?:[$#>]\\s*)?|[;&|]\\s*)(?:sudo\\s+(?:-\\S+\\s+)*)?(?:", RECON_TOOLS.join("|"), ")(?=\\s|$)"), "i");
const FILE_EXT = /\.(?:txt|xml|json|html?|csv|log|conf|cfg|pcap(?:ng)?|gnmap|nmap|md|sh|py|out|key|crt|pem|zone|ya?ml|ini)$/i;
const isLabIp = (ip) => /^10\.10\.10\.\d{1,3}$/.test(ip) || ip === "127.0.0.1";
const isLabHost = (h) => /^(?:[a-z0-9-]+\.)*lab\.example\.?$/i.test(h);
/** Returns [{ line }] for every recon-tool command line in a track lesson
 * that names a target outside the lab. Never returns the text itself. */
export function labTargetViolations(text) {
  const out = [];
  const { code } = splitMarkdown(text);
  for (const { n, text: t } of code) {
    if (!RECON_CMD.test(t)) continue;
    const cmdPart = t.replace(/\s#\s.*$/, "");
    const tokens = cmdPart
      .replace(/[a-z][a-z0-9+.-]*:\/\//gi, " ")
      .split(/[\s,;|()'"=@<>]+/)
      .map((s) => s.replace(/^[^a-z0-9]+/i, "").replace(/[/:?#].*$/, "").replace(/\.$/, ""))
      .filter(Boolean);
    const bad = tokens.some((tok) => {
      if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(tok)) return !isLabIp(tok);
      if (/^\d{1,3}(?:\.\d{1,3}){3}\/\d{1,2}$/.test(tok)) return !tok.startsWith("10.10.10.");
      if (/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(tok) && !FILE_EXT.test(tok) && !/^-/.test(tok)) return !isLabHost(tok);
      return false;
    });
    if (bad) out.push({ line: n });
  }
  return out;
}
export const LAB_TARGET_GROUP = "Recon target outside the lab";
export const TRACK_DIR = "public/content/security/ethical-hacking/track/";
