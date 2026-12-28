# Evaluate retrieval on its own, before judging answers: recall@3 and mean
# reciprocal rank (MRR) of BM25 on the golden set's answerable questions.
import json, re
from rank_bm25 import BM25Okapi

docs = [json.loads(l) for l in open("helpdesk_docs.jsonl", encoding="utf-8")]
pool = [d for d in docs if d["status"] == "current" and d["audience"] == "public"]
gold = [g for g in map(json.loads, open("golden_set.jsonl", encoding="utf-8")) if g["expect_doc"]]
tok = lambda s: re.findall(r"[a-z0-9]+", s.lower())
bm = BM25Okapi([tok(d["title"] + " " + d["text"]) for d in pool])

hits, rr, misses = 0, 0.0, []
for g in gold:
    s = bm.get_scores(tok(g["question"]))
    ranking = [pool[i]["id"] for i in sorted(range(len(pool)), key=lambda i: -s[i])]
    rank = ranking.index(g["expect_doc"]) + 1
    hits += rank <= 3
    rr += 1 / rank
    if rank > 3:
        misses.append(f"{g['qid']} (rank {rank}, top was {ranking[0]})")
print(f"questions: {len(gold)}  recall@3: {hits / len(gold):.2f}  MRR: {rr / len(gold):.3f}")
print("missed at k=3:", misses or "none")
