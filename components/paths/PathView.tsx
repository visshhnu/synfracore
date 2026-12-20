"use client";
// Phase 8: one learning path's steps, one progress bar and a Resume button.
// Prerendered with nothing done (the page is static); in the browser it
// counts this browser's ticks and results (pathLocal.ts). No network.
// Styles: the .pp-* rules in app/globals.css.
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { pathProgress, type PathStep } from "@/lib/paths/progress";
import type { PathStepKind } from "@/lib/data/paths/types";
import { localIsDone } from "./pathLocal";

const STAGE: Record<PathStepKind, string> = { lessons: "Learn", prep: "Prep workbooks", emr: "Practice cases", mock: "Mock tests" };
const UNIT: Record<PathStepKind, [string, string]> = { lessons: ["lesson", "lessons"], prep: ["item", "items"], emr: ["case", "cases"], mock: ["test", "tests"] };

function statusText(kind: PathStepKind, done: number, total: number): string {
  if (kind === "mock") return done > 0 ? "Finished" : "Not taken yet";
  if (done === 0) return `${total} ${UNIT[kind][total === 1 ? 0 : 1]}`;
  return `${done} of ${total} ${UNIT[kind][total === 1 ? 0 : 1]} done`;
}

// Re-read when another tab changes storage. The server snapshot (-1) is
// "nothing done", so the prerendered HTML and hydration match; React then
// re-renders with this browser's progress.
let version = 0;
function subscribe(onChange: () => void) {
  const on = () => { version++; onChange(); };
  window.addEventListener("storage", on);
  return () => window.removeEventListener("storage", on);
}

export default function PathView({ steps }: { steps: PathStep[] }) {
  const v = useSyncExternalStore(subscribe, () => version, () => -1);
  const p = pathProgress(steps, v < 0 ? () => false : localIsDone);
  const label = p.current === null ? "Path complete: review" : p.started ? "Resume" : "Start the path";
  const href = p.resumeHref ?? steps[0]?.groups[0]?.h ?? "/paths";

  return (
    <>
      <div className="pp-top" data-testid="path-progress">
        <div style={{ flex: "1 1 260px", minWidth: 0 }}>
          <p className="ph-kicker">Your progress</p>
          <div className="ph-progress" style={{ marginTop: 0 }}>
            <div className="ph-bar" role="progressbar" aria-label="Path progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={p.pct}>
              <div style={{ width: `${p.pct}%`, background: "var(--pc)" }} />
            </div>
            <span data-testid="path-pct">{p.pct}%</span>
          </div>
          <p className="ph-sub" data-testid="path-steps-done">
            {p.stepsDone} of {steps.length} steps fully done
            {p.current !== null && p.started ? ` · next: ${steps[p.current].title}` : ""}
          </p>
        </div>
        <Link href={href} prefetch={false} className="ph-btn" style={{ background: "var(--pc-btn)" }} data-testid="path-resume">
          {label} →
        </Link>
      </div>

      <ol className="pp-steps">
        {steps.map((s, i) => {
          const sp = p.steps[i];
          const stage = i === 0 || steps[i - 1].kind !== s.kind ? STAGE[s.kind] : null;
          const state = sp.complete ? "done" : i === p.current && p.started ? "current" : "todo";
          return (
            <li key={i} className="pp-step" data-state={state} data-testid="path-step">
              {stage && <p className="pp-stage">{stage}</p>}
              <div className="pp-row">
                <span className="pp-num" aria-hidden="true">{sp.complete ? "✓" : i + 1}</span>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <Link href={sp.next ?? s.groups[0].h} prefetch={false} className="pp-name">{s.title}</Link>
                  <p className="pp-status">
                    {sp.complete && s.kind !== "mock" ? "Done · " : ""}
                    {statusText(s.kind, sp.done, sp.total)}
                    {state === "current" ? " · you are here" : ""}
                  </p>
                  {s.kind !== "mock" && sp.total > 1 && sp.done > 0 && (
                    <div className="ph-bar pp-mini" aria-hidden="true"><div style={{ width: `${Math.floor((sp.done / sp.total) * 100)}%`, background: "var(--pc)" }} /></div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
