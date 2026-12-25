# Process tree on one host from 4688 events, linked by process id (NewProcessId -> ProcessId).
import csv
rows = [r for r in csv.DictReader(open("windows_security.csv", encoding="utf-8")) if r["EventID"] == "4688" and r["Computer"] == "SC07-WS-015"]
kids = {}
for r in rows:
    kids.setdefault(r["ProcessId"], []).append(r)
name = lambda p: p.split("\\")[-1]
def show(pid, depth):
    for r in sorted(kids.get(pid, []), key=lambda r: r["TimeCreated"]):
        cmd = r["CommandLine"] if depth > 1 else ""
        print(f"{'  ' * depth}{name(r['NewProcessName'])} ({r['NewProcessId']}) [{r['TimeCreated'][11:19]}Z] {cmd}".rstrip())
        show(r["NewProcessId"], depth + 1)
print("explorer.exe (0x1f40)")
show("0x1f40", 1)
