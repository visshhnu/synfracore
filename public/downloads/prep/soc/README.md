# SOC Analyst & Blue Team workbook: practice files

All data is synthetic, for the fictional company SynfraCore Retail 07. Addresses come only from the documentation ranges 192.0.2.0/24 (internal), 198.51.100.0/24 (known external) and 203.0.113.0/24 (hostile); domains are example.com and example.net. Nothing here is a real indicator or real malware.

Time zones: auth.log uses the server's local time (IST, UTC+05:30) with no zone or year, as syslog does. Every other file uses UTC (a trailing Z). Convert before you build a timeline.

| File | What it is |
|---|---|
| auth.log | Linux SSH and sudo log from sc07-web01 (internet-facing) |
| windows_security.csv | Windows Security events (4624, 4625, 4688, 4720, 4732, 4740, 1102) |
| proxy.csv | Web proxy log |
| dns.csv | DNS resolver log |
| firewall.csv | Perimeter firewall log |
| cloudtrail.json | AWS CloudTrail records (account 123456789012, the AWS documentation example) |
| signins.json | Microsoft Entra ID sign-in records |
| email_headers.txt | Headers of three emails, separated by a blank line |
| k8s_audit.jsonl | Kubernetes API audit events, one JSON object per line |
| edr_heartbeat.csv | Last check-in of 120 EDR agents |
| changes.csv | Approved changes for the night |
| assets.csv | Asset list: owner, criticality and role by IP |
| iocs.csv | A small threat-intelligence feed (lab values) |
| beacon.pcap | A short packet capture (classic pcap format) |
