# Capacity from measured numbers (no prices): output tokens per second per
# stream, and how many concurrent streams a target load needs (Little's law:
# concurrency = arrival rate x time in system).
import csv, statistics

rows = [r for r in csv.DictReader(open("llm_requests.csv", newline=""))
        if r["status"] == "200" and r["cache_hit"] == "0" and r["route"] == "chat"]
tps = [int(r["completion_tokens"]) / (int(r["latency_ms"]) / 1000) for r in rows]
lat = statistics.mean(int(r["latency_ms"]) for r in rows) / 1000
print(f"chat requests (uncached, ok): {len(rows)}")
print(f"output tokens/s per stream: median {statistics.median(tps):.1f}")
print(f"mean latency: {lat:.2f} s")
for rps in (2, 5, 10):
    need = rps * lat
    print(f"target {rps:>2} req/s -> about {need:.0f} concurrent streams in flight")
