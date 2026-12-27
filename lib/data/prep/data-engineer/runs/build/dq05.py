# Schema check against a contract: names, order and types of the 8 Nov batch.
import duckdb

contract = {"order_id": "VARCHAR", "customer_id": "VARCHAR", "order_ts": "TIMESTAMP WITH TIME ZONE",
            "channel": "VARCHAR", "status": "VARCHAR", "total_inr": "BIGINT", "updated_at": "TIMESTAMP WITH TIME ZONE"}
actual = {name: typ for name, typ, *_ in duckdb.sql("describe select * from read_csv('orders_2026-11-08.csv')").fetchall()}
print("columns match the contract:", list(actual) == list(contract))
for col in contract:
    print(f"  {col:<12} expected {contract[col]:<25} got {actual.get(col, 'MISSING')}")

# The upstream team renames a column without telling anyone:
with open("orders_2026-11-08.csv", encoding="utf-8") as f:
    text = f.read().replace("total_inr", "amount_inr", 1)
open("renamed.csv", "w", encoding="utf-8").write(text)
renamed = [r[0] for r in duckdb.sql("describe select * from read_csv('renamed.csv')").fetchall()]
print("missing:", sorted(set(contract) - set(renamed)), "| unexpected:", sorted(set(renamed) - set(contract)))
