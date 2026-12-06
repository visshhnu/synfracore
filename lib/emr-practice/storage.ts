// localStorage is wrapped in try/catch everywhere it's touched — the
// Practice EMR must keep working (just without saved progress) in
// private-browsing modes or any environment where storage access throws.
const PREFIX = "synfracore-emr-practice:";

export function loadCaseState<T>(caseId: string): T | null {
  try {
    const raw = window.localStorage.getItem(PREFIX + caseId);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function saveCaseState<T>(caseId: string, state: T): boolean {
  try {
    window.localStorage.setItem(PREFIX + caseId, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function loadAllProgress(): Record<string, { status: string; bestScore: number; attempts: number }> {
  const out: Record<string, { status: string; bestScore: number; attempts: number }> = {};
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith(PREFIX)) continue;
      const caseId = key.slice(PREFIX.length);
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      out[caseId] = { status: parsed.status, bestScore: parsed.bestScore ?? 0, attempts: parsed.attempts ?? 0 };
    }
  } catch {
    return out;
  }
  return out;
}
