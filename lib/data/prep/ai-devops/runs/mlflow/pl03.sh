# Promote a challenger only if it beats the champion on the agreed metric,
# by moving the alias. Rolling back is moving it again; nothing is redeployed.
export MLFLOW_TRACKING_URI=http://mlflow:5000
python - <<'PY'
import mlflow
from mlflow import MlflowClient

client = MlflowClient()
champ = client.get_model_version_by_alias("latency-anomaly", "champion")
other = mlflow.search_runs(experiment_names=["latency-anomaly"], filter_string="params.window = '15'").iloc[0]
cand = mlflow.register_model(other["tags.model_uri"], "latency-anomaly")
client.set_registered_model_alias("latency-anomaly", "challenger", cand.version)

def recall(v):
    return client.get_run(client.get_model_version("latency-anomaly", v).run_id).data.metrics["recall"]

print(f"champion v{champ.version} recall={recall(champ.version)}, challenger v{cand.version} recall={recall(cand.version)}")
if recall(cand.version) > recall(champ.version):  # the team agreed recall matters most for paging
    client.set_registered_model_alias("latency-anomaly", "champion", cand.version)
    client.set_registered_model_alias("latency-anomaly", "previous", champ.version)
    print(f"promoted: champion -> v{cand.version}, previous -> v{champ.version}")
for v in sorted(int(mv.version) for mv in client.search_model_versions("name='latency-anomaly'")):
    print(f"v{v}: aliases {sorted(client.get_model_version('latency-anomaly', str(v)).aliases)}")
PY
