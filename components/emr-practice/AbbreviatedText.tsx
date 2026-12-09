import { ABBREVIATION_GLOSSARY } from "@/lib/data/emr/types";

const KEYS = Object.keys(ABBREVIATION_GLOSSARY).sort((a, b) => b.length - a.length);
const ESCAPED = KEYS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
// Whole terms only: the guards stop a short abbreviation ("OT", "RA") from
// matching inside a longer word ("NOTE", "TRANSMISSION").
const SPLIT_RE = new RegExp(`(?<![A-Za-z0-9])(${ESCAPED.join("|")})(?![A-Za-z0-9])`, "g");

// Renders plain document text as a sequence of paragraphs, wrapping every
// known clinical abbreviation (h/o, s/p, SOB, BLE, ...) in an <abbr> with a
// tooltip — so a learner never has to guess what a shorthand term means.
// `inline` renders the text in a <span> instead of a <p>, for callers that
// lay out one line at a time (the packet viewer).
export default function AbbreviatedText({ text, inline = false }: { text: string; inline?: boolean }) {
  const paragraphs = text.split(/\n+/).filter((p) => p.trim() !== "");
  return (
    <>
      {paragraphs.map((para, i) => {
        const parts = para.split(SPLIT_RE);
        const Wrapper = inline ? "span" : "p";
        return (
          <Wrapper key={i} style={inline ? undefined : { margin: "0 0 12px 0", lineHeight: 1.7 }}>
            {parts.map((part, j) => {
              const def = ABBREVIATION_GLOSSARY[part];
              if (def) {
                return (
                  <abbr key={j} title={def} style={{ textDecoration: "underline dotted", cursor: "help" }}>
                    {part}
                  </abbr>
                );
              }
              return <span key={j}>{part}</span>;
            })}
          </Wrapper>
        );
      })}
    </>
  );
}
