# SCD type 2: keep every version of a customer's city and segment,
# with valid_from / valid_to and an is_current flag.
import duckdb
con = duckdb.connect()
con.sql("""create table versions as
  select customer_id, city, segment, cast(updated_at as timestamptz) as valid_from
  from read_csv('customers.csv')
  union all
  select customer_id, city, segment, cast(updated_at as timestamptz)
  from read_csv('customer_updates.csv')""")
con.sql("""create table dim_customer_scd2 as
  select customer_id, city, segment, valid_from,
         lead(valid_from) over (partition by customer_id order by valid_from) as valid_to,
         lead(valid_from) over (partition by customer_id order by valid_from) is null as is_current
  from versions""")
con.sql("""select count(*) as rows, count(distinct customer_id) as customers,
                  count(*) filter (where is_current) as current_rows
           from dim_customer_scd2""").show()
# One customer who changed twice: three versions.
con.sql("""select customer_id, city, segment,
                  strftime(timezone('Asia/Kolkata', valid_from), '%Y-%m-%d %H:%M') as valid_from_ist,
                  coalesce(strftime(timezone('Asia/Kolkata', valid_to), '%Y-%m-%d %H:%M'), '-') as valid_to_ist,
                  is_current
           from dim_customer_scd2
           where customer_id = (select customer_id from read_csv('customer_updates.csv')
                                group by customer_id having count(*) = 2 order by customer_id limit 1)
           order by valid_from""").show()
