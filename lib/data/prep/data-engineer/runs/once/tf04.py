# Delta Lake with delta-rs (pip install deltalake): write, update, time travel.
import pyarrow.csv as pv
from deltalake import DeltaTable, write_deltalake

orders = pv.read_csv("orders_2026-11-08.csv").select(["order_id", "status", "total_inr"])
write_deltalake("delta_orders", orders)                        # version 0
dt = DeltaTable("delta_orders")
dt.update(predicate="status = 'placed'", updates={"status": "'confirmed'"})   # version 1
dt = DeltaTable("delta_orders")
print("current version:", dt.version())
print("now   :", sorted(dt.to_pyarrow_table().column("status").value_counts().to_pylist(), key=lambda d: d["values"]))
old = DeltaTable("delta_orders", version=0)
print("v0    :", sorted(old.to_pyarrow_table().column("status").value_counts().to_pylist(), key=lambda d: d["values"]))
print("history:", [h["operation"] for h in dt.history()])
