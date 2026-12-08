import Link from "next/link";
import type { CSSProperties } from "react";
import { premiumLabel, PREMIUM_INFO_PATH } from "@/lib/billing/config";

// CC-TASK-P1 Part 2/3: the badge on a premium paper. Its text comes from
// premiumLabel() (lib/billing/config.ts), so it always follows the
// launch-period flag, and it links to /premium, which explains what
// Premium is. No state, no browser API — safe in server and client trees.
type Props = { size?: "sm" | "md"; style?: CSSProperties };

export default function PremiumBadge({ size = "sm", style }: Props) {
  return (
    <Link
      href={PREMIUM_INFO_PATH}
      prefetch={false}
      title="What is Premium?"
      style={{
        display: "inline-flex", alignItems: "center",
        fontSize: size === "md" ? "12px" : "11px", fontWeight: 700,
        padding: size === "md" ? "4px 10px" : "3px 8px", borderRadius: "20px",
        background: "rgba(245,158,11,0.12)", color: "var(--amber-text)",
        textDecoration: "none", whiteSpace: "nowrap",
        ...style,
      }}
    >
      {premiumLabel().badge}
    </Link>
  );
}
