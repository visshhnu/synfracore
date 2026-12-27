# Gaps and islands: each customer's longest run of consecutive order days.
import duckdb
duckdb.sql("""
  with days as (
    select distinct customer_id,
           cast(timezone('Asia/Kolkata', cast(order_ts as timestamptz)) as date) as d
    from read_csv('orders.csv')
  ), islands as (
    select customer_id, d,
           d - cast(row_number() over (partition by customer_id order by d) as integer) as grp
    from days
  ), runs as (
    select customer_id, min(d) as first_day, max(d) as last_day, count(*) as days
    from islands group by customer_id, grp
  )
  select customer_id, first_day, last_day, days
  from runs where days >= 3
  order by days desc, customer_id, first_day
""").show(max_rows=8)
