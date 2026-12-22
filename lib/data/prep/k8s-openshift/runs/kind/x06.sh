kubectl create namespace x06 > /dev/null
kubectl -n x06 create serviceaccount ci > /dev/null
kubectl -n x06 create role ci --verb=get,list --resource=pods,pods/log > /dev/null
kubectl -n x06 create rolebinding ci --role=ci --serviceaccount=x06:ci > /dev/null
kubectl -n x06 auth can-i --list --as=system:serviceaccount:x06:ci | grep -E '^(Resources|pods)' 
kubectl delete namespace x06 --wait=false > /dev/null
