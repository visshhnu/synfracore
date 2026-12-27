# Find skew before Spark does: how uneven are the join keys on 6 Nov?
# (Spark is not run here; the same counts tell you which key will make one
# task run far longer than the others after a shuffle.)
import duckdb
duckdb.sql("""
  with lines as (
    select i.product_id
    from read_csv('order_items.csv') i
    join (select distinct order_id, order_ts from read_csv('orders.csv')) o using (order_id)
    where cast(timezone('Asia/Kolkata', cast(o.order_ts as timestamptz)) as date) = date '2026-11-06'
  ), counts as (select product_id, count(*) as lines from lines group by product_id)
  select count(*) as keys, sum(lines) as lines, max(lines) as biggest_key,
         round(median(lines), 1) as median_key,
         round(max(lines) / median(lines), 1) as biggest_vs_median,
         arg_max(product_id, lines) as hot_key
  from counts
""").show()
