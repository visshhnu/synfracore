# Machine Learning Fundamentals — Intermediate

## Linear and Logistic Regression

**One-line idea:** Linear regression predicts a number (a price, a score); logistic regression predicts a probability between 0 and 1, usually turned into a yes/no decision at some threshold.

**Everyday comparison:** Predicting a house's exact sale price is a linear-regression problem — the output is a continuous number. Predicting whether a loan applicant will default is a logistic-regression problem — the output is a probability ("73% likely to default"), which you then turn into a decision ("deny" if over some threshold).

This technology's sibling, `data/statistics`, already covers linear regression's slope/intercept/R² math in depth (`Intermediate` page) — this is the same math, applied as an ML model rather than a one-off analysis.

```python
from sklearn.linear_model import LinearRegression, LogisticRegression

# Linear regression: predicting a continuous number
reg = LinearRegression().fit(X_train, y_train_price)

# Logistic regression: predicting a probability / class
clf = LogisticRegression().fit(X_train, y_train_label)
probability_of_default = clf.predict_proba(X_test)[:, 1]   # probability of class "1"
```

**Common mistake + fix:** Using linear regression to predict a yes/no outcome directly (its raw output can go below 0 or above 1, which makes no sense as a probability). Fix: use logistic regression for classification problems — it's built specifically to output a valid 0-1 probability.

**Memory line:** Predicting a number → linear regression. Predicting a probability/category → logistic regression.

## Decision Trees, Random Forests, and Gradient Boosting

**One-line idea:** A decision tree asks a sequence of yes/no questions to reach a prediction; a random forest averages many different trees to reduce any one tree's mistakes; gradient boosting builds trees one at a time, each one specifically targeting the previous trees' errors.

**Everyday comparison:** A single decision tree is like one doctor's diagnosis based on a checklist of questions — useful, but one doctor can have blind spots. A random forest is like asking 100 different doctors the same checklist and going with the majority opinion — individual blind spots tend to cancel out. Gradient boosting is like a team of specialists where each new specialist is brought in specifically to catch what the previous specialists got wrong.

```python
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier

tree = DecisionTreeClassifier(max_depth=4, random_state=42).fit(X_train, y_train)
forest = RandomForestClassifier(n_estimators=100, random_state=42).fit(X_train, y_train)
boosted = GradientBoostingClassifier(random_state=42).fit(X_train, y_train)
```

**Common mistake + fix:** Letting a single decision tree grow very deep, "because it fits the training data perfectly." Fix: a very deep single tree is a classic overfitting trap (see Fundamentals) — limit its depth, or just use a random forest/gradient boosting model instead, which handle this tradeoff far better by design.

**Memory line:** One tree can memorise. A forest of trees averages out individual mistakes. Boosting specifically chases down what's still being gotten wrong.

## K-Means Clustering

**One-line idea:** K-means is an unsupervised method that groups data points into k clusters, based purely on how close points are to each other — with no labeled "correct" group to learn from.

**Everyday comparison:** Given a pile of customer purchase histories with no existing segment labels, k-means groups customers who buy similarly into the same cluster — much like sorting a mixed box of fruit into piles by size and color, without anyone telling you in advance what the "correct" piles are.

```python
from sklearn.cluster import KMeans

kmeans = KMeans(n_clusters=3, random_state=42, n_init=10)
cluster_labels = kmeans.fit_predict(X)   # which of the 3 clusters each row falls into
```

**Common mistake + fix:** Picking the number of clusters (k) arbitrarily, with no justification. Fix: use a method like the elbow method (plotting within-cluster distance against different k values) or domain knowledge about how many genuinely distinct groups make business sense, rather than guessing.

**Memory line:** K-means finds groups by closeness alone — it has no idea what a "correct" group even means, so the number of groups (k) has to come from you.

## Cross-Validation

**One-line idea:** Instead of one single train/test split, cross-validation repeats the split several times on different slices of the data and averages the results — giving a far more reliable performance estimate than any single split.

**Everyday comparison:** Judging a cricket batter's form from a single innings is unreliable — one great or terrible day skews the picture. Looking at their average across 5 different matches gives a much steadier read. 5-fold cross-validation does the same thing: it trains and tests 5 times on 5 different slices of the data, then averages.

```python
from sklearn.model_selection import cross_val_score
from sklearn.linear_model import LogisticRegression

scores = cross_val_score(LogisticRegression(max_iter=1000), X, y, cv=5)
print(scores.mean(), scores.std())   # average performance across 5 different splits, and how much it varies
```

**Common mistake + fix:** Trusting a single train/test split's score, especially on a small dataset where one unlucky split could over- or under-state performance. Fix: use cross-validation (typically 5 or 10 folds) whenever the dataset is small enough that a single split's luck could matter.

**Memory line:** One split can be lucky or unlucky. Cross-validation averages across several splits, which is far harder to get lucky (or unlucky) on all at once.

## Feature Scaling and Encoding

**One-line idea:** Many models are sensitive to the *scale* of numeric features (a feature measured in thousands vs. one measured in single digits), and none of them understand raw text categories — both problems need fixing before training.

**Everyday comparison:** Comparing "annual income in rupees" (lakhs) directly against "years of experience" (single digits) without scaling is like judging two runners' speed by raw distance covered, when one ran a marathon and the other ran to the corner shop — the numbers aren't on a comparable footing until you adjust for scale.

```python
from sklearn.preprocessing import StandardScaler, OneHotEncoder

# Scaling: puts numeric features on a comparable scale (mean 0, std 1)
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X_numeric)

# Encoding: turns a text category ("North"/"South"/"East"/"West") into
# numbers a model can actually use
encoder = OneHotEncoder(sparse_output=False)
X_encoded = encoder.fit_transform(X_categorical)
```

**Common mistake + fix:** Feeding a raw text column (like "region") directly into a model that expects numbers, or feeding wildly different-scale numeric columns into a model sensitive to scale (like k-means or logistic regression with regularization). Fix: encode every categorical column and scale numeric columns before training — check your specific model's documentation for whether scaling actually matters for it (tree-based models like random forests are scale-insensitive; many others aren't).

**Memory line:** Models can't read text categories directly, and many care about numeric scale. Encode the categories, scale the numbers, before training — not after something looks wrong.

## Data Leakage

**One-line idea:** Data leakage is when information that wouldn't actually be available at prediction time sneaks into training — making the model look great in testing and then fail in the real world, because that information isn't there when it actually needs to predict.

**Everyday comparison:** It's like a student who "practices" an exam using a worked solution sheet with the final answers already written at the top of each problem — they'll ace the practice sheet by reading the answer, not by solving the problem, and then fail a real exam that doesn't come with answers attached.

**Concrete example:** A model predicts whether a customer will churn (cancel their subscription) next month. One of its features is "number of support tickets filed in the cancellation month." That feature is a form of leakage — a customer who's already decided to cancel often files a final support ticket, so this feature is really just "did they already decide to leave," not a predictor available *before* the decision happened. A model trained with this feature will look excellent in testing (because the leak is in both train and test data) and then fail in production, where you need to predict churn *before* it happens, not after.

```python
# Leaky: this feature only exists because the customer already churned
df["had_cancellation_month_ticket"] = ...   # DON'T include this

# Fix: only use data genuinely available BEFORE the prediction point —
# e.g. ticket counts from the 3 months before, not the churn month itself
df["ticket_count_prior_3_months"] = ...
```

**Common mistake + fix:** Including any feature derived from data that overlaps with, or comes after, the moment you'd actually need to make the prediction. Fix: for every single feature, explicitly ask "would this value actually exist and be known at the moment I need to make this prediction in the real world?" — if the honest answer is no, it's leakage, no matter how predictive it looks in testing.

**Memory line:** If a feature is suspiciously predictive, check whether it secretly contains the answer from the future. A model that looks great in testing and fails in production almost always has a leak somewhere.
