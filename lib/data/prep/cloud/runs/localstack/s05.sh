set -euo pipefail
KEY=$(aws kms create-key --description "reports bucket key" --query KeyMetadata.KeyId --output text)
aws kms create-alias --alias-name alias/reports --target-key-id $KEY
B=synfracore-demo-finance
aws s3api create-bucket --bucket $B --create-bucket-configuration LocationConstraint=ap-south-1 > /dev/null
# Default encryption: every new object is encrypted with the KMS key, without the uploader asking.
aws s3api put-bucket-encryption --bucket $B --server-side-encryption-configuration \
  '{"Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"aws:kms","KMSMasterKeyID":"alias/reports"},"BucketKeyEnabled":true}]}'
echo "q3 totals" | aws s3 cp - s3://$B/q3.txt
aws s3api head-object --bucket $B --key q3.txt --query '[ServerSideEncryption,BucketKeyEnabled]' --output text
aws s3api get-bucket-encryption --bucket $B --query 'ServerSideEncryptionConfiguration.Rules[0].ApplyServerSideEncryptionByDefault.KMSMasterKeyID' --output text
