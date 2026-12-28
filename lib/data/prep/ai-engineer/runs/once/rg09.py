# Rerank: take the top 6 BM25 candidates and reorder them with a small local
# cross-encoder (Xenova/ms-marco-MiniLM-L-6-v2 via fastembed, CPU), which
# reads the question and each passage together.
import json, re
from fastembed.rerank.cross_encoder import TextCrossEncoder
from rank_bm25 import BM25Okapi

docs = [json.loads(l) for l in open("helpdesk_docs.jsonl", encoding="utf-8")]
pool = [d for d in docs if d["status"] == "current" and d["audience"] == "public"]
tok = lambda s: re.findall(r"[a-z0-9]+", s.lower())
bm = BM25Okapi([tok(d["title"] + " " + d["text"]) for d in pool])
reranker = TextCrossEncoder("Xenova/ms-marco-MiniLM-L-6-v2")

q = "I lost my phone and my recovery codes, how do I get back in?"
s = bm.get_scores(tok(q))
cand = sorted(range(len(pool)), key=lambda i: -s[i])[:6]
print("BM25 order:  ", [pool[i]["id"] for i in cand])
rs = list(reranker.rerank(q, [pool[i]["text"] for i in cand]))
order = [cand[j] for j in sorted(range(len(cand)), key=lambda j: -rs[j])]
print("after rerank:", [pool[i]["id"] for i in order])
print("top passage:", pool[order[0]]["title"])
