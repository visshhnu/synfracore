import { ABBREVIATION_GLOSSARY } from "@/lib/data/emr/types";

const KEYS = Object.keys(ABBREVIATION_GLOSSARY).sort((a, b) => b.length - a.length);
const ESCAPED = KEYS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
const SPLIT_RE = new RegExp(`(${ESCAPED.join("|")})`, "g");

// Renders plain document text as a sequence of paragraphs, wrapping every
// known clinical abbreviation (h/o, s/p, SOB, BLE, ...) in an <abbr> with a
// tooltip — so a learner never has to guess what a shorthand term means.
export default function AbbreviatedText({ text }: { text: string }) {
  const paragraphs = text.split(/\n+/).filter((p) => p.trim() !== "");
  return (
    <>
      {paragraphs.map((para, i) => {
        const parts = para.split(SPLIT_RE);
        return (
          <p key={i} style={{ margin: "0 0 12px 0", lineHeight: 1.7 }}>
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
          </p>
        );
      })}
    </>
  );
}
