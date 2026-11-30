# AI Evals — Intermediate

## Designing an LLM-as-judge prompt that doesn't fool itself

A judge model given a vague instruction ("rate this response 1-5") produces inconsistent, hard-to-interpret scores — different runs on the identical output can land on different numbers. A judge given a specific rubric, with concrete criteria and example outputs for each score level, produces far more consistent and far more useful results.

```text
Weak judge prompt:
  "Rate the response from 1-5."

Stronger judge prompt:
  "Score the response on these specific criteria:
   - Does it directly answer what was asked? (yes/no)
   - Does it avoid unsupported claims? (yes/no)
   - Is the tone appropriate for a support context? (yes/no)
   Score 5 if all three are yes, 3 if two are yes, 1 if zero or one is yes."
```

Specificity doesn't eliminate judge error, but it narrows what the judge is actually deciding, which makes disagreements between the judge and a human reviewer easier to diagnose — "the judge missed the unsupported-claim criterion" is a fixable, specific problem; "the judge's overall vibe disagreed with mine" is not.

## Calibrating a judge against human judgment

Before trusting an LLM-as-judge score at scale, it's worth measuring how often the judge agrees with a human reviewer on a held-out sample — not assuming agreement because the judge's reasoning sounds plausible when read. A judge that disagrees with human raters on a meaningful fraction of cases needs either a clearer rubric, a stronger judge model, or an acknowledgment that this particular task isn't well-suited to automated judging at all.

## Why an aggregate score can hide a real regression

A golden set's overall pass rate staying flat, or even improving, can conceal one specific category getting meaningfully worse while enough other categories improve to cancel it out in the average. Breaking scores down by category — intent type, difficulty tier, input length — before declaring a change safe is what catches this; reading only the headline number is how a real regression ships unnoticed.

```flow
{
  "layout": "stack",
  "steps": [
    { "label": "Aggregate score: 91% -> 92%", "sublabel": "Looks like an improvement", "color": "green" },
    { "label": "Category breakdown", "sublabel": "One category actually dropped from 85% to 60%", "color": "amber" },
    { "label": "The real finding", "sublabel": "A localized regression the aggregate number hid", "color": "red" }
  ]
}
```

## Evaluating multi-step agent behavior, not just a single response

A single-turn eval scores one input-output pair. An agent that works through a task in several steps — invoking tools, reasoning across more than one turn — needs checking at more than one level: was the overall sequence of actions sensible, did each individual tool call carry reasonable arguments, and did the task actually get solved by the end. A final answer can be correct by accident despite a genuinely bad intermediate step (an unnecessary tool call, a wrong argument that happened not to matter this time), which end-to-end scoring alone won't surface.

## Keeping an eval set honest over time

A golden set that never changes eventually stops testing anything relevant to current usage — the system and its users both evolve, but the set measuring them doesn't. A set that changes too often loses the ability to compare today's score against last month's, since the comparison is no longer apples to apples. A practical middle ground versions the golden set explicitly (like code), so a specific score is always tied to a specific, known version of what it was measured against, and older versions stay available for historical comparison rather than being silently overwritten.
