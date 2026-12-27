# Top 3 products by units sold in each category (ties share a rank).
import duckdb
duckdb.sql("""
  with units as (
    select p.category, p.product_name, sum(i.quantity) as units
    from read_csv('order_items.csv') i join read_csv('products.csv') p using (product_id)
    group by all
  )
  select category, dense_rank() over (partition by category order by units desc) as rnk,
         product_name, units
  from units
  qualify rnk <= 3
  order by category, rnk, product_name
""").show(max_rows=40)
