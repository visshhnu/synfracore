# Group log lines into templates: mask the parts that change (numbers, ids,
# hashes) so 240 lines become a handful of patterns to read.
import re
from collections import Counter

MASKS = [
    (re.compile(r"key=prompt:[0-9a-f]+"), "key=prompt:<hash>"),
    (re.compile(r"llm-serve-[0-9a-z]+"), "llm-serve-<pod>"),
    (re.compile(r"tenant=t\d+"), "tenant=<t>"),
    (re.compile(r"\b\d+(ms|s)\b"), r"<n>\1"),
    (re.compile(r"\b\d+\b"), "<n>"),
]
counts = Counter()
for line in open("app.log"):
    msg = line.split(" ", 1)[1].strip()  # drop the timestamp
    for rx, rep in MASKS:
        msg = rx.sub(rep, msg)
    counts[msg] += 1
print(f"{sum(counts.values())} lines -> {len(counts)} templates")
for msg, n in counts.most_common():
    print(f"{n:4}  {msg}")
