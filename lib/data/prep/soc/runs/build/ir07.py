# Evidence manifest: SHA-256 and size of every collected file, for the chain of custody.
import hashlib, os
for f in sorted(os.listdir(".")):
    if f.endswith((".log", ".csv", ".json", ".jsonl", ".txt", ".pcap")):
        data = open(f, "rb").read()
        print(f"{hashlib.sha256(data).hexdigest()}  {len(data):7}  {f}")
