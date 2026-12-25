# Beaconing: regular intervals between requests from one source to one host.
import csv
from datetime import datetime
from statistics import mean, pstdev
seen = {}
for r in csv.DictReader(open("proxy.csv", encoding="utf-8")):
    seen.setdefault((r["src_ip"], r["host"]), []).append(datetime.strptime(r["time"], "%Y-%m-%dT%H:%M:%SZ"))
for (src, host), ts in sorted(seen.items()):
    if len(ts) < 20:
        continue
    gaps = [(b - a).total_seconds() for a, b in zip(ts, ts[1:])]
    m, sd = mean(gaps), pstdev(gaps)
    flag = "  <- regular: possible beacon" if sd / m < 0.1 else ""
    print(f"{src:12} -> {host:26} n={len(ts):3} mean gap {m:7.1f} s  jitter {sd / m:5.2f}{flag}")
