# Severity = asset criticality x attack stage (a simple, explainable matrix).
CRIT = {"critical": 4, "high": 3, "medium": 2, "low": 1}
STAGE = {"recon": 1, "noise": 1, "delivery": 2, "initial access": 3, "command and control": 3, "privilege change": 4, "exfiltration": 4}
alerts = [("New admin account on SC07-DC01 at 02:07 IST", "critical", "privilege change"),
          ("2.96 GB to files.example.net from SC07-FS01 at night", "high", "exfiltration"),
          ("SSH success after 500 failures on sc07-web01", "high", "initial access"),
          ("Beacon every 60 s from SC07-WS-015", "medium", "command and control"),
          ("Port scan of sc07-web01, 3 open ports", "high", "recon"),
          ("meera.k locked out after 40 failures", "medium", "noise")]
def sev(score):
    return "P1" if score >= 12 else "P2" if score >= 6 else "P3" if score >= 3 else "P4"
for name, crit, stage in sorted(alerts, key=lambda a: -CRIT[a[1]] * STAGE[a[2]]):
    s = CRIT[crit] * STAGE[stage]
    print(f"{sev(s)}  {CRIT[crit]} x {STAGE[stage]} = {s:2}  {name} ({stage})")
