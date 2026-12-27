# Incremental model: build once, append the 8 Nov batch to the source,
# then run fct_orders again. Only orders updated after the newest
# updated_at already in the table are reprocessed.
cd synframart_dbt
dbt run --profiles-dir . --no-use-colors --quiet --select +fct_orders
python -c "import duckdb; print('fct_orders rows:', duckdb.connect('synframart.duckdb').sql('select count(*) from fct_orders').fetchall()[0][0])"
tail -n +2 ../orders_2026-11-08.csv >> ../orders.csv
dbt run --profiles-dir . --no-use-colors --select fct_orders
python -c "import duckdb; c = duckdb.connect('synframart.duckdb'); print('fct_orders rows:', c.sql('select count(*) from fct_orders').fetchall()[0][0]); print('updated on 8 Nov:', c.sql(\"select count(*) from fct_orders where cast(updated_at as date) = date '2026-11-08'\").fetchall()[0][0])"
