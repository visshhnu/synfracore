# SynfraMart practice files (Data Engineer workbook)

SynfraMart is a fictional Indian e-commerce company. Every row is
synthetic, made from a fixed seed by scripts/prep/de-data.mjs: no real
people, customers or companies. Customer e-mail addresses use example.com.
Order times are IST (+05:30); clickstream times are UTC (Z).

| File | What it is |
|---|---|
| orders.csv | Orders 1–7 Nov 2026 as the source system exported them, with re-sent old versions and duplicate rows |
| order_items.csv | Order lines: product, quantity, unit price |
| customers.csv | 400 customers: city, state, segment, sign-up date |
| customer_updates.csv | Customer moves and segment changes, 2–6 Nov (SCD type 2) |
| products.csv | 48 products in 6 categories |
| payments.csv | Payment attempts: UPI, card, net banking, cash on delivery |
| orders_2026-11-08.csv | The next day's batch: new orders and status changes (MERGE) |
| clickstream.jsonl | App and website events for 7 Nov, with late and repeated events |
| cdc_orders.jsonl | Change events from the orders database, in arrival order |
| synframart_dbt.zip | A small dbt project (dbt-core + dbt-duckdb) on these files |
| synframart_dags.zip | Three Airflow 3 DAG files |

Put every file in one folder and unzip the two zips there.
