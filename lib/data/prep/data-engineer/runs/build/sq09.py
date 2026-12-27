# CTEs as named steps: average order value by customer segment (IST week).
import duckdb
duckdb.sql("""
  with orders as (            -- step 1: one row per order
    select * from read_csv('orders.csv')
    qualify row_number() over (partition by order_id order by updated_at desc) = 1
  ), valid as (               -- step 2: business rule
    select * from orders where status not in ('cancelled', 'returned')
  ), joined as (              -- step 3: add the segment
    select v.*, c.segment from valid v join read_csv('customers.csv') c using (customer_id)
  )
  select segment, count(*) as orders, round(avg(total_inr), 0) as avg_order_inr
  from joined group by segment order by avg_order_inr desc, segment
""").show()
