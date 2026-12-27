# Orphans: orders whose customer does not exist, and orders with no lines.
import duckdb
duckdb.sql("""
  select o.order_id, o.customer_id
  from read_csv('orders.csv') o
  anti join read_csv('customers.csv') c using (customer_id)
  group by all order by o.order_id
""").show()
duckdb.sql("""
  select count(*) as orders_without_lines
  from (select distinct order_id from read_csv('orders.csv')) o
  anti join read_csv('order_items.csv') i using (order_id)
""").show()
