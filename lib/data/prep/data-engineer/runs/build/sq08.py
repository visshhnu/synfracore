# Funnel for 7 Nov: how many sessions reached each step?
import duckdb
duckdb.sql("""
  with steps as (
    select session_id,
           max(event_type = 'product_view')   as viewed,
           max(event_type = 'add_to_cart')    as carted,
           max(event_type = 'checkout_start') as checkout,
           max(event_type = 'purchase')       as purchased
    from read_json('clickstream.jsonl') group by session_id
  )
  select count(*) as sessions,
         count(*) filter (viewed)    as viewed_product,
         count(*) filter (carted)    as added_to_cart,
         count(*) filter (checkout)  as started_checkout,
         count(*) filter (purchased) as purchased,
         round(100.0 * count(*) filter (purchased) / count(*), 1) as conversion_pct
  from steps
""").show()
