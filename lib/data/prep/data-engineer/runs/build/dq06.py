# Profile a table before trusting it: nulls, distinct values, ranges.
import duckdb
duckdb.sql("""
  select count(*) as rows,
         count(*) - count(customer_id) as null_customer,
         count(distinct session_id) as sessions,
         count(distinct event_type) as event_types,
         count(*) - count(product_id) as null_product,
         min(event_ts) as first_event, max(event_ts) as last_event
  from read_json('clickstream.jsonl')
""").show()
