# Big file, small memory: read in chunks and aggregate as you go.
import pandas as pd

totals = {}
rows = 0
for chunk in pd.read_csv("order_items.csv", chunksize=1000, usecols=["product_id", "quantity"]):
    rows += len(chunk)
    for pid, qty in chunk.groupby("product_id")["quantity"].sum().items():
        totals[pid] = totals.get(pid, 0) + int(qty)
print("rows:", rows, "in", -(-rows // 1000), "chunks")
for pid, qty in sorted(totals.items(), key=lambda kv: (-kv[1], kv[0]))[:5]:
    print(pid, qty)
