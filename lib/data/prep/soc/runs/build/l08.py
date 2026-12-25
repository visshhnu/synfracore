# Windows 4625 (failed logon): who, from where, and why (SubStatus).
import csv
from collections import Counter
REASON = {"0xC000006A": "wrong password", "0xC0000064": "no such user"}
c = Counter()
for r in csv.DictReader(open("windows_security.csv", encoding="utf-8")):
    if r["EventID"] == "4625":
        c[(r["TargetUserName"] if r["SubStatus"] != "0xC0000064" else "(unknown names)", r["IpAddress"], REASON.get(r["SubStatus"], r["SubStatus"]))] += 1
for (user, ip, why), n in c.most_common():
    print(f"{n:3}  {user:16} from {ip:12} {why}")
locks = [r for r in csv.DictReader(open("windows_security.csv", encoding="utf-8")) if r["EventID"] == "4740"]
for r in locks:
    print(f"4740 lockout: {r['TargetUserName']} at {r['TimeCreated']} on {r['Computer']}")
