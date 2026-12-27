# How many rows in orders.csv are exact duplicates of another row?
import duckdb
duckdb.sql("""
  with o as (select * from read_csv('orders.csv'))
  select (select count(*) from o)                    as rows_in_file,
         (select count(*) from (select distinct * from o)) as distinct_rows,
         (select count(distinct order_id) from o)    as distinct_orders
""").show()
