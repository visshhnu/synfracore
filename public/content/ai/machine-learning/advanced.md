# Machine Learning Fundamentals — Advanced

## Why Accuracy Lies on Imbalanced Data

**One-line idea:** Accuracy (percent correct) looks great on a model that just predicts the majority class every time, if that majority class is common enough — making accuracy a misleading headline metric whenever one outcome is rare.

**Everyday comparison:** If only 1% of credit card transactions are fraudulent, a "model" that predicts "not fraud" for every single transaction is 99% accurate — and catches zero fraud. The impressive-looking number hides a completely useless model.

**Common mistake + fix:** Reporting accuracy as the headline metric for a rare-outcome problem (fraud, churn, disease detection). Fix: use precision, recall, and F1 (below) instead — they specifically expose how the model handles the rare class, which accuracy hides.

**Memory line:** High accuracy on rare-outcome data can mean "the model never even tries" — always check precision/recall before trusting an accuracy number.

## Confusion Matrix, Precision, Recall, F1

**One-line idea:** A confusion matrix breaks every prediction into 4 buckets — correctly caught, wrongly flagged, missed, and correctly cleared — and precision/recall/F1 are each a different way of summarising those 4 buckets.

**Everyday comparison:** A spam filter's confusion matrix is like a security checkpoint's log: how many real threats it caught (true positives), how many innocent people it wrongly stopped (false positives), how many real threats it missed (false negatives), and how many innocent people it correctly let through (true negatives).

**Worked example:** A churn model is tested on 15 customers. 5 actually churned; 10 didn't. The model predicted churn for 6 of the 15.

| | Predicted churn | Predicted stay |
|---|---|---|
| **Actually churned (5)** | TP = 4 | FN = 1 |
| **Actually stayed (10)** | FP = 2 | TN = 8 |

- **Precision** (of everyone flagged as churning, how many really were): <!-- example: confusion-01-precision --> 0.67 (4 ÷ 6)
- **Recall** (of everyone who really churned, how many were caught): <!-- example: confusion-01-recall --> 0.80 (4 ÷ 5)
- **F1** (the harmonic mean of precision and recall, balancing both): <!-- example: confusion-01-f1 --> 0.73
- **Accuracy** (overall percent correct — included for comparison, but see above): <!-- example: confusion-01-accuracy --> 0.80 (12 ÷ 15)

```python
from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score, accuracy_score

actual    = [1,1,1,1,1,0,0,0,0,0,0,0,0,0,0]
predicted = [1,1,1,1,0,1,1,0,0,0,0,0,0,0,0]

print(confusion_matrix(actual, predicted))    # [[TN, FP], [FN, TP]] in sklearn's row/column order
print(precision_score(actual, predicted))     # 0.6666666666666666
print(recall_score(actual, predicted))        # 0.8
print(f1_score(actual, predicted))            # 0.7272727272727272
print(accuracy_score(actual, predicted))      # 0.8
```

:::simple
**One-line idea:** Precision and recall trade off against each other — pushing one up usually pushes the other down, and which one matters more depends entirely on the cost of each type of mistake.

**Try it in 2 minutes:** For a model flagging potential fraud for manual review, which mistake is usually more costly: missing real fraud (a false negative) or flagging innocent transactions for review (a false positive)?

**Answer:** It depends on the business, but missing real fraud (low recall) is often costlier than a false alarm that just means extra manual review (low precision) — which is why fraud systems often tune for high recall even at some cost to precision. The right answer always depends on what each type of mistake actually costs.
:::

**Common mistake + fix:** Optimising a model for the highest possible F1 score without asking which mistake (false positive or false negative) is actually more costly for this specific business problem. Fix: decide first whether missing a true case or wrongly flagging a false one is worse, then prioritise recall or precision accordingly — F1 is a reasonable default only when both mistakes cost roughly the same.

**Memory line:** Precision asks "of what I flagged, how much was right?" Recall asks "of what was really true, how much did I catch?" The right balance depends on which mistake costs more.

## ROC-AUC, Conceptually

**One-line idea:** ROC-AUC summarises how well a model separates the two classes across *every possible* decision threshold, not just one — a single number from 0.5 (no better than random) to 1.0 (perfect separation).

**Everyday comparison:** Instead of judging a bouncer's "is this person over 21" calls at one specific strictness setting, ROC-AUC judges them across every possible strictness setting at once — summarising how well they can tell the two groups apart overall, regardless of exactly where the line is drawn.

```python
from sklearn.metrics import roc_auc_score

# predict_proba gives a probability, not just a 0/1 label — ROC-AUC needs
# the probability to evaluate across every possible threshold
probabilities = model.predict_proba(X_test)[:, 1]
print(roc_auc_score(y_test, probabilities))
```

**Common mistake + fix:** Using ROC-AUC as the only metric on a heavily imbalanced dataset, where it can look deceptively good. Fix: pair ROC-AUC with precision/recall at the actual threshold you plan to use in production — ROC-AUC describes overall separating power, not performance at your specific decision point.

**Memory line:** ROC-AUC asks "how well can this model tell the classes apart, across every threshold?" It doesn't tell you performance at the one threshold you'll actually use.

## MAE and RMSE

**One-line idea:** For a model predicting a number (not a category), MAE (mean absolute error) and RMSE (root mean squared error) both measure how far off the predictions typically are — RMSE punishes big individual errors more heavily than MAE does.

**Everyday comparison:** If a weather forecaster is usually off by 1-2 degrees but occasionally off by 10 degrees on a freak day, MAE treats that one bad day proportionally to its size — RMSE (because it squares the errors first) treats that one 10-degree miss as disproportionately worse, since squaring amplifies big errors more than small ones.

**Worked example:** A house-price model predicts 5 houses (₹ lakh): actual = 50, 62, 75, 88, 95; predicted = 48, 65, 70, 90, 100. Errors: 2, −3, 5, −2, −5.

- **MAE:** <!-- example: houseprice-mae --> 3.4 (₹ lakh)
- **RMSE:** <!-- example: houseprice-rmse --> 3.66 (₹ lakh)

RMSE (3.66) being higher than MAE (3.4) here reflects that one of the errors (5 lakh) is noticeably bigger than the others — RMSE's squaring gives that one error more weight than MAE's simple averaging does.

```python
from sklearn.metrics import mean_absolute_error, root_mean_squared_error

actual    = [50, 62, 75, 88, 95]
predicted = [48, 65, 70, 90, 100]

print(mean_absolute_error(actual, predicted))      # 3.4
print(root_mean_squared_error(actual, predicted))  # 3.6606010435446254 — current scikit-learn API (1.4+)
```

**Common mistake + fix:** Using the outdated `mean_squared_error(y_true, y_pred, squared=False)` pattern for RMSE. Fix: use `root_mean_squared_error` directly — a dedicated function added in scikit-learn 1.4, per scikit-learn's current API docs.

**Memory line:** MAE treats every error proportionally. RMSE punishes big errors extra hard, since it squares them first. A large gap between MAE and RMSE is itself a signal that a few predictions are badly off.

## Thresholds and Class Imbalance

**One-line idea:** A classifier's 0.5 default decision threshold isn't special — moving it changes the precision/recall tradeoff, and on imbalanced data the default threshold is often wrong for the business problem.

**Everyday comparison:** A spam filter set to flag anything with even a 10% predicted chance of being spam will catch almost all spam (high recall) but wrongly flag a lot of real email too (low precision). Set to flag only 90%+ predicted spam, it'll rarely wrongly flag real email (high precision) but will let more actual spam through (lower recall). Same model, different threshold, very different behaviour.

```python
probabilities = model.predict_proba(X_test)[:, 1]
custom_predictions = (probabilities >= 0.3).astype(int)   # a non-default threshold, chosen deliberately
```

**Common mistake + fix:** Always using the default 0.5 threshold without considering the actual cost of false positives vs. false negatives for this problem. Fix: choose the threshold deliberately based on which mistake is costlier (see the precision/recall section above), and for severely imbalanced data, also consider resampling techniques or class weighting during training, not just a threshold adjustment after the fact.

**Memory line:** 0.5 is a default, not a rule. The right threshold depends on what each kind of mistake actually costs.

## Model Monitoring Basics

**One-line idea:** A model that performed well when it shipped can quietly get worse over time as the real world changes underneath it — monitoring catches that drift before it becomes a real business problem.

**Everyday comparison:** It's like a store's pricing strategy that worked great last year but hasn't adjusted for this year's changed customer habits — nobody necessarily broke anything, the world just moved, and the old strategy quietly stopped fitting it.

**Common mistake + fix:** Shipping a model and never checking its real-world performance again. Fix: track the model's prediction distribution and, where possible, its real-world accuracy over time — a sudden shift in either is the signal that retraining (or at least investigation) is due.

**Memory line:** A model's accuracy on launch day isn't a permanent fact. The world changes under it — monitor, don't assume it stays good forever.

## How Classic ML Relates to LLMs

**One-line idea:** Classic ML (what this technology covers) and LLMs are different tools solving different kinds of problems — but the evaluation discipline (train/test thinking, overfitting awareness, metrics beyond raw accuracy) carries over directly to evaluating LLM systems too.

Classic ML models like the ones on this page are usually small, trained on your own structured data, and predict a specific number or category. LLMs are enormous, pre-trained on huge amounts of general text, and generate open-ended text or decisions. The specific metrics differ — an LLM-based system is evaluated with the methods in `ai/ai-evals` (golden sets, LLM-as-judge) rather than a confusion matrix — but the underlying discipline is identical: never trust a number without a held-out test set, always compare against a baseline, and watch for leakage (an LLM eval set that's accidentally similar to data the model was trained on is the exact same failure mode as the leakage covered in Intermediate). The RAG systems covered in `ai/rag` also use classic retrieval-evaluation metrics (precision/recall at the retrieval step) that are the same mathematical ideas as this page's precision/recall section, just applied to "did we retrieve the right documents" instead of "did we predict the right class."

**Memory line:** The tools differ — small trained models here, huge pre-trained models there — but "never trust an untested number" is the same rule in both worlds.
