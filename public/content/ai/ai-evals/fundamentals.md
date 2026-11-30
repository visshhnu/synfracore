# AI Evals — Fundamentals

## What a golden set actually needs to contain

A golden set is a fixed collection of inputs, run the same way every time a system changes, used to compare versions against each other. A useful one has three characteristics: it's representative of real usage (not just invented happy-path examples), it includes known-hard cases the system has struggled with before, and it's large enough to catch a regression affecting a meaningful slice of traffic without being so large that running it becomes impractical.

```text
A weak golden set:          A stronger golden set:
- 5 easy, obvious inputs    - 30+ inputs spanning common cases
- No edge cases             - A dedicated slice of known-hard inputs
- Never updated             - Refreshed periodically with real traffic
```

## Scoring methods, compared

**Exact match** compares output directly against one expected string — fast and unambiguous, but only works where there genuinely is one correct answer (a classification label, a structured field extraction).

**Rubric-based scoring** defines a checklist of specific criteria ("does the response mention the refund policy," "is the tone professional") applied consistently by a human or a model grader — slower to set up, but works for open-ended output where exact match can't.

**LLM-as-judge** uses a separate model call to score another model's output against instructions or a rubric. It's the option that scales to the volume human review can't keep up with, and tends to track human opinion reasonably well once the judge has something specific to check against — but it carries forward whatever biases and blind spots that judge model has, and a mistaken verdict repeated consistently can pass as settled fact for a long stretch before anyone double-checks it by hand.

```conceptgrid
{
  "boxes": [
    { "title": "Exact match", "description": "Fast, unambiguous. Only fits tasks with one genuinely correct answer", "color": "blue" },
    { "title": "LLM-as-judge", "description": "Scales to open-ended output. Inherits the judge model's own blind spots", "color": "purple" }
  ]
}
```

## A minimal eval loop, concretely

```text
1. Define the golden set — real, representative inputs
2. Run the current prompt/model against every input in the set
3. Score each output (exact match, rubric, or LLM-as-judge)
4. Record the aggregate score AND the per-category breakdown
5. Change the prompt or model
6. Re-run the same set, re-score, compare against the previous run
7. A drop in any specific category is worth investigating even if
   the aggregate score looks fine -- an average can hide a localized regression
```

## Why human spot-checks still matter even with automated scoring

Automated scoring — exact match or LLM-as-judge — is what makes evaluation repeatable and fast enough to run on every change. It is not, by itself, proof that the scoring method itself is measuring the right thing. A periodic human review of a sample of outputs, especially ones the automated scorer rated highly, is how a systematically wrong judge or a poorly designed rubric actually gets caught, rather than quietly validating the same blind spot release after release.

## Why "it felt better when I tried it" doesn't substitute for this

A handful of manual tries samples an arbitrary, usually small and unrepresentative slice of real usage, graded by one person's subjective impression in the moment — no fixed set, no consistent scoring, nothing to compare against next time. It can feel like real evidence precisely because trying something and seeing it work is a satisfying experience, which is exactly why it's easy to mistake for a rigorous check when it isn't one.

**Try it:** Pick a prompt or feature you've worked with recently. Write down five real inputs it needs to handle well, including at least one genuinely hard case. For each, write what scoring method (exact match, rubric, or LLM-as-judge) would actually tell you whether the output was good — not which one is easiest to set up.
