set -euo pipefail
aws secretsmanager create-secret --name dev/orders/db --query Name --output text \
  --secret-string '{"username":"orders_app","password":"example-only-1"}'
aws secretsmanager get-secret-value --secret-id dev/orders/db --query SecretString --output text | jq -r .username
# A new value becomes AWSCURRENT; the old one is kept as AWSPREVIOUS.
aws secretsmanager put-secret-value --secret-id dev/orders/db \
  --secret-string '{"username":"orders_app","password":"example-only-2"}' > /dev/null
aws secretsmanager list-secret-version-ids --secret-id dev/orders/db --query 'Versions[].VersionStages[]' --output text | tr '\t' '\n' | sort
