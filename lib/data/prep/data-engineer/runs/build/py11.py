# Parquet: write the orders with a schema, then read only the metadata.
import pyarrow.csv as pv
import pyarrow.parquet as pq

table = pv.read_csv("orders.csv")
pq.write_table(table, "orders.parquet", row_group_size=500, compression="zstd")
meta = pq.ParquetFile("orders.parquet").metadata
print("rows:", meta.num_rows, "| row groups:", meta.num_row_groups, "| columns:", meta.num_columns)
print(pq.read_schema("orders.parquet").to_string(show_schema_metadata=False))
rg = meta.row_group(0).column(4)
print("row group 0, column", rg.path_in_schema, "| min:", rg.statistics.min, "| max:", rg.statistics.max)
