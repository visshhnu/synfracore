helm create shop > /dev/null
printf 'replicaCount: 2\nservice:\n  port: 8080\n' > prod.yaml
printf 'replicaCount: 4\n' > override.yaml
helm template web shop -f prod.yaml -f override.yaml --set replicaCount=5 | grep -E '^  replicas:|port: 8080' | sort -u | sed 's/^ *//'
