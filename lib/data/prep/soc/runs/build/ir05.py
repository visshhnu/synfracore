# One UTC timeline for the night, from four logs with two time formats.
import csv, json, re
from datetime import datetime, timedelta, timezone
IST = timezone(timedelta(hours=5, minutes=30))
U = lambda s: datetime.strptime(s, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
ev = []
for e in json.load(open("signins.json", encoding="utf-8")):
    if e["userPrincipalName"].startswith("anil.r") and U(e["createdDateTime"]).astimezone(IST).hour < 6:
        ev.append((U(e["createdDateTime"]), "Entra ID", f"anil.r signs in from {e['location']['city']} ({e['ipAddress']}), {e['authenticationRequirement']}"))
for r in csv.DictReader(open("windows_security.csv", encoding="utf-8")):
    t = U(r["TimeCreated"])
    if t.astimezone(IST).hour < 6:
        what = {"4624": f"logon type {r['LogonType']} by {r['TargetUserName']} from {r['IpAddress']}", "4720": f"account {r['TargetUserName']} created by {r['SubjectUserName']}",
                "4732": f"{r['MemberName'].split(',')[0][3:]} added to {r['GroupName']}", "1102": f"Security log cleared by {r['SubjectUserName']}"}[r["EventID"]]
        ev.append((t, r["Computer"], f"{r['EventID']} {what}"))
ups = [r for r in csv.DictReader(open("proxy.csv", encoding="utf-8")) if r["host"] == "files.example.net"]
gb = sum(int(r["bytes_out"]) for r in ups) / 1e9
ev.append((U(ups[0]["time"]), "proxy", f"first upload to files.example.net ({len(ups)} uploads, {gb:.2f} GB in total)"))
ev.append((U(ups[-1]["time"]), "proxy", "last upload to files.example.net"))
for line in open("auth.log", encoding="utf-8"):
    if "useradd" in line or "Accepted password" in line:
        local = datetime.strptime("2026 " + line[:15], "%Y %b %d %H:%M:%S").replace(tzinfo=IST)
        ev.append((local.astimezone(timezone.utc), "sc07-web01", re.sub(r"^.*?: +", "", line.strip())))
for t, src, what in sorted(ev):
    print(f"{t:%Y-%m-%dT%H:%M:%SZ}  {t.astimezone(IST):%H:%M IST}  {src:11} {what}")
