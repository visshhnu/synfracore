# Snapshot (SCD type 2): the customer list as of 1 Nov, then as of 7 Nov.
# stg_customers is rebuilt with each as_of, then snapshotted.
cd synframart_dbt
for as_of in "2026-11-01T23:59:59+05:30" "2026-11-07T23:59:59+05:30"; do
  dbt run --profiles-dir . --no-use-colors --quiet --select stg_customers --vars "{as_of: \"$as_of\"}"
  dbt snapshot --profiles-dir . --no-use-colors --quiet --vars "{as_of: \"$as_of\"}"
done
python -c "
import duckdb
c = duckdb.connect('synframart.duckdb')
print('snapshot rows:', c.sql('select count(*) from customers_snapshot').fetchall()[0][0])
print('closed versions (dbt_valid_to set):', c.sql('select count(*) from customers_snapshot where dbt_valid_to is not null').fetchall()[0][0])
for row in c.sql('''select customer_id, city, segment, dbt_valid_to is null as is_current
                    from customers_snapshot
                    where customer_id = (select customer_id from customers_snapshot group by 1 having count(*) = 2 order by 1 limit 1)
                    order by dbt_valid_from''').fetchall():
    print(' ', row)
"
