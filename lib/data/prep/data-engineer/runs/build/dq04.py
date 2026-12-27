# Volume check: flag a day whose orders are far below the trailing median.
import duckdb
duckdb.sql("""
  with daily as (
    select cast(timezone('Asia/Kolkata', cast(order_ts as timestamptz)) as date) as d,
           count(distinct order_id) as orders
    from read_csv('orders.csv') group by 1
  ), scored as (
    select d, orders,
           median(orders) over (order by d rows between 3 preceding and 1 preceding) as trailing_median
    from daily
  )
  select d, orders, trailing_median,
         case when orders < 0.6 * trailing_median then 'ALERT' else 'ok' end as volume
  from scored order by d
""").show()
