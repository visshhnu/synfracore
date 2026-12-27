# Star schema: one fact table (order lines) and three dimensions.
import duckdb
con = duckdb.connect()
con.sql("""create table dim_product as
           select product_id, product_name, category from read_csv('products.csv')""")
con.sql("""create table dim_customer as
           select customer_id, city, state, segment from read_csv('customers.csv')""")
con.sql("""create table dim_date as
           select d::date as date_key, dayname(d) as day_name
           from range(date '2026-11-01', date '2026-11-08', interval 1 day) t(d)""")
con.sql("""create table fct_order_line as
           select i.order_id, i.line_no, i.product_id, o.customer_id,
                  cast(timezone('Asia/Kolkata', cast(o.order_ts as timestamptz)) as date) as date_key,
                  i.quantity, i.quantity * i.unit_price_inr as revenue_inr
           from read_csv('order_items.csv') i
           join (select * from read_csv('orders.csv')
                 qualify row_number() over (partition by order_id order by updated_at desc) = 1) o
             using (order_id)
           where o.status <> 'cancelled'""")
# Grain: one row per order line. Ask a business question across the star:
con.sql("""select d.day_name, p.category, sum(f.revenue_inr) as revenue_inr
           from fct_order_line f
           join dim_date d using (date_key)
           join dim_product p using (product_id)
           where d.date_key = date '2026-11-06'
           group by all order by revenue_inr desc""").show()
