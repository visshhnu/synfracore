# Fill a context budget: keep the best-ranked chunks that fit, never cut a
# chunk in half, and always keep room for the answer. Token counts here are a
# rough estimate (4 characters per token); use the provider's token-counting
# endpoint for real numbers.
import json

docs = {d["id"]: d for d in map(json.loads, open("helpdesk_docs.jsonl", encoding="utf-8"))}
ranked = ["KB-001", "KB-019", "KB-024", "KB-002", "KB-007", "KB-008"]  # from retrieval
BUDGET = 700            # tokens for retrieved text in this prompt
est = lambda s: (len(s) + 3) // 4

used, kept, skipped = 0, [], []
for doc_id in ranked:
    d = docs[doc_id]
    if d["audience"] != "public" or d["status"] != "current":
        skipped.append(f"{doc_id} ({d['audience']}, {d['status']})")
        continue
    t = est(d["text"])
    if used + t > BUDGET:
        skipped.append(f"{doc_id} (needs {t}, {BUDGET - used} left)")
        continue
    kept.append(doc_id)
    used += t
print("kept:", kept, f"~{used} tokens")
print("skipped:", skipped)
