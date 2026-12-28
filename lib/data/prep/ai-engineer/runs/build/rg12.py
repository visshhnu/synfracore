# "The bot cites the old refund policy": retrieval finds BOTH versions, and
# the old one ranks first for this wording. Filter on status (and prefer the
# newest version of a document) before ranking, not after the answer.
import json, re
from rank_bm25 import BM25Okapi

docs = [json.loads(l) for l in open("helpdesk_docs.jsonl", encoding="utf-8")]
tok = lambda s: re.findall(r"[a-z0-9]+", s.lower())
q = "full refund annual plans within days of purchase"

def search(pool):
    bm = BM25Okapi([tok(d["title"] + " " + d["text"]) for d in pool])
    s = bm.get_scores(tok(q))
    return [(round(float(s[i]), 2), pool[i]["id"], pool[i]["status"], pool[i]["updated"]) for i in sorted(range(len(pool)), key=lambda i: -s[i])[:3]]

print("all docs:      ", search(docs))
current = [d for d in docs if d["status"] == "current"]
print("current only:  ", search(current))
