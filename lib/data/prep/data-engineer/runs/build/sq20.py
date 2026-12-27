# 3-day moving average of daily orders: ROWS frame vs RANGE frame.
import duckdb
duckdb.sql("""
  with daily as (
    select cast(timezone('Asia/Kolkata', cast(order_ts as timestamptz)) as date) as d,
           count(distinct order_id) as orders
    from read_csv('orders.csv') group by 1
  ), with_gap as (select * from daily where d <> date '2026-11-04')   -- pretend 4 Nov failed to load
  select d, orders,
         round(avg(orders) over (order by d rows between 2 preceding and current row), 1) as avg_3_rows,
         round(avg(orders) over (order by d range between interval 2 day preceding and current row), 1) as avg_3_days
  from with_gap order by d
""").show()
