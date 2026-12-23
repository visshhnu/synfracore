// Unit test for PE-1 Part 1: the `:::simple` ... `:::` "In simple words" box
// in components/tech/SectionContent.tsx's renderMarkdown().
//
// renderMarkdown() lives in a "use client" component file that also pulls
// in ShareButtons/TelegramBanner/TechIcon/hasContent+fetchContent/FlowDiagram/
// ConceptBoxGrid — none of which renderMarkdown() itself needs, but which
// esbuild would otherwise have to fully resolve (one of them imports
// next/link, which assumes a live Next.js runtime). We alias those five
// import specifiers to a tiny local stub module before bundling, so the
// bundle only needs React, lucide-react and this file's own pure logic —
// then render renderMarkdown()'s output with react-dom/server and assert
// against the resulting static HTML.
//
// Run with: npm run test:simple-block

import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { build } from "esbuild";
import { createRequire } from "node:module";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

let failures = 0;
function check(name, condition, detail) {
  if (condition) {
    console.log(`  ok - ${name}`);
  } else {
    failures++;
    console.error(`  FAIL - ${name}${detail ? ` (${detail})` : ""}`);
  }
}

const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-simpleblock-"));
const stubPath = join(tmpDir, "stub.tsx");
writeFileSync(
  stubPath,
  `
  export function ShareButtons() { return null; }
  export function TelegramBanner() { return null; }
  export function hasContent() { return false; }
  export async function fetchContent() { return null; }
  export function FlowDiagram() { return null; }
  export function ConceptBoxGrid() { return null; }
  export default function TechIcon() { return null; }
  `,
  "utf8"
);

// esbuild's `alias` option only matches bare/package-style specifiers, not
// relative ones ("./FlowDiagram") — those are stubbed with an onResolve
// plugin instead, same end result.
const stubRelativePlugin = {
  name: "stub-relative-imports",
  setup(build) {
    build.onResolve({ filter: /^\.\/(FlowDiagram|ConceptBoxGrid)$/ }, () => ({ path: stubPath }));
  },
};

let renderMarkdown;
try {
  const outFile = join(tmpDir, "mod.cjs");
  const result = await build({
    entryPoints: [join(ROOT, "components/tech/SectionContent.tsx")],
    bundle: true,
    platform: "node",
    format: "cjs",
    write: false,
    jsx: "automatic",
    alias: {
      "@/components/growth/ShareButtons": stubPath,
      "@/components/growth/TelegramBanner": stubPath,
      "@/lib/content": stubPath,
      "@/components/icons/TechIcon": stubPath,
    },
    plugins: [stubRelativePlugin],
  });
  writeFileSync(outFile, result.outputFiles[0].contents);
  ({ renderMarkdown } = require(outFile));
} finally {
  rmSync(tmpDir, { recursive: true, force: true });
}

const SAMPLE = `## Core Concept

Some ordinary lesson prose goes here.

:::simple
**One-line idea:** A load balancer spreads traffic across servers.

**Everyday comparison:** Like a bus conductor directing passengers to whichever bus has empty seats.

| Part | What it does |
|---|---|
| Listener | Accepts incoming connections |
| Target group | The pool of backend servers |

- Try it in 2 minutes: imagine 3 servers and 9 requests, 3 each.
:::

More ordinary prose after the box.
`;

const html = renderToStaticMarkup(React.createElement(React.Fragment, null, renderMarkdown(SAMPLE)));

console.log("Testing :::simple block rendering...");
check("renders a <details> element", /<details[\s>]/.test(html), html.slice(0, 200));
check("does NOT have the open attribute (collapsed by default)", !/<details[^>]*\bopen\b/.test(html));
check("summary reads \"In simple words\"", html.includes("In simple words"));
check("summary includes the 💡 icon", html.includes("💡"));
check("inner bold text is preserved", /<strong[^>]*>One-line idea:<\/strong>/.test(html));
check("inner table renders (nested renderMarkdown reuse)", html.includes("Listener") && html.includes("<table"));
check("inner list item renders", html.includes("imagine 3 servers and 9 requests"));
check("content before the box still renders", html.includes("Core Concept"));
check("content after the box still renders", html.includes("More ordinary prose after the box"));
check("the literal ::: fence markers are not leaked into output", !html.includes(":::"));

// LESSON7: "#### " headings render as <h4>, not as a paragraph showing the hashes.
const h4html = renderToStaticMarkup(React.createElement(React.Fragment, null, renderMarkdown("#### What is eBPF?\n\nText.")));
check("#### renders as an <h4>", /<h4[^>]*>What is eBPF\?<\/h4>/.test(h4html), h4html.slice(0, 200));
check("no literal #### is left in the output", !h4html.includes("####"));

if (failures > 0) {
  console.error(`\n${failures} failure(s).`);
  process.exit(1);
}
console.log("\nAll :::simple block checks passed.");
