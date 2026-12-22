kubectl create namespace g02 > /dev/null
helm create shop > /dev/null
helm install web shop -n g02 --set image.tag=1.29-alpine --wait --timeout 120s > /dev/null
helm upgrade web shop -n g02 --set image.tag=9.99-synfra --wait --timeout 30s --rollback-on-failure 2>&1 | grep -oE 'UPGRADE FAILED|rollback.*succeeded|release web failed.*' | head -2
helm history web -n g02 -o json | jq -r '.[] | "\(.revision)  \(.status)  \(.description | .[0:40])"'
helm get values web -n g02
helm uninstall web -n g02 > /dev/null
kubectl delete namespace g02 --wait=false > /dev/null
