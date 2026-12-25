# Sweep the logs for every indicator in the feed: where did each one show up?
import csv
feed = [r for r in csv.DictReader(open("iocs.csv", encoding="utf-8")) if r["type"] in ("ipv4", "domain")]
logs = ["auth.log", "firewall.csv", "proxy.csv", "dns.csv", "cloudtrail.json", "signins.json"]
text = {f: open(f, encoding="utf-8").read() for f in logs}
for i in feed:
    where = [f"{f} ({text[f].count(i['value'])})" for f in logs if i["value"] in text[f]]
    print(f"{i['value']:22} {i['confidence']:6} -> {', '.join(where) if where else 'not seen'}")
