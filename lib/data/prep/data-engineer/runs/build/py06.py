# Validate rows before loading them: reject bad rows with a reason, keep going.
import csv
from dataclasses import dataclass
from datetime import datetime

STATUSES = {"placed", "shipped", "delivered", "cancelled", "returned"}

@dataclass(frozen=True)
class Order:
    order_id: str
    customer_id: str
    order_ts: datetime
    status: str
    total_inr: int

def parse(row: dict) -> Order:
    if not row["order_id"].startswith("O"):
        raise ValueError("bad order_id")
    if row["status"] not in STATUSES:
        raise ValueError(f"unknown status {row['status']!r}")
    total = int(row["total_inr"])
    if total <= 0:
        raise ValueError("total must be positive")
    return Order(row["order_id"], row["customer_id"], datetime.fromisoformat(row["order_ts"]), row["status"], total)

rows = list(csv.DictReader(open("orders_2026-11-08.csv", encoding="utf-8")))
rows[5]["status"] = "shiped"          # two bad rows, as a broken upstream would send them
rows[9]["total_inr"] = "-499"
good, bad = [], []
for n, row in enumerate(rows, start=2):   # line 1 is the header
    try:
        good.append(parse(row))
    except ValueError as e:
        bad.append((n, row["order_id"], str(e)))
print("valid:", len(good), "rejected:", len(bad))
for line, oid, why in bad:
    print(f"  line {line} {oid}: {why}")
