set -euo pipefail
Q=$(aws sqs create-queue --queue-name paid-orders --query QueueUrl --output text)
ARN=$(aws sqs get-queue-attributes --queue-url $Q --attribute-names QueueArn --query Attributes.QueueArn --output text)
RULE=$(aws events put-rule --name order-paid --event-pattern '{"source":["synfracore.shop"],"detail-type":["OrderPaid"]}' --query RuleArn --output text)
# The queue must let EventBridge (this rule only) send to it.
POLICY='{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"events.amazonaws.com"},"Action":"sqs:SendMessage","Resource":"'$ARN'","Condition":{"ArnEquals":{"aws:SourceArn":"'$RULE'"}}}]}'
aws sqs set-queue-attributes --queue-url $Q --attributes "$(jq -cn --arg p "$POLICY" '{Policy: $p}')"
aws events put-targets --rule order-paid --targets "Id=q,Arn=$ARN" --query FailedEntryCount --output text
aws events put-events --query FailedEntryCount --output text --entries \
  '[{"Source":"synfracore.shop","DetailType":"OrderPaid","Detail":"{\"orderId\":\"SO-1001\"}"},
    {"Source":"synfracore.shop","DetailType":"OrderCancelled","Detail":"{\"orderId\":\"SO-1002\"}"}]'
# Only the event that matches the pattern reaches the queue.
aws sqs receive-message --queue-url $Q --max-number-of-messages 10 --wait-time-seconds 5 --query 'Messages[].Body' --output json \
  | jq -r '.[] | fromjson | ."detail-type" + " " + .detail.orderId'
