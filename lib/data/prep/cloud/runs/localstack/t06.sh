set -euo pipefail
aws sqs create-queue --queue-name payments --region ap-south-1 > /dev/null
# The same name in another region is a different (here: missing) queue.
aws sqs get-queue-url --queue-name payments --region me-central-1 || echo "me-central-1: exit $?"
aws sqs get-queue-url --queue-name payments --region ap-south-1 --query QueueUrl --output text | sed 's#^.*/#.../#'
