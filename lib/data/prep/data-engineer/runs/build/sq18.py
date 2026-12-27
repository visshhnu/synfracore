# Pivot: successful payment amount by method and day (IST), with FILTER.
import duckdb
duckdb.sql("""
  select cast(timezone('Asia/Kolkata', cast(paid_ts as timestamptz)) as date) as paid_date,
         sum(amount_inr) filter (where method = 'upi')        as upi_inr,
         sum(amount_inr) filter (where method = 'card')       as card_inr,
         sum(amount_inr) filter (where method = 'netbanking') as netbanking_inr,
         sum(amount_inr) filter (where method = 'cod')        as cod_inr
  from read_csv('payments.csv')
  where status = 'success'
  group by paid_date order by paid_date
""").show()
