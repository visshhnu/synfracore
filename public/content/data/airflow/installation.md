# Apache Airflow — Getting Set Up

## Fastest start: Docker Compose (the officially recommended way to try Airflow)

```bash
# Download the official docker-compose.yaml from the Apache Airflow project
curl -LfO 'https://airflow.apache.org/docs/apache-airflow/stable/docker-compose.yaml'

mkdir -p ./dags ./logs ./plugins ./config
echo -e "AIRFLOW_UID=$(id -u)" > .env    # avoids permission issues on Linux

docker compose up airflow-init   # one-time initialization
docker compose up                # starts Airflow's services (API server and UI, scheduler and the rest)
```

Access the web UI at `localhost:8080` (default credentials are set during `airflow-init` — check the compose file/output for the specifics of your version, since this has changed across Airflow releases). This is the officially documented, recommended path for trying Airflow locally, and it closely mirrors how Airflow actually runs in production (multiple coordinated services), unlike a bare pip install running everything in one process.

## Local pip install (works, but a heavier setup for a full production-like environment)

```bash
python3 -m venv airflow-env
source airflow-env/bin/activate

export AIRFLOW_HOME=~/airflow
AIRFLOW_VERSION=3.4.1   # the current release when checked (2026-12-27); check again before installing
PYTHON_VERSION="$(python3 --version | cut -d' ' -f2 | cut -d'.' -f1-2)"
CONSTRAINT_URL="https://raw.githubusercontent.com/apache/airflow/constraints-${AIRFLOW_VERSION}/constraints-${PYTHON_VERSION}.txt"

pip install "apache-airflow==${AIRFLOW_VERSION}" --constraint "${CONSTRAINT_URL}"
```

**The constraints file matters — don't skip it.** Airflow has a large, specific set of dependency version requirements; installing without the matching constraints file is a common, real source of dependency conflicts that the constraints file exists specifically to prevent. This isn't optional best practice, it's the officially documented, correct installation method.

```bash
airflow db migrate          # initialize the metadata database
airflow api-server --port 8080 &   # Airflow 3: serves the REST API and the web UI
airflow scheduler &
airflow dag-processor &     # Airflow 3: parses DAG files in its own process
```

**Airflow 3 changed these commands.** `airflow webserver` was replaced by `airflow api-server`, and the DAG processor runs as its own `airflow dag-processor` process. The default auth manager is now Simple Auth, so the Airflow 2 step `airflow users create` (part of the Flask AppBuilder auth manager) is no longer part of a default install; see the Airflow docs on the Simple auth manager for how the admin login is set *(needs verification — recheck against current source)*. Source: Airflow docs, *Upgrading to Airflow 3* and the Airflow release notes (read 2026-12-27).

## Your first DAG file

```python
# ~/airflow/dags/hello_world.py
from airflow.sdk import DAG
from airflow.providers.standard.operators.python import PythonOperator
from datetime import datetime

def say_hello():
    print("Hello from Airflow")

with DAG("hello_world", start_date=datetime(2024, 1, 1), schedule="@daily", catchup=False) as dag:
    task = PythonOperator(task_id="say_hello", python_callable=say_hello)
```

These are Airflow 3 imports: DAG authoring comes from `airflow.sdk`, and the core operators moved to the `apache-airflow-providers-standard` package (Airflow 2 used `airflow.operators.python`).

Airflow automatically picks up any `.py` file in its configured `dags/` folder — no separate registration step needed beyond placing the file correctly and waiting for the scheduler to pick it up (this can take a minute or two by default, a common source of "why isn't my new DAG showing up yet" confusion for people expecting it instantly).
