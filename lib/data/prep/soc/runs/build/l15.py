# CloudTrail: the calls a SOC should look at first.
import json
WATCH = {"ConsoleLogin", "CreateAccessKey", "AttachUserPolicy", "CreateUser", "DeletePublicAccessBlock", "PutBucketPolicy", "StopLogging", "DeleteTrail"}
for e in json.load(open("cloudtrail.json", encoding="utf-8"))["Records"]:
    if e["eventName"] not in WATCH:
        continue
    who = e["userIdentity"].get("userName", e["userIdentity"]["type"])
    note = ""
    if e["eventName"] == "ConsoleLogin":
        note = f"MFA={e['additionalEventData']['MFAUsed']}"
        if note == "MFA=Yes":
            continue
    if "errorCode" in e:
        note = e["errorCode"]
    rp = e.get("requestParameters") or {}
    target = rp.get("userName") or rp.get("bucketName") or rp.get("name", "")
    print(f"{e['eventTime']} {who:10} {e['sourceIPAddress']:13} {e['eventName']:24} {target} {note}".rstrip())
