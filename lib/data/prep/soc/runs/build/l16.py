# Entra ID sign-ins: impossible travel (speed between two successful sign-ins).
import json
from datetime import datetime
from math import asin, cos, radians, sin, sqrt
def km(a, b):
    la1, lo1, la2, lo2 = map(radians, (a["latitude"], a["longitude"], b["latitude"], b["longitude"]))
    h = sin((la2 - la1) / 2) ** 2 + cos(la1) * cos(la2) * sin((lo2 - lo1) / 2) ** 2
    return 2 * 6371 * asin(sqrt(h))
t = lambda s: datetime.strptime(s, "%Y-%m-%dT%H:%M:%SZ")
last = {}
for e in sorted(json.load(open("signins.json", encoding="utf-8")), key=lambda e: e["createdDateTime"]):
    if e["status"]["errorCode"] != 0:
        continue
    u, here = e["userPrincipalName"], e["location"]
    if u in last:
        prev = last[u]
        hours = (t(e["createdDateTime"]) - t(prev["createdDateTime"])).total_seconds() / 3600
        d = km(prev["location"]["geoCoordinates"], here["geoCoordinates"])
        if hours > 0 and d / hours > 1000:
            print(f"{u}: {prev['location']['city']} {prev['createdDateTime']} ({prev['ipAddress']}) -> {here['city']} {e['createdDateTime']} ({e['ipAddress']})")
            print(f"  {d:.0f} km in {hours * 60:.0f} min = {d / hours:.0f} km/h; second sign-in: {e['appDisplayName']}, {e['authenticationRequirement']}")
    last[u] = e
