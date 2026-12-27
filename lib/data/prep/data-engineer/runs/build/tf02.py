# Parquet with DuckDB: write sorted, partitioned files, then prune with a filter.
import duckdb
con = duckdb.connect()
con.sql("""copy (select *, cast(timezone('Asia/Kolkata', cast(order_ts as timestamptz)) as date) as order_date
                from read_csv('orders.csv') order by order_ts)
           to 'orders_parquet' (format parquet, partition_by (order_date))""")
con.sql("""select replace(file, '\\', '/') as file from glob('orders_parquet/*/*.parquet') order by file""").show()
# Only one partition folder is read for this filter (Hive-style pruning):
con.sql("""select count(*) as orders_6_nov
           from read_parquet('orders_parquet/*/*.parquet', hive_partitioning = true)
           where order_date = date '2026-11-06'""").show()
con.sql("""select row_group_id, row_group_num_rows, path_in_schema as col, stats_min, stats_max
           from parquet_metadata('orders_parquet/order_date=2026-11-06/*.parquet')
           where path_in_schema = 'status'""").show()
