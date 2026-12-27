# The small-files problem: 30 tiny appends, then compaction (OPTIMIZE).
import pyarrow.csv as pv
from deltalake import DeltaTable, write_deltalake

batch = pv.read_csv("orders_2026-11-08.csv").select(["order_id", "status", "total_inr"])
for i in range(30):                                   # e.g. a stream writing every minute
    write_deltalake("events", batch.slice(i * 4, 4), mode="append")
dt = DeltaTable("events")
print("files before:", len(dt.file_uris()), "| rows:", dt.to_pyarrow_table().num_rows)
metrics = dt.optimize.compact()
dt = DeltaTable("events")
print("files after :", len(dt.file_uris()), "| rows:", dt.to_pyarrow_table().num_rows)
print("compaction removed", metrics["numFilesRemoved"], "files and added", metrics["numFilesAdded"])
print("old files are kept for time travel until VACUUM removes them")
