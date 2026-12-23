# Two more drift checks on the same data: the two-sample Kolmogorov-Smirnov
# statistic for prompt length, and the change in language mix.
import csv
from collections import Counter

def load(f):
    rows = list(csv.DictReader(open(f, newline="")))
    return [int(r["prompt_tokens"]) for r in rows], Counter(r["language"] for r in rows)

(t, tl), (l, ll) = load("prompts_train.csv"), load("prompts_live.csv")
ts, ls = sorted(t), sorted(l)
d, i, j = 0.0, 0, 0
while i < len(ts) and j < len(ls):
    x = min(ts[i], ls[j])
    while i < len(ts) and ts[i] == x:
        i += 1
    while j < len(ls) and ls[j] == x:
        j += 1
    d = max(d, abs(i / len(ts) - j / len(ls)))
n, m = len(ts), len(ls)
crit = 1.36 * ((n + m) / (n * m)) ** 0.5  # 5% level, large samples
print(f"KS D = {d:.3f} (critical value at 5%: {crit:.3f}) -> {'drift' if d > crit else 'no drift'}")
print("language  train  live")
for lang in sorted(tl):
    print(f"{lang:<8}  {tl[lang] / n:.2f}   {ll[lang] / m:.2f}")
