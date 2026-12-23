// AI-DevOps workbook: "Pipelines, tracking and the model registry". MLflow
// task code and outputs come from run records; Argo Workflows is reviewed.
import type { PrepSection } from "../types";
import { S, checked, docTask, onceTask, qa } from "./sources";

export const pipelines: PrepSection = {
  slug: "pipelines",
  title: "Pipelines, tracking and the model registry",
  intro: "Make training repeatable and releases boring: track every run, register models with aliases, and promote by rule instead of by hand. The MLflow tasks ran against a local tracking server; the Argo Workflows DAG is reviewed against its docs.",
  countLabel: "4 tasks, 8 questions",
  items: [
    onceTask("mlflow", "pl01", {
      level: "Intermediate", title: "Track two runs of an experiment", tags: ["mlflow", "tracking"],
      sources: [S.mlflow], reviewedAgainst: "the MLflow tracking docs",
      why: "\"Which settings produced the model in production?\" must have an answer in seconds. Tracking stores parameters, metrics and the model for every run, so the answer is a query, not a memory.",
      task: "Log two runs of a z-score latency detector (window 15 and 30 minutes) with their parameters, metrics and a pyfunc model, then list the runs sorted by precision.",
      after: [{ md: "The precision and recall values are fictional scores written into the script (no labelled data is shipped); the tracking, logging and search are real. In MLflow 3, `log_model` creates a **LoggedModel** with its own `models:/m-<id>` URI; the script stores it as a run tag so the next task can register it. MLflow also warns that passing a Python object as `python_model` pickles it: loading a pickled model runs code, so only load models from a registry you trust ([sg06](/prep/ai-devops/security-governance))." }],
    }),
    onceTask("mlflow", "pl02", {
      level: "Intermediate", title: "Register the model and load it by alias", tags: ["mlflow", "registry", "alias"],
      sources: [S.mlflow], reviewedAgainst: "the MLflow model-registry docs",
      why: "A deployment that names a run id or \"version 7\" has to be edited for every release. One that loads `models:/name@champion` follows the alias, so promotion and rollback become registry operations.",
      task: "Register the run with the best precision as `latency-anomaly`, point the alias `champion` at it, load `models:/latency-anomaly@champion` and score a minute of 910 ms latency.",
    }),
    onceTask("mlflow", "pl03", {
      level: "Intermediate", title: "Promote a challenger by rule, keep the old one for rollback", tags: ["mlflow", "promotion"],
      sources: [S.mlflow], reviewedAgainst: "the MLflow model-registry docs",
      task: "Register the other run as `challenger`, compare recall (the metric the team agreed on for paging), promote it to `champion` if better, and keep the old version as `previous`.",
      after: [{ md: "Rollback is one call: point `champion` back at the `previous` version. The rule (\"recall wins, as long as precision stays above X\") belongs in code and in the pull request that changes it, not in someone's head. Older MLflow material uses **stages** (Staging/Production); aliases replace them." }],
    }),
    docTask("pl04", {
      level: "Intermediate", title: "A training pipeline as an Argo Workflows DAG", tags: ["argo", "pipelines"],
      sources: [S.argo, S.argoQuick],
      needs: "a Kubernetes cluster with Argo Workflows", docs: "Argo Workflows documentation and quick start (v4.1.8)",
      task: "Write a workflow with four steps: validate data, train, evaluate, register. Train runs after validate; evaluate after train; register only after evaluate.",
      lang: "yaml",
      code: `apiVersion: argoproj.io/v1alpha1
kind: Workflow
metadata:
  generateName: train-
spec:
  entrypoint: pipeline
  templates:
  - name: pipeline
    dag:
      tasks:
      - {name: validate, template: step, arguments: {parameters: [{name: cmd, value: "python validate.py"}]}}
      - {name: train, template: step, dependencies: [validate], arguments: {parameters: [{name: cmd, value: "python train.py"}]}}
      - {name: evaluate, template: step, dependencies: [train], arguments: {parameters: [{name: cmd, value: "python evaluate.py"}]}}
      - {name: register, template: step, dependencies: [evaluate], arguments: {parameters: [{name: cmd, value: "python register.py"}]}}
  - name: step
    inputs:
      parameters: [{name: cmd}]
    container:
      image: registry.example.com/ml/pipeline:1.4.2
      command: [sh, -c]
      args: ["{{inputs.parameters.cmd}}"]`,
      expected: "`argo submit --watch` shows the four steps run in order; if evaluate fails (the eval gate exits non-zero), register never runs. Install with the quick-start manifest only for learning (`quick-start-minimal.yaml`); the release notes warn that `install.yaml` gives workflow pods no permissions until you add a Role and binding. Pin the image by version (as here) or digest so a rerun trains the same code.",
    }),
    qa("pl05", { level: "Intermediate", title: "Kubeflow: what it is today", tags: ["kubeflow"], sources: [S.kubeflow], volatile: true,
      answer: "Kubeflow is a set of Kubernetes projects for ML, and a CNCF graduated project. The ones you'll be asked about: **Kubeflow Pipelines** (ML workflows, built on Argo), **Kubeflow Trainer** (distributed training jobs), **Katib** (hyperparameter tuning), **Model Registry** (in Kubeflow Hub), **Notebooks** and the **Spark Operator**. KServe started there and is now its own CNCF project, listed in Kubeflow's ecosystem. You don't need all of it: many teams use Argo or plain Jobs, MLflow for tracking and KServe for serving. Say which parts you'd adopt and why.",
      v: checked("Read against the Kubeflow introduction page (Community Distribution 26.03, CNCF graduated banner) and the KServe site on 2026-12-23.") }),
    qa("pl06", { level: "Intermediate", title: "Versioning data and models", tags: ["versioning", "lineage"],
      answer: "Pin four things for every model: the **code** (git commit), the **data** (an immutable snapshot: a dated table partition, an object-store prefix that is never overwritten, or a data-versioning tool's id), the **environment** (image digest, lock file) and the **model** (registry version, with its checksum). Lineage links them: the registry entry points at the run, the run records the commit, data snapshot and image. Without that, \"retrain the same model\" or \"which customers did the bad model score?\" can't be answered. Overwriting a training dataset in place is the most common way lineage breaks." }),
    qa("pl07", { level: "Intermediate", title: "Why can't we reproduce last month's model?", tags: ["reproducibility"],
      answer: "Usual causes, in the order to check: the training data changed under the same name; an unpinned dependency upgraded (`pip install torch` without a version); different hardware or library builds (GPU kernels are not always deterministic); random seeds not set or not logged; a preprocessing step that reads \"now\" (dates, rolling windows). Fixes: immutable data snapshots, pinned images and lock files, seeds logged as parameters, and the full command in the tracking run. Exact bit-for-bit reproduction is not always possible on GPUs; **reproducible within tolerance on the eval set** is the realistic target." }),
    qa("pl08", { level: "Intermediate", title: "CI for ML: what the pipeline tests", tags: ["ci", "testing"],
      answer: "Four layers. **Code tests**: unit tests for feature code and the serving wrapper. **Data checks** before training: schema, ranges, missing values, label balance; fail the run rather than train on broken data. **Model checks** after training: the eval gate against the current champion on fixed datasets, including slices that matter (a language, a customer tier) and safety cases ([lo02](/prep/ai-devops/llmops)). **Serving checks**: the container starts, loads the model within its startup budget, answers a smoke request within the latency target. Only then register and promote." }),
    qa("pl09", { level: "Intermediate", title: "Aliases vs stages, and who may promote", tags: ["registry", "governance"], sources: [S.mlflow],
      answer: "Aliases (`champion`, `challenger`, `previous`) are named pointers to model versions; any number can exist, and deployments resolve them at load time. They replaced MLflow's older fixed stages. Governance: allow the CI pipeline's identity to set `challenger`, but require an approval (a protected pipeline step, or a separate role) to move `champion`; log every alias change with who and why. For regulated uses, keep the evaluation report attached to the version that was promoted.",
      v: checked("Alias APIs (set_registered_model_alias, models:/name@alias) used and checked in tasks pl02/pl03; read against the MLflow docs on 2026-12-23.") }),
    qa("pl10", { level: "Intermediate", title: "Running training as a Kubernetes Job", tags: ["training", "jobs"],
      answer: "A training run is a batch Job: `restartPolicy: Never` or `OnFailure`, a `backoffLimit` so a broken run doesn't retry forever, `activeDeadlineSeconds` as a cost guard, resources sized from a real run, GPUs in `limits`, and a queue label if you use Kueue (gp03). Write **checkpoints** to a volume or object storage every N minutes and make the script resume from the latest one: preemption, node failure and spot reclaim then cost minutes, not the whole run. Send metrics to the tracking server, not only to the pod log, which disappears with the pod." }),
    qa("pl11", { level: "Advanced", title: "Training-serving skew", tags: ["features", "skew"],
      answer: "The model sees different features in production than in training: a feature computed in SQL for training and re-implemented in Java for serving; a field that is filled in later (so training saw it, live requests don't); different handling of missing values or time zones. Symptoms: good offline evals, poor live results, no errors. Fixes: one feature-computation code path used by both (a shared library or a feature store), logging the features actually used at serving time and comparing their distributions with training (the drift checks in [ob01](/prep/ai-devops/observability)), and only training on data available at prediction time." }),
    qa("pl12", { level: "Advanced", title: "Packaging a model for release", tags: ["packaging", "supply-chain"],
      answer: "Ship a model like any artefact: a versioned bundle (weights, config, tokenizer, the serving code's version), a checksum, a **model card** (intended use, training data summary, evaluation results, known limits, licence), and the evaluation report. Prefer weight formats that don't execute code on load (safetensors, GGUF) over pickle-based ones. Sign the image and, where your tooling supports it, the model files, and verify at deploy time, the same way you verify container images ([sg06](/prep/ai-devops/security-governance))." }),
  ],
};
