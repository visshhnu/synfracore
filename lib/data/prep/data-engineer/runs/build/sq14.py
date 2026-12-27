# Read a query plan: what runs first, and where the join and filter go.
import duckdb
con = duckdb.connect()
con.sql("create table orders as select * from read_csv('orders.csv')")
con.sql("create table items as select * from read_csv('order_items.csv')")
plan = con.sql("""
  explain
  select o.channel, sum(i.quantity) as units
  from orders o join items i using (order_id)
  where o.status = 'delivered'
  group by o.channel
""").fetchall()[0][1]
print(plan)
