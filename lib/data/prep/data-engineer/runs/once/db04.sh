# Build and test the whole project: models, snapshot and tests, in DAG order.
cd synframart_dbt
dbt build --profiles-dir . --no-use-colors
