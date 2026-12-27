# Revenue per day (IST) and its running total for the week.
import duckdb
duckdb.sql("""
  with o as (
    select *, cast(timezone('Asia/Kolkata', cast(order_ts as timestamptz)) as date) as order_date
    from read_csv('orders.csv')
    qualify row_number() over (partition by order_id order by updated_at desc) = 1
  )
  select order_date, sum(total_inr) as revenue_inr,
         sum(sum(total_inr)) over (order by order_date) as running_total_inr
  from o where status <> 'cancelled'
  group by order_date order by order_date
""").show()
