set -euo pipefail
B=synfracore-demo-invoices
aws s3api create-bucket --bucket $B --create-bucket-configuration LocationConstraint=ap-south-1 > /dev/null
echo "Invoice INV-1001: 2 items" | aws s3 cp - s3://$B/INV-1001.txt
# A pre-signed URL carries a signature and an expiry: anyone holding it can GET this one object.
URL=$(aws s3 presign s3://$B/INV-1001.txt --expires-in 300)
echo "$URL" | grep -o 'X-Amz-Expires=[0-9]*'
env -u AWS_ACCESS_KEY_ID -u AWS_SECRET_ACCESS_KEY curl -s "$URL"   # no AWS credentials needed
