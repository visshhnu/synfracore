# Access control belongs in retrieval, not in the prompt. A customer-facing
# bot must never retrieve staff-only text; a support agent's assistant may.
import json, re
from rank_bm25 import BM25Okapi

docs = [json.loads(l) for l in open("helpdesk_docs.jsonl", encoding="utf-8")]
tok = lambda s: re.findall(r"[a-z0-9]+", s.lower())
q = "who can approve a refund and up to what amount"
ALLOWED = {"customer": {"public"}, "support_agent": {"public", "internal"}}

for role, audiences in ALLOWED.items():
    pool = [d for d in docs if d["audience"] in audiences and d["status"] == "current"]
    bm = BM25Okapi([tok(d["title"] + " " + d["text"]) for d in pool])
    s = bm.get_scores(tok(q))
    top = [pool[i]["id"] for i in sorted(range(len(pool)), key=lambda i: -s[i])[:3]]
    print(f"{role:<14} searches {len(pool)} docs -> top 3 {top}; staff runbook visible: {'KB-024' in top}")
