# Flag p95 latency anomalies with a rolling z-score (window 30 minutes, |z| > 3).
import csv, statistics

rows = list(csv.DictReader(open("latency.csv", newline="")))
p95 = [int(r["p95_ms"]) for r in rows]
WINDOW, LIMIT = 30, 3.0
flagged = []
for i in range(WINDOW, len(p95)):
    past = p95[i - WINDOW:i]
    mean, sd = statistics.mean(past), statistics.stdev(past)
    z = (p95[i] - mean) / sd if sd else 0.0
    if abs(z) > LIMIT:
        flagged.append((rows[i]["ts"], p95[i], round(z, 1)))
print(f"minutes checked: {len(p95) - WINDOW}, flagged: {len(flagged)}")
for ts, v, z in flagged:
    print(f"{ts}  p95={v}ms  z={z}")
