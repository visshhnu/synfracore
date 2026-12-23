# Turn 36 alert notifications into incidents: same service + alert name,
# and less than 10 minutes since the previous one, is the same incident.
import csv
from datetime import datetime

GAP = 10 * 60
open_by_key, incidents = {}, []
for a in csv.DictReader(open("alerts.csv", newline="")):
    t = datetime.fromisoformat(a["ts"].replace("Z", "+00:00")).timestamp()
    key = (a["service"], a["alertname"])
    inc = open_by_key.get(key)
    if inc and t - inc["last"] < GAP:
        inc["count"] += 1
        inc["last"] = t
    else:
        inc = {"key": key, "first": a["ts"], "last": t, "count": 1, "severity": a["severity"]}
        open_by_key[key] = inc
        incidents.append(inc)
print(f"36 notifications -> {len(incidents)} incidents")
for i in incidents:
    svc, name = i["key"]
    print(f"{i['first']}  {svc:<9} {name:<20} {i['severity']:<8} x{i['count']}")
