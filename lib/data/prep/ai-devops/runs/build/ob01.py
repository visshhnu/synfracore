# Population Stability Index (PSI) for prompt length: training sample vs a
# week of live traffic. Bins are the training deciles.
import csv, math

def col(f, c):
    return [r[c] for r in csv.DictReader(open(f, newline=""))]

train = sorted(int(x) for x in col("prompts_train.csv", "prompt_tokens"))
live = [int(x) for x in col("prompts_live.csv", "prompt_tokens")]
edges = [train[len(train) * k // 10] for k in range(1, 10)]

def shares(values):
    counts = [0] * 10
    for v in values:
        counts[sum(v >= e for e in edges)] += 1
    return [max(c / len(values), 1e-4) for c in counts]

e, a = shares(train), shares(live)
psi = sum((ai - ei) * math.log(ai / ei) for ei, ai in zip(e, a))
print("bin  train  live")
for k, (ei, ai) in enumerate(zip(e, a)):
    print(f"{k + 1:>3}  {ei:.3f}  {ai:.3f}")
print(f"PSI = {psi:.3f}")
print("rule of thumb: < 0.1 stable, 0.1-0.25 watch, > 0.25 investigate")
