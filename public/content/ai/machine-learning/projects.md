# Machine Learning Fundamentals — Projects

Three practical projects with acceptance checks. Use any small tabular dataset you have access to, or a small built-in scikit-learn dataset if you don't have your own.

## Project 1: Predict Loan Default — With a Leakage Check

**The task:** Build a classifier predicting whether a loan defaults. Before training, list every candidate feature and explicitly mark which ones would actually be known *before* the loan is issued (safe) versus only known afterward (leakage). Train a baseline and a real model, and report precision/recall/F1 — not just accuracy, since default is usually a minority class.

**Acceptance checks:**
- [ ] Every candidate feature has an explicit "known before/after the decision point" note, not just an unexamined feature list.
- [ ] At least one feature is correctly identified and removed as leakage (or the project explains why none exist in this specific dataset).
- [ ] A baseline model's score is reported and compared against the real model's score.
- [ ] Precision, recall, and F1 are all reported, with a stated reason for which one matters most for this problem.

## Project 2: Churn Model — Precision/Recall Trade-off

**The task:** Build a churn classifier. Report its confusion matrix at the default threshold, then try at least two other thresholds and show how precision and recall change. Recommend a threshold with a stated business reason.

**Acceptance checks:**
- [ ] The confusion matrix (TP/FP/FN/TN) is shown at the default threshold, with precision/recall/F1 computed from it.
- [ ] At least two alternative thresholds are tried, with their precision/recall shown side by side with the default.
- [ ] The final threshold recommendation states explicitly whether a false positive (wrongly flagging a staying customer) or a false negative (missing a real churner) is treated as costlier, and why.
- [ ] Accuracy alone is never used as the deciding metric.

## Project 3: House Price Regression vs. a Baseline

**The task:** Build a regression model predicting house price from a small set of features. Compare it against a trivial baseline (always predicting the mean price). Report MAE and RMSE for both.

**Acceptance checks:**
- [ ] The baseline's MAE/RMSE (always predicting the mean) is computed and reported first.
- [ ] The real model's MAE/RMSE is reported and compared directly against the baseline's.
- [ ] If RMSE and MAE disagree noticeably in what they imply, the project explains why (a few unusually bad predictions, per the Advanced page).
- [ ] The report states the units clearly (e.g. "₹ lakh") for every error value.

**Memory line:** A finished project here reports a number next to a baseline, next to the right metric for the actual problem — never just a number on its own.
