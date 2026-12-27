# pandas: load orders with explicit types, then keep the latest version.
import pandas as pd

orders = pd.read_csv(
    "orders.csv",
    dtype={"order_id": "string", "customer_id": "string", "channel": "category", "status": "category", "total_inr": "int64"},
    parse_dates=["order_ts", "updated_at"],
)
print("rows read:", len(orders))
latest = (orders.sort_values(["order_id", "updated_at"])
                .drop_duplicates("order_id", keep="last"))
print("orders after dedup:", len(latest))
print(latest.dtypes.to_string())
by_channel = latest[latest["status"] != "cancelled"].groupby("channel", observed=True)["total_inr"].agg(["count", "sum"])
print(by_channel.to_string())
