kubectl create namespace x01 > /dev/null
kubectl -n x01 create serviceaccount deployer > /dev/null
kubectl -n x01 create role deploy-only --verb=get,list,watch,update,patch --resource=deployments > /dev/null
kubectl -n x01 create rolebinding deployer-deploy-only --role=deploy-only --serviceaccount=x01:deployer > /dev/null
for q in "update deployments" "delete deployments" "get secrets" "update deployments -n default"; do
  printf '%-32s %s\n' "$q:" "$(kubectl -n x01 auth can-i $q --as=system:serviceaccount:x01:deployer)"
done
kubectl delete namespace x01 --wait=false > /dev/null
