"use client";
// Copy button for a prep code block. Prop-less on purpose: it copies the
// text of the <pre> in its own .prep-code block, so the code is not sent a
// second time in the page's RSC payload as a prop.
import { useRef, useState } from "react";

export default function CopyCodeButton() {
  const ref = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);
  async function copy() {
    const text = ref.current?.closest(".prep-code")?.querySelector("pre")?.textContent ?? "";
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked (permissions/insecure context): the code is still selectable.
    }
  }
  return (
    <button ref={ref} type="button" className="prep-copy no-print" onClick={copy} aria-label="Copy code">
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
