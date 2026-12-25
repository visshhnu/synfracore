# Proxy: data sent out at night (00:00-06:00 IST), by source and destination.
import csv
from datetime import datetime, timedelta, timezone
IST = timezone(timedelta(hours=5, minutes=30))
tot = {}
for r in csv.DictReader(open("proxy.csv", encoding="utf-8")):
    local = datetime.strptime(r["time"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc).astimezone(IST)
    if local.hour < 6:
        k = (r["src_ip"], r["user"], r["host"])
        n, b, first, last = tot.get(k, (0, 0, local, local))
        tot[k] = (n + 1, b + int(r["bytes_out"]), min(first, local), max(last, local))
for (ip, user, host), (n, b, first, last) in sorted(tot.items(), key=lambda x: -x[1][1]):
    print(f"{ip} {user:12} -> {host:20} {n:3} requests {b / 1e9:5.2f} GB out  {first:%H:%M}-{last:%H:%M} IST")
