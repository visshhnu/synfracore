# 4720 (account created) followed by 4732 (added to a local group) within 10 minutes.
import csv
from datetime import datetime, timedelta, timezone
t = lambda s: datetime.strptime(s, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
IST = timezone(timedelta(hours=5, minutes=30))
rows = list(csv.DictReader(open("windows_security.csv", encoding="utf-8")))
for c in (r for r in rows if r["EventID"] == "4720"):
    for g in (r for r in rows if r["EventID"] == "4732"):
        if c["TargetUserName"] in g["MemberName"] and timedelta(0) <= t(g["TimeCreated"]) - t(c["TimeCreated"]) <= timedelta(minutes=10):
            local = t(c["TimeCreated"]).astimezone(IST).strftime("%H:%M IST")
            print(f"{c['TargetUserName']} created by {c['SubjectUserName']} on {c['Computer']} at {c['TimeCreated']} ({local})")
            print(f"  added to {g['GroupName']} {int((t(g['TimeCreated']) - t(c['TimeCreated'])).total_seconds())} s later")
            later = [r for r in rows if r["TargetUserName"] == c["TargetUserName"] or r["SubjectUserName"] == c["TargetUserName"]]
            for r in later:
                if r["EventID"] not in ("4720",):
                    print(f"  then {r['EventID']} on {r['Computer']} at {r['TimeCreated']}")
