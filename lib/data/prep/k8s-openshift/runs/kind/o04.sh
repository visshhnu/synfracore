kubectl create namespace o04 > /dev/null
# A request for an API version that is still served but deprecated is counted
# by the API server. (Removed versions are not served at all.)
kubectl get --raw /apis/flowcontrol.apiserver.k8s.io > /dev/null 2>&1
kubectl -n o04 get endpoints > /dev/null 2>&1
kubectl get --raw /metrics | grep '^apiserver_requested_deprecated_apis' | sed 's/{/ {/' | awk '{print $2}' | sort -u | head -5
kubectl delete namespace o04 --wait=false > /dev/null
