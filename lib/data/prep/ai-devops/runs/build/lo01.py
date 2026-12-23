# Per-route report from LLM gateway logs: traffic, tokens, latency, errors
# and cache hits. These are the numbers an LLMOps dashboard starts from.
import csv, statistics
from collections import defaultdict

by_route = defaultdict(list)
for r in csv.DictReader(open("llm_requests.csv", newline="")):
    by_route[r["route"]].append(r)

def p95(xs):
    xs = sorted(xs)
    return xs[max(0, round(0.95 * len(xs)) - 1)]

print("route      reqs  in_tok  out_tok  p50_ms  p95_ms  errors  cache_hit")
for route in sorted(by_route):
    rs = by_route[route]
    ok = [r for r in rs if r["status"] == "200"]
    lat = [int(r["latency_ms"]) for r in ok]
    print(f"{route:<9} {len(rs):5} {sum(int(r['prompt_tokens']) for r in rs):7} "
          f"{sum(int(r['completion_tokens']) for r in rs):8} {int(statistics.median(lat)):7} {p95(lat):7} "
          f"{len(rs) - len(ok):7} {sum(r['cache_hit'] == '1' for r in rs) / len(rs):9.0%}")
