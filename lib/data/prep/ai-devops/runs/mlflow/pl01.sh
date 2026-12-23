# Track an experiment: the same detector (rolling z-score on p95 latency)
# with two window sizes, each run logging its parameters, metrics and model.
export MLFLOW_TRACKING_URI=http://mlflow:5000
python - <<'PY'
import mlflow
from mlflow.pyfunc import PythonModel

class ZScore(PythonModel):
    def __init__(self, window, limit):
        self.window, self.limit = window, limit
    def predict(self, context, model_input, params=None):
        s = model_input["p95_ms"]
        z = (s - s.rolling(self.window).mean().shift()) / s.rolling(self.window).std().shift()
        return (z.abs() > self.limit).astype(int)

mlflow.set_experiment("latency-anomaly")
# Fictional scores from labelled incident minutes (precision/recall on a held-out day).
for window, precision, recall in [(15, 0.71, 0.86), (30, 0.83, 0.71)]:
    with mlflow.start_run(run_name=f"zscore-w{window}") as run:
        mlflow.log_params({"window": window, "limit": 3.0})
        mlflow.log_metrics({"precision": precision, "recall": recall})
        info = mlflow.pyfunc.log_model(name="model", python_model=ZScore(window, 3.0))
        mlflow.set_tag("model_uri", info.model_uri)  # MLflow 3: models:/m-<id>, a LoggedModel
        print(f"logged run zscore-w{window}: precision={precision} recall={recall}")

runs = mlflow.search_runs(experiment_names=["latency-anomaly"], order_by=["metrics.precision DESC"])
print(runs[["tags.mlflow.runName", "params.window", "metrics.precision", "metrics.recall"]].to_string(index=False))
PY
