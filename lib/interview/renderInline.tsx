// Server-safe inline-code rendering for plain strings that use backtick
// spans (`terraform apply`, `kubectl describe pod`, etc.) without pulling in
// a markdown library or dangerouslySetInnerHTML — this content is our own
// authored data (lib/data/interview-bank), not user input, but there's no
// reason to render it as raw HTML when a plain split/wrap is enough.
// Splitting on "`" alternates plain text and code: even indices are plain,
// odd indices are what was between a pair of backticks.
//
// Pure function, no hooks, no "use client" — shared between the static
// Server Component role page and the "use client" practice component.
export function renderInline(text: string) {
  return text.split("`").map((segment, i) =>
    i % 2 === 1 ? (
      <code
        key={i}
        style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.92em", background: "var(--bg-2)", padding: "1px 5px", borderRadius: "4px" }}
      >
        {segment}
      </code>
    ) : (
      <span key={i}>{segment}</span>
    )
  );
}
