# Freshness: is each table as new as the dashboard needs? (Checked as of
# 2026-11-08 09:00 IST; orders must be under 12 hours old, clicks under 2.)
import duckdb
duckdb.sql("""
  with checks as (
    select 'orders' as tbl, max(cast(order_ts as timestamptz)) as newest, interval 12 hour as allowed from read_csv('orders.csv')
    union all
    select 'clickstream', max(cast(event_ts as timestamptz)), interval 2 hour from read_json('clickstream.jsonl')
  )
  select tbl,
         strftime(timezone('Asia/Kolkata', newest), '%Y-%m-%d %H:%M') as newest_ist,
         timestamptz '2026-11-08 09:00:00+05:30' - newest as age,
         case when timestamptz '2026-11-08 09:00:00+05:30' - newest <= allowed then 'PASS' else 'FAIL' end as freshness
  from checks order by tbl
""").show()
