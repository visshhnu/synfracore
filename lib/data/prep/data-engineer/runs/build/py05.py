# JSON Lines with Polars: parse, drop repeated events, count by type and device.
import polars as pl

clicks = pl.read_ndjson("clickstream.jsonl")
print("lines:", clicks.height, "| unique event_id:", clicks["event_id"].n_unique())
clicks = clicks.unique(subset="event_id", keep="first", maintain_order=True)
print(clicks.group_by("event_type").len().sort("len", descending=True))
print(clicks.group_by("device").len().sort("device"))
