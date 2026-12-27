# Tumbling 1-hour windows by EVENT time vs by ARRIVAL time (purchases only).
import json
from collections import Counter
from datetime import datetime

def hour(ts):
    return datetime.fromisoformat(ts.replace("Z", "+00:00")).strftime("%H:00")

seen, by_event, by_arrival = set(), Counter(), Counter()
for line in open("clickstream.jsonl", encoding="utf-8"):
    e = json.loads(line)
    if e["event_type"] != "purchase" or e["event_id"] in seen:
        continue
    seen.add(e["event_id"])
    by_event[hour(e["event_ts"])] += 1
    by_arrival[hour(e["received_ts"])] += 1
print("hour(UTC)  by_event  by_arrival")
for h in sorted(set(by_event) | set(by_arrival)):
    print(f"{h}      {by_event[h]:>8}  {by_arrival[h]:>10}")
print("total     ", sum(by_event.values()), "  ", sum(by_arrival.values()))
