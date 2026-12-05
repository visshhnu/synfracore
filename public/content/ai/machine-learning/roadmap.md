# Machine Learning Fundamentals — Learning Roadmap

**Estimated time to confident:** 3-4 weeks part-time — this technology builds working fluency in classic ML concepts, not a full ML-engineering specialization.

## Phase 1: Core Concepts (Week 1)
- What ML is, supervised vs. unsupervised, features/labels.
- Train/test split, the baseline-model habit, overfitting vs. underfitting.
- Practice: build a baseline model and a real model on any small built-in scikit-learn dataset, and explicitly compare train vs. test scores.

## Phase 2: Model Families and Pitfalls (Week 2)
- Linear/logistic regression, decision trees, random forests, gradient boosting (concepts), k-means.
- Cross-validation, feature scaling/encoding.
- Data leakage — spot it, fix it.
- Practice: take a dataset with a plausible leakage trap (like the churn example in Intermediate) and deliberately find and remove the leaking feature.

## Phase 3: Evaluation (Week 3)
- Accuracy's blind spot on imbalanced data.
- Precision, recall, F1, confusion matrix, ROC-AUC (concept).
- MAE/RMSE for regression problems.
- Thresholds, class imbalance, model monitoring basics.
- Practice: take any classifier you've built and report precision/recall/F1 instead of just accuracy — explain which metric matters most for that specific problem and why.

## Phase 4: Interview-Ready (Week 4)
- Work through every question in the Interview page out loud.
- Redo the Advanced page's confusion-matrix and MAE/RMSE worked examples from memory.
- Complete all 3 projects.

**Memory line:** The goal isn't memorising every scikit-learn function — it's being able to explain, for any model you build, how you know it actually works and what could be fooling you.
