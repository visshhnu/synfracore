kubectl api-resources --no-headers | awk '$NF ~ /^(Deployment|CronJob|HorizontalPodAutoscaler|Ingress)$/ {print $NF, $(NF-2)}' | sort
kubectl explain cronjob | head -2
