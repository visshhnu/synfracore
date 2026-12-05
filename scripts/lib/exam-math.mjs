// Phase-C5 Part 4: shared exam-maths helpers for scripts/test-exam-math.mjs.
// Every function here is a from-scratch implementation (not a lookup table)
// so "recompute independently" is a real claim about every expected-value
// and total-marks number in public/content/education/{railway,teaching,police}/**.

// Expected value of a blind or partial guess with `options` choices left,
// +correctMarks for a right answer and -wrongPenalty for a wrong one.
export function expectedValue(options, correctMarks, wrongPenalty) {
  const pRight = 1 / options;
  const pWrong = (options - 1) / options;
  return pRight * correctMarks - pWrong * wrongPenalty;
}

// Sum of per-section marks — used to confirm a pattern table's own numbers
// add up to the stated exam total.
export function sumMarks(parts) {
  return parts.reduce((s, x) => s + x, 0);
}

// Total marks when every question is worth the same fixed amount.
export function marksFromQuestions(questions, perCorrect) {
  return questions * perCorrect;
}
