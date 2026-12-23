set -euo pipefail
B=synfracore-demo-logs
aws s3api create-bucket --bucket $B --create-bucket-configuration LocationConstraint=ap-south-1 > /dev/null
cat > lifecycle.json <<'JSON'
{"Rules":[{"ID":"app-logs","Status":"Enabled","Filter":{"Prefix":"app/"},
  "Transitions":[{"Days":30,"StorageClass":"STANDARD_IA"},{"Days":90,"StorageClass":"GLACIER"}],
  "Expiration":{"Days":365},
  "NoncurrentVersionExpiration":{"NoncurrentDays":30},
  "AbortIncompleteMultipartUpload":{"DaysAfterInitiation":7}}]}
JSON
aws s3api put-bucket-lifecycle-configuration --bucket $B --lifecycle-configuration file://lifecycle.json
aws s3api get-bucket-lifecycle-configuration --bucket $B \
  --query 'Rules[0].[ID,Filter.Prefix,Transitions[0].StorageClass,Transitions[1].StorageClass,Expiration.Days]' --output text
