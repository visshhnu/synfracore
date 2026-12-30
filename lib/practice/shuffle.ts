// PRAC1: the per-attempt shuffle shared by PracticeRunner, the timed mock
// exam (MockExamRunner) and /daily. Pure and deterministic for a given seed;
// callers pick the seed after mount (crypto) or from a stored attempt, so the
// prerendered HTML never depends on it. Answers stay keyed by question id
// and the ORIGINAL option index, so scoring and storage never change.

/** mulberry32: a small, well-known deterministic generator. */
export function rng(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher-Yates over the indices 0..n-1. */
export function shuffledIndices(n: number, rand: () => number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const identity = (n: number) => Array.from({ length: n }, (_, i) => i);

export const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];

type Shufflable = { options: readonly string[]; fixedOptions?: boolean };

/** Question order plus each question's option order for one seed (null = stored order). */
export function shuffleView(questions: readonly Shufflable[], seed: number | null, shuffleQuestions = true) {
  if (seed === null) return { qOrder: identity(questions.length), opts: questions.map((q) => identity(q.options.length)) };
  const rand = rng(seed);
  const qOrder = shuffleQuestions ? shuffledIndices(questions.length, rand) : identity(questions.length);
  return { qOrder, opts: questions.map((q) => (q.fixedOptions ? identity(q.options.length) : shuffledIndices(q.options.length, rand))) };
}
