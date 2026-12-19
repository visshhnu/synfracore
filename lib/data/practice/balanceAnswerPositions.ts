// Deterministic answer-position balancing for an MCQ set (prep workbooks,
// owner decision 2026-12-18: "shuffle MCQ options, ≤40% per position").
//
// The source quizzes put most correct answers in option B. This moves each
// question's correct option to a position taken from a seeded shuffle of
// [0,1,2,3, 0,1,2,3, …], so every position gets the same share (±1), and the
// result is identical on every build (no Math.random). The other options
// keep their relative order. Pure; validate:practice re-checks the ≤40% cap.
type Mcq = { options: string[]; correct: number };

/** FNV-1a 32-bit hash of the seed. */
function hash(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}

/** mulberry32 PRNG: a small, well-known deterministic generator. */
function rng(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function balanceAnswerPositions<T extends Mcq>(questions: T[], seed: string): T[] {
  const next = rng(hash(seed));
  const targets = questions.map((q, i) => i % q.options.length);
  for (let i = targets.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [targets[i], targets[j]] = [targets[j], targets[i]];
  }
  return questions.map((q, i) => {
    const answer = q.options[q.correct];
    const others = q.options.filter((_, k) => k !== q.correct);
    const to = Math.min(targets[i], q.options.length - 1);
    const options = [...others.slice(0, to), answer, ...others.slice(to)];
    return { ...q, options, correct: to };
  });
}
