import type { CSSProperties, ReactNode } from "react";

// PRAC1 C2: the score/timer bar of every question runner sits at the
// BOTTOM of the viewport. At the top (sticky, top: 60px) it covered the
// question being read while scrolling. Render it as the runner's LAST
// child: sticky bottom only holds while the runner is on screen, and at
// the end of the list it settles under the last question instead of
// covering it. One line at 390 px; the safe-area inset keeps it clear of
// a phone's home indicator.
export default function StickyBottomBar({ children, borderColor, label }: { children: ReactNode; borderColor?: string; label: string }) {
  const style: CSSProperties = {
    position: "sticky", bottom: 0, zIndex: 5, marginTop: "20px",
    background: "var(--bg-2)", borderTop: `1px solid ${borderColor ?? "var(--border)"}`,
    boxShadow: "0 -2px 8px rgba(0, 0, 0, 0.12)",
    padding: "8px 12px calc(8px + env(safe-area-inset-bottom, 0px))",
    display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px",
    fontSize: "13px", fontWeight: 600, color: "var(--text-2)", whiteSpace: "nowrap", minWidth: 0,
  };
  return <div role="region" aria-label={label} style={style}>{children}</div>;
}
