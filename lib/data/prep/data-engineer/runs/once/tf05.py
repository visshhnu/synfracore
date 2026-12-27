# Apache Iceberg with pyiceberg and a local SQLite catalog: create, append,
# evolve the schema, then read an older snapshot.
import os
import pyarrow.csv as pv
from pyiceberg.catalog.sql import SqlCatalog
from pyiceberg.types import StringType

os.makedirs("warehouse", exist_ok=True)
catalog = SqlCatalog("local", uri="sqlite:///warehouse/catalog.db", warehouse="file:warehouse")
catalog.create_namespace("synframart")
batch = pv.read_csv("orders_2026-11-08.csv").select(["order_id", "status", "total_inr"])
table = catalog.create_table("synframart.orders", schema=batch.schema)
table.append(batch.slice(0, 100))
first = table.current_snapshot().snapshot_id
with table.update_schema() as change:               # add a column: no data rewrite
    change.add_column("channel", StringType())
full = pv.read_csv("orders_2026-11-08.csv").select(["order_id", "status", "total_inr", "channel"])
table.append(full.slice(100))
print("snapshots:", len(table.snapshots()))
print("rows now:", table.scan().to_arrow().num_rows)
print("rows at first snapshot:", table.scan(snapshot_id=first).to_arrow().num_rows)
print("columns:", [f.name for f in table.schema().fields])
print("rows with no channel (written before the column existed):", table.scan().to_arrow().column("channel").null_count)
