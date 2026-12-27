# Sessionise the clickstream: a new session starts after 30 minutes of quiet.
# (The app's own session_id is ignored here on purpose.)
import duckdb
duckdb.sql("""
  with e as (
    select distinct event_id, customer_id, cast(event_ts as timestamptz) as ts
    from read_json('clickstream.jsonl') where customer_id is not null
  ), marked as (
    select *, case when ts - lag(ts) over (partition by customer_id order by ts)
                        <= interval 30 minute then 0 else 1 end as new_session
    from e
  ), numbered as (
    select *, sum(new_session) over (partition by customer_id order by ts) as session_no
    from marked
  )
  select count(distinct customer_id) as customers,
         count(distinct (customer_id, session_no)) as sessions,
         round(count(*) / count(distinct (customer_id, session_no)), 2) as events_per_session
  from numbered
""").show()
