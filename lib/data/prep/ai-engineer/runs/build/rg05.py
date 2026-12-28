# Keyword retrieval with BM25 over paragraph chunks of the help-centre docs.
import json, re
from rank_bm25 import BM25Okapi

docs = [json.loads(l) for l in open("helpdesk_docs.jsonl", encoding="utf-8")]
chunks = [(d["id"], p) for d in docs for p in d["text"].split("\n\n") if not p.startswith("## ")]
tok = lambda s: re.findall(r"[a-z0-9]+", s.lower())
bm25 = BM25Okapi([tok(t) for _, t in chunks])

for q in ["how long does the password reset link work",
          "api rate limit business plan 429",
          "money back after buying a yearly plan"]:
    scores = bm25.get_scores(tok(q))
    top = sorted(range(len(chunks)), key=lambda i: -scores[i])[:3]
    print(q)
    for i in top:
        print(f"  {scores[i]:6.2f}  {chunks[i][0]}  {chunks[i][1][:60]!r}")
