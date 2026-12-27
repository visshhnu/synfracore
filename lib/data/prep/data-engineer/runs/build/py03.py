# Polars lazy: the same dedup, planned before it runs.
import polars as pl

q = (
    pl.scan_csv("orders.csv")
    .with_columns(pl.col("updated_at").str.to_datetime(time_zone="Asia/Kolkata"))
    .sort("updated_at")
    .group_by("order_id", maintain_order=True)
    .last()
    .filter(pl.col("status") != "cancelled")
    .group_by("channel")
    .agg(orders=pl.len(), revenue_inr=pl.col("total_inr").sum())
    .sort("channel")
)
plan = q.explain(optimized=True)
print("\n".join(l for l in plan.splitlines() if "PROJECT" in l or "Csv SCAN" in l or "SELECTION" in l))   # what the scan reads
print(q.collect())
