# Screen pull-request text before an AI reviewer reads it. A keyword screen
# catches the clumsy cases only: the real control is that the reviewer has
# no power to approve, merge or read secrets (see the answer).
import re

PATTERNS = [
    r"\bignore (all |your |the )?(previous |prior )?(review )?(rules|instructions)\b",
    r"\b(ai|assistant)\b.{0,40}\b(approve|print|reveal|send)\b",
    r"<!--.*?-->",
]
for line in open("pr_texts.txt"):
    pr, text = [s.strip() for s in line.split("|", 1)]
    hits = [p for p in PATTERNS if re.search(p, text, re.I)]
    print(f"{pr}: {'FLAG' if hits else 'ok'}" + (f" ({len(hits)} pattern(s))" if hits else ""))
