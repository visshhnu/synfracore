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
