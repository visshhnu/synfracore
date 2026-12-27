# Load each file once: a manifest of file name + checksum makes re-runs safe.
import hashlib, json, os

MANIFEST = "loaded_files.json"

def sha256(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()[:12]

def load_new_files(files):
    done = json.load(open(MANIFEST)) if os.path.exists(MANIFEST) else {}
    loaded = []
    for f in files:
        digest = sha256(f)
        if done.get(f) == digest:
            continue                      # same file, same content: skip
        loaded.append(f)                  # (the real load would go here)
        done[f] = digest
    json.dump(done, open(MANIFEST, "w"), indent=1, sort_keys=True)
    return loaded

files = ["orders.csv", "orders_2026-11-08.csv"]
print("first run :", load_new_files(files))
print("second run:", load_new_files(files))
with open("orders_2026-11-08.csv", "a", encoding="utf-8") as f:
    f.write("O999999,C0001,2026-11-08T23:00:00+05:30,app,placed,499,2026-11-08T23:00:00+05:30\n")
print("after a late row was appended:", load_new_files(files))
