# 20 EDR agents offline: group by site and version, and compare with the change log.
import csv
from collections import Counter
rows = list(csv.DictReader(open("edr_heartbeat.csv", encoding="utf-8")))
off = [r for r in rows if r["status"] == "offline"]
print(f"{len(off)} of {len(rows)} agents offline")
for (site, ver), n in Counter((r["site"], r["agent_version"]) for r in off).items():
    print(f"  {n} at {site}, agent {ver}, last seen {min(r['last_seen'] for r in off)} to {max(r['last_seen'] for r in off)}")
print("other agents on 7.4.0:", sum(1 for r in rows if r["agent_version"] == "7.4.0" and r["status"] != "offline"))
for c in csv.DictReader(open("changes.csv", encoding="utf-8")):
    if c["start"] <= min(r["last_seen"] for r in off) <= c["end"]:
        print(f"change in that window: {c['change_id']} {c['start']}-{c['end']} {c['summary']} ({c['owner']})")
