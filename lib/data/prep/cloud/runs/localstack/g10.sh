set -euo pipefail
mk() { aws s3api create-bucket --bucket $1 --create-bucket-configuration LocationConstraint=ap-south-1 > /dev/null; }
mk synfracore-demo-billing; mk synfracore-demo-scratch
aws s3api put-bucket-tagging --bucket synfracore-demo-billing --tagging 'TagSet=[{Key=cost-center,Value=CC-104},{Key=env,Value=prod}]'
Q=$(aws sqs create-queue --queue-name billing-jobs --tags cost-center=CC-104,env=prod --query QueueUrl --output text)
echo "billing bucket: $(aws s3api get-bucket-tagging --bucket synfracore-demo-billing --query 'TagSet[?Key==`cost-center`].Value' --output text)"
echo "billing queue:  $(aws sqs list-queue-tags --queue-url $Q --query 'Tags."cost-center"' --output text)"
echo "buckets with no tags:"
for b in $(aws s3api list-buckets --query 'Buckets[].Name' --output text); do
  aws s3api get-bucket-tagging --bucket $b > /dev/null 2>&1 || echo "  $b"
done
