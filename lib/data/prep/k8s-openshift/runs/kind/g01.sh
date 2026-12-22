helm create shop > /dev/null
helm lint shop | tail -1
helm template web shop --set replicaCount=3 | grep -E '^kind:|replicas:' | sort | uniq -c
helm template web shop --set image.tag=1.29-alpine | grep 'image:' | sed 's/^ *//'
