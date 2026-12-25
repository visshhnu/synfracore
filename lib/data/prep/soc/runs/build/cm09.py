# Kubernetes audit log: anonymous access, exec into pods, cluster-wide secret reads, new bindings.
import json
for line in open("k8s_audit.jsonl", encoding="utf-8"):
    e = json.loads(line)
    o, u, code = e["objectRef"], e["user"]["username"], e["responseStatus"]["code"]
    why = ""
    if u == "system:anonymous":
        why = "anonymous request"
    elif o.get("subresource") == "exec":
        why = "exec into a pod"
    elif o["resource"] == "secrets" and "namespace" not in o:
        why = "secrets read in ALL namespaces"
    elif o["resource"] == "clusterrolebindings" and e["verb"] == "create":
        why = "new cluster-wide role binding"
    if why:
        print(f"{e['requestReceivedTimestamp']} {u:32} {e['verb']:6} {e['requestURI']:52} {code}  {why}")
