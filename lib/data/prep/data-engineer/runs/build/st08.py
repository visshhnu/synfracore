# Apply CDC events to a table: order by lsn, then create / update / delete.
import json

events = [json.loads(line) for line in open("cdc_orders.jsonl", encoding="utf-8")]
arrival = [e["lsn"] for e in events]
print("events:", len(events), "| arrived in lsn order:", arrival == sorted(arrival))

table = {}
for e in sorted(events, key=lambda e: e["lsn"]):
    if e["op"] in ("r", "c", "u"):
        table[e["after"]["order_id"]] = e["after"]
    elif e["op"] == "d":
        table.pop(e["before"]["order_id"], None)
print("rows after replay:", len(table))
for oid in sorted(table):
    print(" ", oid, table[oid]["status"], table[oid]["total_inr"])

# The wrong way: apply in arrival order and compare.
wrong = {}
for e in events:
    if e["op"] == "d":
        wrong.pop(e["before"]["order_id"], None)
    else:
        wrong[e["after"]["order_id"]] = e["after"]
print("rows that differ if applied in arrival order:", sorted(k for k in table if wrong.get(k) != table[k]))
