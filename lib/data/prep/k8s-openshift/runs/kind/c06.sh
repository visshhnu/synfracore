kubectl create namespace c06 > /dev/null
for p in web:prod web:dev api:dev db:dev; do
  kubectl -n c06 run "${p%%:*}-${p##*:}" --image=busybox:1.37 --labels="tier=${p%%:*},env=${p##*:}" -- sleep 600 > /dev/null
done
kubectl -n c06 get pods -l 'tier in (web,api),env!=prod' -o name | sort
kubectl delete namespace c06 --wait=false > /dev/null
