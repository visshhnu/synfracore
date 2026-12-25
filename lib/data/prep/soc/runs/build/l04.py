# For each source address: failed passwords, then the first success after them.
import re
fails, first_ok = {}, {}
for line in open("auth.log", encoding="utf-8"):
    m = re.search(r"(Failed|Accepted) (password|publickey) for (?:invalid user )?(\S+) from (\S+)", line)
    if not m:
        continue
    result, method, user, ip = m.groups()
    if result == "Failed":
        fails[ip] = fails.get(ip, 0) + 1
    elif ip in fails and ip not in first_ok:
        first_ok[ip] = (line[:15], user, method)
for ip, n in sorted(fails.items(), key=lambda x: -x[1]):
    ok = first_ok.get(ip)
    after = f"then SUCCESS at {ok[0]} as {ok[1]} ({ok[2]})" if ok else "no success"
    print(f"{ip:15} {n:4} failed, {after}")
