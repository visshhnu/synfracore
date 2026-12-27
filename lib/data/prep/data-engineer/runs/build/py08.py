# Structured logs: one JSON object per line, with the run id on every line.
import json, logging, sys

class JsonFormatter(logging.Formatter):
    def format(self, record):
        out = {"level": record.levelname, "msg": record.getMessage(), "run_id": getattr(record, "run_id", None)}
        out.update(getattr(record, "fields", {}))
        return json.dumps(out)

log = logging.getLogger("synframart.load")
handler = logging.StreamHandler(sys.stdout)
handler.setFormatter(JsonFormatter())
log.addHandler(handler)
log.setLevel(logging.INFO)
ctx = {"run_id": "daily_sales__2026-11-07"}

rows = sum(1 for _ in open("orders.csv", encoding="utf-8")) - 1
log.info("read file", extra={**ctx, "fields": {"file": "orders.csv", "rows": rows}})
ids = {line.split(",")[0] for line in list(open("orders.csv", encoding="utf-8"))[1:]}
log.warning("duplicate versions dropped", extra={**ctx, "fields": {"rows": rows - len(ids)}})
log.info("load finished", extra={**ctx, "fields": {"orders": len(ids)}})
