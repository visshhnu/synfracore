# Detect an agent that loops: the same tool with the same arguments, or no
# new information, several times in a row. The calls below are a SCRIPTED
# trace (not a real model).
import json
from collections import Counter

trace = [
    ("search_docs", {"query": "refund annual"}),
    ("read_doc", {"doc_id": "KB-002"}),
    ("search_docs", {"query": "refund annual"}),
    ("read_doc", {"doc_id": "KB-002"}),
    ("search_docs", {"query": "refund annual"}),
]
seen, MAX_REPEAT = Counter(), 2
for step, (tool, args) in enumerate(trace, 1):
    key = tool + json.dumps(args, sort_keys=True)
    seen[key] += 1
    print(f"step {step}: {tool} {args} (seen {seen[key]}x)")
    if seen[key] > MAX_REPEAT:
        print(f"stop at step {step}: repeated call, hand over to a person with the trace")
        break
