# Machine Learning Fundamentals — Overview

**One-line idea:** Machine learning is the practice of letting a program find its own rule from examples, instead of a person writing the rule by hand.

**Everyday comparison:** A traditional program is like a recipe someone wrote: fixed steps, written once. A machine learning model is more like a new cook who tastes hundreds of dishes and gradually works out their own sense of "what makes this taste right" — nobody wrote down the exact rule, the cook inferred it from examples.

## Who This Is For

Anyone on the AI Engineer path who needs the classic machine-learning foundation underneath modern LLM work — the concepts (train/test, overfitting, evaluation metrics) that `ai/rag` and `ai/ai-evals` already assume you know. No prior ML experience required; `ai/ai-fundamentals` and `data/python-for-ai` are useful background if you're completely new to AI concepts, but not required.

## Why This Exists

Data Analyst and AI Engineer job postings consistently expect: supervised vs. unsupervised learning, train/test splits, overfitting vs. underfitting, core model families (regression, trees, boosting, clustering), and evaluation metrics (precision/recall/F1, RMSE). This was a gap on the site — only stray mentions existed elsewhere. This technology, together with the companion `data/statistics` technology, closes it.

## A Promise About Every Number on This Site

Exactly like `data/statistics`, every worked number here — every confusion-matrix metric, every MAE/RMSE value — is independently recomputed by `scripts/test-stats-ml.mjs` against the exact dataset shown on the page. Nothing is eyeballed.

:::simple
**One-line idea:** "Machine learning" and "AI" are often used interchangeably, but ML is a specific approach *within* AI — learning a rule from data — not every AI technique, and definitely not a synonym for "large language model."

**Try it in 2 minutes:** Think of a spam filter and a modern chatbot. Are they both "machine learning" in the same sense?

**Answer:** Both learn patterns from data rather than following a hand-written rule, so both are ML in that broad sense. But a spam filter is usually a small, simple classic-ML model (like logistic regression), while a chatbot is a large language model — a much bigger, different kind of learned system. "ML" is the umbrella; LLMs are one (very large) kind of thing under it.
:::

## What You'll Learn Here

- **Fundamentals:** what ML actually is, supervised vs. unsupervised learning, features/labels, train/test splits, the baseline-model habit, and overfitting vs. underfitting.
- **Intermediate:** linear/logistic regression, decision trees, random forests, gradient boosting (concepts), k-means, cross-validation, feature scaling/encoding, and data leakage.
- **Advanced:** the real evaluation metrics (accuracy, precision/recall/F1, confusion matrix, ROC-AUC, MAE/RMSE), thresholds, class imbalance, model monitoring basics, and how classic ML relates to LLMs.
- **Cheatsheets, roadmap, interview prep, and projects** to practice everything above.

**Memory line:** Machine learning is "find the rule from examples" — the whole rest of this technology is about doing that honestly, and knowing when your model has actually learned something real versus just memorised the examples.
