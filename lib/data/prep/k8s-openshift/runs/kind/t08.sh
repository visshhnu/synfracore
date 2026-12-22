kubectl create namespace t08 > /dev/null
kubectl -n t08 create deployment web --image=nginx:1.29-alpine > /dev/null
kubectl -n t08 create deployment worker --image=busybox:1.37 -- sh -c 'exit 3' > /dev/null
sleep 30
echo "Warnings only (the healthy web Deployment has none):"
kubectl -n t08 events --types=Warning | grep -o 'Warning.*' | sed -E 's/worker-[a-z0-9]+-[a-z0-9]+/worker-<pod>/g' | sed 's/ in pod .*//' | sort -u
kubectl delete namespace t08 --wait=false > /dev/null
