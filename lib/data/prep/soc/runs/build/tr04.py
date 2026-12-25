# Enrich the night's alert addresses: asset owner and criticality, and threat-intel matches.
import csv
assets = {r["ip"]: r for r in csv.DictReader(open("assets.csv", encoding="utf-8"))}
intel = {r["value"]: r for r in csv.DictReader(open("iocs.csv", encoding="utf-8"))}
alerts = [("SSH success after 500 failures", "203.0.113.45", "192.0.2.5"),
          ("Port scan", "203.0.113.23", "192.0.2.5"),
          ("Large upload at night", "192.0.2.30", "files.example.net"),
          ("Repeated failed logons", "192.0.2.77", "192.0.2.10"),
          ("Unknown user names", "192.0.2.90", "192.0.2.30")]
for name, src, dst in alerts:
    print(name)
    for role, v in (("source", src), ("target", dst)):
        a, i = assets.get(v), intel.get(v)
        asset = f"{a['host']} ({a['role']}, {a['criticality']}, owner {a['owner']})" if a else "not in asset list"
        hit = f"; intel: {i['confidence']} confidence, first seen {i['first_seen']}" if i else ""
        print(f"  {role:6} {v:18} {asset}{hit}")
