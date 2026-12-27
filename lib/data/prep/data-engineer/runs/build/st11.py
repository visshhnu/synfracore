# At-least-once delivery means repeats: count them, then drop them by event_id.
import json
from collections import Counter

ids = Counter(json.loads(l)["event_id"] for l in open("clickstream.jsonl", encoding="utf-8"))
repeats = {k: v for k, v in ids.items() if v > 1}
print("lines:", sum(ids.values()), "| unique events:", len(ids), "| repeated ids:", len(repeats))
print("first three repeated ids:", sorted(repeats)[:3])
