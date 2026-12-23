set -euo pipefail
DLQ=$(aws sqs create-queue --queue-name orders-dlq --query QueueUrl --output text)
DLQ_ARN=$(aws sqs get-queue-attributes --queue-url $DLQ --attribute-names QueueArn --query Attributes.QueueArn --output text)
# After 2 failed receives, the message moves to the dead-letter queue. (Visibility timeout 1 s, for the demo.)
Q=$(aws sqs create-queue --queue-name orders --attributes \
  '{"VisibilityTimeout":"1","RedrivePolicy":"{\"deadLetterTargetArn\":\"'$DLQ_ARN'\",\"maxReceiveCount\":\"2\"}"}' --query QueueUrl --output text)
aws sqs send-message --queue-url $Q --message-body '{"orderId":"SO-1001"}' > /dev/null
for i in 1 2 3; do
  # The consumer "fails": it never calls delete-message, so the message comes back.
  echo "receive $i: $(aws sqs receive-message --queue-url $Q --attribute-names ApproximateReceiveCount \
    --query 'Messages[0].Attributes.ApproximateReceiveCount' --output text)"
  sleep 2
done
echo "in the DLQ: $(aws sqs receive-message --queue-url $DLQ --query 'Messages[0].Body' --output text)"
