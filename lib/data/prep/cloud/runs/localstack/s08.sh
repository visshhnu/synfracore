set -euo pipefail
aws dynamodb create-table --table-name orders \
  --attribute-definitions AttributeName=orderId,AttributeType=S --key-schema AttributeName=orderId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST > /dev/null
aws dynamodb wait table-exists --table-name orders
put() { aws dynamodb put-item --table-name orders --item '{"orderId":{"S":"SO-1001"},"status":{"S":"NEW"}}' --condition-expression 'attribute_not_exists(orderId)'; }
put && echo "first write: stored"
put || echo "second write refused (exit $?)"     # the same order twice: no silent overwrite
# Only move NEW -> PAID; a retry after it is PAID fails instead of repeating the change.
aws dynamodb update-item --table-name orders --key '{"orderId":{"S":"SO-1001"}}' \
  --update-expression 'SET #s = :new' --condition-expression '#s = :old' \
  --expression-attribute-names '{"#s":"status"}' --expression-attribute-values '{":new":{"S":"PAID"},":old":{"S":"NEW"}}' \
  --return-values UPDATED_NEW --query 'Attributes.status.S' --output text
