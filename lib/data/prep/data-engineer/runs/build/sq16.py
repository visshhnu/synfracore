# The NOT IN trap: one NULL in the list makes NOT IN return nothing.
import duckdb
con = duckdb.connect()
con.sql("create table clicks as select * from read_json('clickstream.jsonl')")
con.sql("create table customers as select * from read_csv('customers.csv')")
print("NOT IN    :", con.sql("""select count(*) from customers
      where customer_id not in (select customer_id from clicks)""").fetchall()[0][0])
print("NOT EXISTS:", con.sql("""select count(*) from customers c
      where not exists (select 1 from clicks k where k.customer_id = c.customer_id)""").fetchall()[0][0])
print("nulls in clicks.customer_id:", con.sql("select count(*) from clicks where customer_id is null").fetchall()[0][0])
