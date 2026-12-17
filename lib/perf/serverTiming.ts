// PERF4 (2026-12-17): Server-Timing for /dashboard, names + milliseconds
// only, never data.
//
// custom-worker.ts wraps the OpenNext handler in runWithServerTiming() for
// GET /dashboard; the page records each server call with timed(); the
// wrapper then writes the Server-Timing header. The worker entry and the
// Next server are separate bundles, so the AsyncLocalStorage lives on
// globalThis under one Symbol.for key (both bundles get the same instance).
// Outside that wrapper (next dev, Docker, tests) timed() records nothing.
//
// Workers clocks only advance on I/O (Spectre mitigation), which is fine
// here: every timed step is network wait.
import { AsyncLocalStorage } from "node:async_hooks";

export type TimingMark = { name: string; dur: number };
type Store = { marks: TimingMark[] };

const KEY = Symbol.for("synfracore.serverTiming");

function storage(): AsyncLocalStorage<Store> {
  const g = globalThis as unknown as Record<symbol, AsyncLocalStorage<Store> | undefined>;
  return (g[KEY] ??= new AsyncLocalStorage<Store>());
}

export async function runWithServerTiming<T>(fn: () => Promise<T>): Promise<{ result: T; marks: TimingMark[] }> {
  const store: Store = { marks: [] };
  const result = await storage().run(store, fn);
  return { result, marks: store.marks };
}

/** Times a promise (resolved or rejected) under `name`, if a store is active. */
export function timed<T>(name: string, p: Promise<T>): Promise<T> {
  const store = storage().getStore();
  if (!store) return p;
  const start = Date.now();
  const done = () => store.marks.push({ name, dur: Date.now() - start });
  return p.then(
    (v) => { done(); return v; },
    (e) => { done(); throw e; },
  );
}

/** `name;dur=12, ...` — names cut to token characters, so no data can leak in. */
export function serverTimingHeader(marks: TimingMark[], totalMs: number): string {
  const safe = (n: string) => n.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32) || "step";
  return [...marks, { name: "total", dur: totalMs }]
    .map((m) => `${safe(m.name)};dur=${Math.max(0, Math.round(m.dur))}`)
    .join(", ");
}
