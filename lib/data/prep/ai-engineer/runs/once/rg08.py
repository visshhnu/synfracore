# Hybrid search: run BM25 (keywords) and dense retrieval (meaning) side by
# side and merge the two rankings with reciprocal rank fusion (RRF, k=60).
# Then measure recall@3 on the golden set for each method.
import json, re
import numpy as np
from fastembed import TextEmbedding
from rank_bm25 import BM25Okapi

docs = [json.loads(l) for l in open("helpdesk_docs.jsonl", encoding="utf-8")]
pool = [d for d in docs if d["status"] == "current" and d["audience"] == "public"]
gold = [g for g in map(json.loads, open("golden_set.jsonl", encoding="utf-8")) if g["expect_doc"]]
texts = [d["title"] + "\n" + d["text"] for d in pool]
tok = lambda s: re.findall(r"[a-z0-9]+", s.lower())
bm = BM25Okapi([tok(t) for t in texts])
model = TextEmbedding("BAAI/bge-small-en-v1.5")
dv = np.array(list(model.embed(texts)))
dv /= np.linalg.norm(dv, axis=1, keepdims=True)

def rankings(q):
    b = bm.get_scores(tok(q))
    qv = np.array(list(model.embed([q])))[0]
    d = dv @ (qv / np.linalg.norm(qv))
    rb = sorted(range(len(pool)), key=lambda i: -b[i])
    rd = sorted(range(len(pool)), key=lambda i: -d[i])
    fused = {i: 1 / (60 + rb.index(i) + 1) + 1 / (60 + rd.index(i) + 1) for i in range(len(pool))}
    rh = sorted(fused, key=lambda i: -fused[i])
    return {"bm25": rb, "dense": rd, "hybrid": rh}

# The golden questions reuse the docs' own words. Paraphrases, as users
# really write, are the harder test.
HARD = [("money back after buying a yearly plan", "KB-001"), ("my phone is gone and I can't sign in", "KB-004"),
        ("we stopped paying and now nobody can edit", "KB-009"), ("how do I bring back a note I binned last week", "KB-016"),
        ("cheaper price for college kids", "KB-018"), ("too many requests error from our script", "KB-013")]
for label, qs in [("golden set", [(g["question"], g["expect_doc"]) for g in gold]), ("paraphrases", HARD)]:
    hits = {"bm25": 0, "dense": 0, "hybrid": 0}
    for q, want in qs:
        for name, r in rankings(q).items():
            hits[name] += want in [pool[i]["id"] for i in r[:3]]
    print(f"recall@3, {label} ({len(qs)}):", {k: round(v / len(qs), 2) for k, v in hits.items()})
