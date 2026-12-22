kubectl create namespace c04 > /dev/null
kubectl -n c04 apply -f - > /dev/null <<'YAML'
apiVersion: batch/v1
kind: Job
metadata: { name: tally }
spec:
  completions: 3
  parallelism: 2
  backoffLimit: 2
  template:
    spec:
      restartPolicy: Never
      containers: [{ name: tally, image: busybox:1.37, command: ["sh", "-c", "echo counted"] }]
YAML
kubectl -n c04 wait --for=condition=Complete job/tally --timeout=120s
kubectl -n c04 get job tally -o jsonpath='succeeded: {.status.succeeded}{"\n"}'
kubectl -n c04 create cronjob nightly --image=busybox:1.37 --schedule='30 1 * * *' -- sh -c 'echo nightly report' > /dev/null
kubectl -n c04 create job nightly-manual --from=cronjob/nightly > /dev/null
kubectl -n c04 wait --for=condition=Complete job/nightly-manual --timeout=120s
kubectl -n c04 logs job/nightly-manual
kubectl delete namespace c04 --wait=false > /dev/null
