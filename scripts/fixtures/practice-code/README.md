# Practice-set code fixtures (PRAC1 C4)

Snippets behind the TypeScript and Node.js practice questions whose answer
is a compiler result or program output. `npm run check:practice-code`
(`scripts/check-practice-code.mjs`, part of `predeploy`) re-runs every one
on each build and fails if:

- any output differs from its stored fixture;
- a question's correct option is no longer exactly the manifest `answer`;
- a fixture is missing, or a file here is not listed in `manifest.json`.

| Folder | Questions | Tool |
|---|---|---|
| `typescript/` | `typescript-practice` ts-16, ts-18, and 76 of ts-21–100 | the repo's own `typescript` package (5.9.3, pinned by `package-lock.json`) via its API; `run` snippets are transpiled, then run on Node |
| `nodejs/` | `nodejs-practice` node-02, node-12, node-14, and 79 of node-21–100 | Node 22.24.0 (`.nvmrc`) and Node 24.16.0 |

There are five questions without a fixture. Four are TypeScript 6.0/7.0
facts, which can't run on the pinned 5.9.3. The fifth is a `kill -USR1`
inspector question, which needs a live Linux process. Each of these cites
its dated source in the set and in `docs/review/PRAC1-C4-new-questions.md`.

Several snippets are meant to fail, so this folder is excluded from the
root `tsconfig.json` and from `eslint.config.mjs`.

## Files

- `manifest.json`: maps each question id to its mode, its snippet, the
  compiler options and the exact correct option text.
- `<id>.ts`, `<id>.mjs`, `<id>.cjs`: a single-file snippet.
- `<id>/`: a snippet made of several files.
- `<id>.tsc.out`: the output for the `check`, `emit` and `init` modes.
- `<id>.node22.out` and `<id>.node24.out`: the output for the `run` mode,
  one file per Node major.

## Output format

- **Diagnostics:** one line per diagnostic, as `line N TSxxxx: message`
  (or `file:N` when the snippet has several files), or `no errors`.
- **Run output:**
  - stdout;
  - then any Error lines from stderr, with paths shown as `<dir>`, pids
    removed and stack frames dropped. Node runtime warning lines
    (`ExperimentalWarning`, `DeprecationWarning`,
    `MaxListenersExceededWarning`, `Warning: …` and the
    `(Use \`node --trace-warnings ...\`)` hint) are dropped, because
    whether they print differs between Node versions; no answer may
    depend on one;
  - then `exit N` when the exit code is not zero.

## Regenerate

Do this only after a deliberate change, such as a new question or an
upgrade of TypeScript or Node:

```
node scripts/check-practice-code.mjs --write          # on Node 24
<node 22.24.0> scripts/check-practice-code.mjs --write # on Node 22
```

`--write` runs each snippet three times and refuses output that changes
between runs.

Then review the diff. Any change to an `.out` file that an answer depends
on means the question must be re-checked too.

## Platforms tested

The same fixtures passed on Windows and on native Linux (Ubuntu 24.04
under WSL, official Node tarballs with SHA-256 checked) on 2026-12-31.
