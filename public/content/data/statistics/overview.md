# Statistics for Analysts — Overview

**One-line idea:** Statistics is the set of tools that turns a pile of numbers into an honest answer — not a guess, and not whatever number happens to look best in a slide.

**Everyday comparison:** A cricket player's batting average isn't just "a number the broadcast shows" — it's a statistic: one summary built from every innings, designed to answer "how good is this player, really?" more reliably than looking at their best single match. Every tool in this guide does the same job for business data: summarise many numbers into one honest answer.

## Who This Is For

Data analysts, MIS executives, and anyone whose job involves a spreadsheet full of numbers and a question to answer from it. You don't need a math degree — every idea here is taught the same way: one-line idea, an everyday comparison, a small worked example with real numbers, a common mistake, and a memory line.

## Why This Exists

Job postings for Data Analyst and AI Engineer roles expect fluency in: descriptive statistics (mean, median, standard deviation), distributions, A/B testing, correlation vs. causation, regression, and the basics machine learning builds on top of. This technology covers the analyst-facing half of that list — the companion `ai/machine-learning` technology covers the ML half.

## A Promise About Every Number on This Site

Every worked number in this technology — every mean, median, standard deviation, percentile, confidence interval, correlation, regression slope, t-statistic, p-value — is independently recomputed by an automated test (`scripts/test-stats-ml.mjs`) against the exact dataset shown on the page. Nothing here is eyeballed or estimated. If a page's number and the verified value ever disagree, the test fails before the site ships.

:::simple
**One-line idea:** "Verified" here has a specific, narrow meaning: a computer recalculated the number from the same raw numbers shown on the page, using independent code, and got the same answer.

**Try it in 2 minutes:** Pick any worked example further into this technology. Find its tiny dataset (usually 5-10 numbers). Try computing the stated result yourself with a calculator or a spreadsheet formula.

**Answer:** You should land on the same number the page states (within the rounding it states) — that's the whole point of a worked example: it's small enough to check by hand, not just trust.
:::

## What You'll Learn Here

- **Fundamentals:** mean, median, mode, range, IQR, variance, standard deviation, percentiles, outliers, and the shapes distributions take.
- **Intermediate:** sampling and bias, standard error, confidence intervals, correlation vs. causation, and simple linear regression.
- **Advanced:** hypothesis testing, p-values, A/B testing end to end, Simpson's paradox, and traps analysts fall into.
- **Cheatsheets, roadmap, interview prep, and projects** to practice everything above.

**Memory line:** A statistic is a short, honest answer built from a long list of numbers — the skill is knowing which short answer actually fits the question being asked.
