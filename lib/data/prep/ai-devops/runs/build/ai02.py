# The same series with a robust detector: rolling median and MAD (median
# absolute deviation), which one huge spike cannot drag along.
import csv, statistics

rows = list(csv.DictReader(open("latency.csv", newline="")))
p95 = [int(r["p95_ms"]) for r in rows]
WINDOW, LIMIT = 30, 5.0
events, current = [], None
for i in range(WINDOW, len(p95)):
    past = p95[i - WINDOW:i]
    med = statistics.median(past)
    mad = statistics.median(abs(x - med) for x in past) or 1
    score = (p95[i] - med) / (1.4826 * mad)
    if score > LIMIT:
        if current and current["end"] == i - 1:
            current["end"] = i
        else:
            current = {"start": i, "end": i}
            events.append(current)
print(f"anomalous minutes grouped into {len(events)} event(s)")
for e in events:
    s, t = rows[e["start"]]["ts"], rows[e["end"]]["ts"]
    peak = max(p95[e["start"]:e["end"] + 1])
    print(f"{s} -> {t}  ({e['end'] - e['start'] + 1} min, peak p95 {peak}ms)")
