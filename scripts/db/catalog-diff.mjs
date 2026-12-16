#!/usr/bin/env node
// SynfraCore — compare two catalogs written by scripts/db/schema-catalog.sql.
//
//   node scripts/db/catalog-diff.mjs <prod.tsv> <repo.tsv>
//
// Prints every difference under one of three headings and exits 1 if there
// is any:
//   prod has, repo missing   — in the production dump, not in baseline+migrations
//   repo has, prod missing   — in baseline+migrations, not in production
//   both, different          — same object, different definition
// Reads only the two local files given. No network, no database.
import { readFileSync } from "node:fs";

function load(file) {
  const m = new Map();
  for (const line of readFileSync(file, "utf8").split("\n")) {
    if (!line.trim()) continue;
    const [kind, name, ...rest] = line.split("\t");
    m.set(`${kind}\t${name}`, rest.join("\t"));
  }
  return m;
}

const [prodFile, repoFile] = process.argv.slice(2);
if (!prodFile || !repoFile) {
  console.error("usage: node scripts/db/catalog-diff.mjs <prod.tsv> <repo.tsv>");
  process.exit(2);
}
const prod = load(prodFile);
const repo = load(repoFile);
const prodOnly = [];
const repoOnly = [];
const different = [];
for (const [k, v] of prod) {
  if (!repo.has(k)) prodOnly.push([k, v]);
  else if (repo.get(k) !== v) different.push([k, v, repo.get(k)]);
}
for (const [k, v] of repo) if (!prod.has(k)) repoOnly.push([k, v]);

const show = (k) => k.replace("\t", " ");
if (prodOnly.length) {
  console.log(`\nprod has, repo missing (${prodOnly.length}):`);
  for (const [k, v] of prodOnly) console.log(`  ${show(k)}: ${v}`);
}
if (repoOnly.length) {
  console.log(`\nrepo has, prod missing (${repoOnly.length}):`);
  for (const [k, v] of repoOnly) console.log(`  ${show(k)}: ${v}`);
}
if (different.length) {
  console.log(`\nboth, different (${different.length}):`);
  for (const [k, p, r] of different) console.log(`  ${show(k)}\n    prod: ${p}\n    repo: ${r}`);
}
const total = prodOnly.length + repoOnly.length + different.length;
console.log(`\ncatalog: ${prod.size} objects in prod, ${repo.size} in repo, ${total} difference(s)`);
process.exit(total ? 1 : 0);
