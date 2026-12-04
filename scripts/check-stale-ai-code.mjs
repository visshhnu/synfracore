// Phase-C1 review round: catches two classes of "this code example will
// mislead someone copying it today" staleness inside fenced code blocks —
// (1) hard-coded chat model ids (gpt-4o, claude-sonnet-4-6, etc.) that will
// eventually be deprecated, where the house style is
// `MODEL = os.environ["LLM_MODEL"]` instead, and (2) pre-v1 LangChain
// import paths that the LangChain v1 migration moved to a different
// package (see https://docs.langchain.com/oss/python/migrate/langchain-v1).
//
// Scope: FAILS on both classes inside public/content/ai/rag/** and
// public/content/ai/ai-agents/** (this task's production-safety boundary —
// see data/content-expansion.json). For the rest of public/content/**, it
// only WARNS with a count — fixing those sitewide is Phase-C2's job, not
// this one's; failing predeploy on content this task has no mandate to
// touch would block unrelated work for the wrong reason.
//
// Run with: npm run check:stale-ai-code

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const CONTENT_ROOT = join(ROOT, "public/content");
const STRICT_DIRS = [
  join(ROOT, "public/content/ai/rag"),
  join(ROOT, "public/content/ai/ai-agents"),
];

const FENCED_BLOCK_RE = /```[^\n]*\n[\s\S]*?```/g;

// Hard-coded chat model ids — embedding model names (text-embedding-*,
// embed-v3, nomic-embed-text, etc.) deliberately don't match this; those
// stay as labelled examples per this task's own rules.
const MODEL_ID_RE = /["'`](?:gpt-[0-9][\w.\-]*|claude-(?:opus|sonnet|haiku)-[0-9][\w.\-]*)["'`]/g;

// Pre-v1 LangChain import paths. `from langchain.agents import ...` is
// still valid in v1 (it's where create_agent now lives), so that one is
// matched narrowly for the two legacy names rather than the whole module.
const LEGACY_IMPORT_PATTERNS = [
  { re: /from\s+langchain\.text_splitter\b/g, label: "langchain.text_splitter (moved to langchain_text_splitters)" },
  { re: /from\s+langchain\.retrievers\b/g, label: "langchain.retrievers (moved to langchain_classic.retrievers)" },
  { re: /from\s+langchain\.tools\b/g, label: "langchain.tools (moved to langchain_community.tools)" },
  { re: /from\s+langchain\.agents\s+import\s+[^\n]*\b(?:AgentExecutor|create_react_agent)\b/g, label: "AgentExecutor/create_react_agent (legacy — use langchain.agents.create_agent)" },
];

function walkMd(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walkMd(p, out);
    else if (entry.name.endsWith(".md")) out.push(p);
  }
  return out;
}

function isStrict(filePath) {
  return STRICT_DIRS.some((dir) => filePath.startsWith(dir));
}

function scanFile(filePath) {
  const text = readFileSync(filePath, "utf8");
  const blocks = text.match(FENCED_BLOCK_RE) ?? [];
  const findings = [];

  for (const block of blocks) {
    for (const m of block.matchAll(MODEL_ID_RE)) {
      findings.push(`hard-coded model id ${m[0]}`);
    }
    for (const { re, label } of LEGACY_IMPORT_PATTERNS) {
      for (const m of block.matchAll(re)) {
        findings.push(`pre-v1 LangChain import: ${label} — "${m[0].slice(0, 80)}"`);
      }
    }
  }
  return findings;
}

function main() {
  const allFiles = walkMd(CONTENT_ROOT);
  const failures = [];
  let warnCount = 0;
  const warnByFile = [];

  for (const filePath of allFiles) {
    const findings = scanFile(filePath);
    if (findings.length === 0) continue;

    const relPath = relative(ROOT, filePath).replace(/\\/g, "/");
    if (isStrict(filePath)) {
      for (const f of findings) failures.push(`${relPath}: ${f}`);
    } else {
      warnCount += findings.length;
      warnByFile.push(`${relPath}: ${findings.length}`);
    }
  }

  if (warnCount > 0) {
    console.log(`check:stale-ai-code — WARN: ${warnCount} stale-AI-code hit(s) across ${warnByFile.length} file(s) outside ai/rag and ai/ai-agents (not blocking — in scope for a future phase):`);
    for (const line of warnByFile) console.log(`  - ${line}`);
  } else {
    console.log("check:stale-ai-code — 0 warnings outside ai/rag and ai/ai-agents.");
  }

  if (failures.length > 0) {
    console.error(`\ncheck:stale-ai-code — FAIL: ${failures.length} hit(s) inside ai/rag or ai/ai-agents:`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }

  console.log("check:stale-ai-code — ai/rag and ai/ai-agents are clean. Pass.");
}

main();
