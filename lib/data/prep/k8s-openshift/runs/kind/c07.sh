kubectl create namespace c07 > /dev/null
kubectl -n c07 apply -f - > /dev/null <<'YAML'
apiVersion: batch/v1
kind: Job
metadata: { name: report }
spec:
  template:
    spec:
      restartPolicy: Never
      initContainers:
        - name: log-shipper
          image: busybox:1.37
          restartPolicy: Always
          command: ["sh", "-c", "echo shipper up; while true; do sleep 5; done"]
      containers:
        - name: report
          image: busybox:1.37
          command: ["sh", "-c", "echo report done"]
YAML
kubectl -n c07 wait --for=condition=Complete job/report --timeout=120s
kubectl -n c07 logs job/report -c log-shipper
kubectl -n c07 logs job/report -c report
kubectl delete namespace c07 --wait=false > /dev/null
