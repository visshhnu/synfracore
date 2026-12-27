# Reconcile: do order header totals equal the sum of their lines?
import duckdb
duckdb.sql("""
  with o as (select * from read_csv('orders.csv')
             qualify row_number() over (partition by order_id order by updated_at desc) = 1),
       l as (select order_id, sum(quantity * unit_price_inr) as lines_inr
             from read_csv('order_items.csv') group by order_id)
  select o.order_id, o.total_inr, l.lines_inr, o.total_inr - l.lines_inr as diff_inr
  from o join l using (order_id)
  where o.total_inr <> l.lines_inr
  order by o.order_id
""").show()
