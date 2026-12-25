# Recreate the harmless lab file, hash it, and look the hash up in the intel feed.
import csv, hashlib
open("lab_file.txt", "w", encoding="utf-8", newline="\n").write("SynfraCore lab file: harmless text, not malware.\n")
h = hashlib.sha256(open("lab_file.txt", "rb").read()).hexdigest()
feed = {r["value"]: r for r in csv.DictReader(open("iocs.csv", encoding="utf-8"))}
print("sha256", h)
print("in feed:", f"yes ({feed[h]['confidence']} confidence, first seen {feed[h]['first_seen']})" if h in feed else "no")
