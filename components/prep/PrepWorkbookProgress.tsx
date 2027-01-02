"use client";
// Workbook home: "x of N done" per section, from this browser's ticks
// (signed-in users' ticks from other devices arrive through ProgressSync).
import Link from "next/link";
import { usePrepTicks } from "./usePrepTicks";
import { resumeTarget } from "@/lib/data/prep/nav";

type Section = { slug: string; title: string; itemIds: string[]; countLabel: string };

export default function PrepWorkbookProgress({ workbook, color, sections }: { workbook: string; color: string; sections: Section[] }) {
  const all = sections.flatMap((s) => s.itemIds);
  const { done, ready } = usePrepTicks(workbook, all);
  const pct = (n: number, d: number) => (d ? Math.floor((n / d) * 100) : 0);
  const total = all.filter((id) => done.has(id)).length;
  // NAV1: "Start" until this browser has a tick (also the prerendered,
  // no-JS state), then "Continue" at the next unfinished section.
  const target = ready ? resumeTarget(sections, done) : (sections.length ? { kind: "start" as const, index: 0 } : null);

  return (
    <div>
      <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-2)", marginBottom: "6px" }}>
        Your progress: {ready ? `${total} of ${all.length} items` : "…"}
      </div>
      <div style={{ height: "6px", borderRadius: "3px", background: "var(--bg-1)", overflow: "hidden", marginBottom: "18px" }}>
        <div style={{ height: "100%", width: `${pct(total, all.length)}%`, background: color }} />
      </div>
      {target && (
        <Link href={`/prep/${workbook}/${sections[target.index].slug}`} prefetch={false} className="ph-btn pn-go" style={{ background: color }}>
          {`${target.kind === "start" ? "Start" : "Continue"}: ${sections[target.index].title} →`}
        </Link>
      )}
      <div style={{ display: "grid", gap: "10px" }}>
        {sections.map((s, i) => {
          const n = s.itemIds.filter((id) => done.has(id)).length;
          return (
            <Link key={s.slug} href={`/prep/${workbook}/${s.slug}`} style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "14px 16px", borderRadius: "12px", border: "1px solid var(--border)", background: "var(--bg-2)", textDecoration: "none" }}>
              <span>
                <span style={{ display: "block", fontSize: "15px", fontWeight: 700, color: "var(--text-1)" }}>{`${i + 1}. ${s.title}`}</span>
                <span style={{ fontSize: "12px", color: "var(--text-4)" }}>{s.countLabel}</span>
              </span>
              <span style={{ fontSize: "13px", fontWeight: 600, color, alignSelf: "center", flexShrink: 0 }}>{ready ? `${n}/${s.itemIds.length}` : ""}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
