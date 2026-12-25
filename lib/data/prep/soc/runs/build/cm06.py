# S3: bucket policies that allow everyone, and public-access blocks removed.
import json
for e in json.load(open("cloudtrail.json", encoding="utf-8"))["Records"]:
    rp = e.get("requestParameters") or {}
    if e["eventName"] == "DeletePublicAccessBlock":
        print(f"{e['eventTime']} public access block REMOVED on {rp['bucketName']}")
    if e["eventName"] == "PutBucketPolicy":
        for s in rp["bucketPolicy"]["Statement"]:
            if s["Effect"] == "Allow" and s["Principal"] in ("*", {"AWS": "*"}):
                print(f"{e['eventTime']} {rp['bucketName']}: policy allows ANYONE to {s['Action']} on {s['Resource']}")
reads = [e for e in json.load(open("cloudtrail.json", encoding="utf-8"))["Records"] if e["eventName"] == "GetObject"]
print(f"GetObject calls after that: {len(reads)}, from {sorted({e['sourceIPAddress'] for e in reads})}")
