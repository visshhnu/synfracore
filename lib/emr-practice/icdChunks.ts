"use client";
// EMR v2.1 — browser loader for the ICD-10-CM search chunks
// (public/data/icd10/A.json … Z.json). One fetch per letter per session,
// shared by the Code Search panel (all 26) and the coding rows' typed-code
// lookup (only the one letter it needs).
import { useEffect, useState } from "react";
import type { IcdChunk } from "./icdSearch";

const cache = new Map<string, Promise<IcdChunk>>();

export function loadIcdChunk(letter: string): Promise<IcdChunk> {
  const key = letter.toUpperCase();
  let p = cache.get(key);
  if (!p) {
    p = fetch(`/data/icd10/${key}.json`).then((res) => {
      if (!res.ok) throw new Error(`Could not load ${key}.json`);
      return res.json() as Promise<IcdChunk>;
    });
    // A failed fetch is not cached, so the next try fetches again.
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return p;
}

/** The chunk for `letter` (A–Z), loaded on first use; null while loading,
 * when `letter` is null, or if it failed to load. */
export function useIcdChunk(letter: string | null): IcdChunk | null {
  const [loaded, setLoaded] = useState<{ letter: string; chunk: IcdChunk } | null>(null);
  useEffect(() => {
    if (!letter) return;
    let cancelled = false;
    loadIcdChunk(letter)
      .then((chunk) => { if (!cancelled) setLoaded({ letter, chunk }); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [letter]);
  return letter && loaded?.letter === letter ? loaded.chunk : null;
}
