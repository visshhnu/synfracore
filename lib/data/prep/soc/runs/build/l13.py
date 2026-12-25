# DNS: very long query names, grouped by source and parent domain.
import csv
from collections import defaultdict
long = defaultdict(list)
for r in csv.DictReader(open("dns.csv", encoding="utf-8")):
    first = r["query"].split(".")[0]
    if len(first) >= 40:
        parent = ".".join(r["query"].split(".")[-3:])
        long[(r["src_ip"], parent, r["qtype"])].append(len(r["query"]))
for (src, parent, qtype), lens in long.items():
    print(f"{src} -> *.{parent} ({qtype}): {len(lens)} queries, name length {min(lens)}-{max(lens)}")
print("NXDOMAIN answers:", sum(1 for r in csv.DictReader(open("dns.csv", encoding="utf-8")) if r["rcode"] == "NXDOMAIN"))
