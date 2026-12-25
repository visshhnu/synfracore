# CloudTrail: where each access key was used from, and what it did.
import json
from collections import defaultdict
use = defaultdict(lambda: defaultdict(list))
for e in json.load(open("cloudtrail.json", encoding="utf-8"))["Records"]:
    key = e["userIdentity"].get("accessKeyId")
    if key:
        use[(key, e["userIdentity"]["userName"])][e["sourceIPAddress"]].append(e["eventName"] + ("!" if "errorCode" in e else ""))
for (key, user), ips in use.items():
    print(f"{key} ({user})")
    for ip, names in ips.items():
        print(f"  from {ip}: {len(names)} calls: {', '.join(dict.fromkeys(names))}")
print("(! = the call was denied)")
