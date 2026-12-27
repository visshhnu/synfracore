# Incremental load: MERGE the 8 Nov batch into the orders table.
import duckdb
con = duckdb.connect()
con.sql("""create table orders as select * from read_csv('orders.csv')
           qualify row_number() over (partition by order_id order by updated_at desc) = 1""")
con.sql("create table batch as select * from read_csv('orders_2026-11-08.csv')")
print("before:", con.sql("select count(*) from orders").fetchall()[0][0], "orders")
con.sql("""
  merge into orders as t
  using batch as s
  on t.order_id = s.order_id
  when matched and s.updated_at > t.updated_at then update set status = s.status, updated_at = s.updated_at
  when not matched then insert *
""")
print("after: ", con.sql("select count(*) from orders").fetchall()[0][0], "orders")
# Run the same MERGE again: nothing changes (idempotent).
con.sql("""
  merge into orders as t using batch as s on t.order_id = s.order_id
  when matched and s.updated_at > t.updated_at then update set status = s.status, updated_at = s.updated_at
  when not matched then insert *
""")
print("re-run:", con.sql("select count(*) from orders").fetchall()[0][0], "orders")
# What the MERGE did: rows that now carry a batch row's updated_at.
con.sql("""select case when s.order_id in (select order_id from read_csv('orders.csv')) then 'updated' else 'inserted' end as action,
                  t.status, count(*) as orders
           from batch s join orders t on t.order_id = s.order_id and t.updated_at = s.updated_at
           group by all order by action, t.status""").show()
