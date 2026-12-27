# Time zones: the same orders counted by UTC date and by IST date.
import duckdb
duckdb.sql("""
  with o as (select distinct order_id, cast(order_ts as timestamptz) as ts from read_csv('orders.csv'))
  select 'UTC date' as counted_by, cast(timezone('UTC', ts) as date) as d, count(*) as orders
  from o where cast(timezone('UTC', ts) as date) in (date '2026-11-01', date '2026-11-02') group by all
  union all
  select 'IST date', cast(timezone('Asia/Kolkata', ts) as date), count(*)
  from o where cast(timezone('Asia/Kolkata', ts) as date) in (date '2026-11-01', date '2026-11-02') group by all
  order by counted_by, d
""").show()
