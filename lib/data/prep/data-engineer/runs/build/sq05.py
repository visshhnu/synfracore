# Orders per day and the change from the day before: find the bad day.
import duckdb
duckdb.sql("""
  with daily as (
    select cast(timezone('Asia/Kolkata', cast(order_ts as timestamptz)) as date) as order_date,
           count(distinct order_id) as orders
    from read_csv('orders.csv') group by 1
  )
  select order_date, orders,
         orders - lag(orders) over (order by order_date) as change,
         round(100.0 * orders / avg(orders) over (), 1) as pct_of_week_avg
  from daily order by order_date
""").show()
