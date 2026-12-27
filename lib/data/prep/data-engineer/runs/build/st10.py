# Late data: with a 30-minute watermark, which events would a streaming job drop?
import json
from datetime import datetime, timedelta

ts = lambda s: datetime.fromisoformat(s.replace("Z", "+00:00"))
WATERMARK = timedelta(minutes=30)
events = sorted((json.loads(l) for l in open("clickstream.jsonl", encoding="utf-8")), key=lambda e: (e["received_ts"], e["event_id"]))
max_event_time = None
on_time = late_kept = dropped = 0
lateness = []
for e in events:
    et, rt = ts(e["event_ts"]), ts(e["received_ts"])
    if max_event_time is None or et > max_event_time:
        max_event_time = et
    if rt - et > timedelta(minutes=5):
        lateness.append((rt - et).total_seconds() / 60)
    if et >= max_event_time - WATERMARK:
        on_time += 1 if rt - et <= timedelta(minutes=5) else 0
        late_kept += 1 if rt - et > timedelta(minutes=5) else 0
    else:
        dropped += 1
print("events:", len(events))
print("arrived within 5 min:", on_time)
print("late but inside the watermark:", late_kept)
print("behind the watermark (dropped):", dropped)
print("lateness of late events, minutes: min", round(min(lateness)), "max", round(max(lateness)))
