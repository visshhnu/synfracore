# Register the better run's model and point the alias "champion" at it.
# Deployments load models:/<name>@champion, never a run id or a version number.
export MLFLOW_TRACKING_URI=http://mlflow:5000
python - <<'PY'
import mlflow, pandas as pd
from mlflow import MlflowClient

best = mlflow.search_runs(experiment_names=["latency-anomaly"], order_by=["metrics.precision DESC"]).iloc[0]
mv = mlflow.register_model(best["tags.model_uri"], "latency-anomaly")
client = MlflowClient()
client.set_registered_model_alias("latency-anomaly", "champion", mv.version)
print(f"registered latency-anomaly version {mv.version} from run {best['tags.mlflow.runName']}, alias champion -> v{mv.version}")

model = mlflow.pyfunc.load_model("models:/latency-anomaly@champion")
data = pd.DataFrame({"p95_ms": [230, 228, 236, 231, 229] * 7 + [910]})
print("prediction for the last minute (910 ms):", int(model.predict(data).iloc[-1]))
PY
