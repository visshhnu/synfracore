# Keep only the latest version of each order (the extract re-sends old ones).
import duckdb
duckdb.sql("""
  create view orders_latest as
  select * from read_csv('orders.csv')
  qualify row_number() over (partition by order_id order by updated_at desc) = 1
""")
duckdb.sql("select count(*) as orders, count(distinct order_id) as distinct_ids from orders_latest").show()
duckdb.sql("select status, count(*) as orders from orders_latest group by status order by orders desc").show()
