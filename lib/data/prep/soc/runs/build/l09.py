# Windows 4688: an Office program starting a shell, and what that shell started.
import csv
rows = [r for r in csv.DictReader(open("windows_security.csv", encoding="utf-8")) if r["EventID"] == "4688"]
name = lambda p: p.split("\\")[-1].lower()
OFFICE = {"winword.exe", "excel.exe", "powerpnt.exe", "outlook.exe"}
SHELLS = {"cmd.exe", "powershell.exe", "wscript.exe", "mshta.exe"}
hits = [r for r in rows if name(r["ParentProcessName"]) in OFFICE and name(r["NewProcessName"]) in SHELLS]
for h in hits:
    print(f"{h['TimeCreated']} {h['Computer']} {h['SubjectUserName']}: {name(h['ParentProcessName'])} -> {name(h['NewProcessName'])}")
    pid = h["NewProcessId"]
    for r in rows:
        if r["Computer"] == h["Computer"] and r["ProcessId"] == pid:
            print(f"   {r['TimeCreated']} {name(r['ParentProcessName'])} -> {name(r['NewProcessName'])}: {r['CommandLine']}")
            pid = r["NewProcessId"]
print(f"{len(hits)} Office -> shell start(s) in {len(rows)} process starts")
