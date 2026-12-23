set -uo pipefail
# Setup, as an admin: a user whose policy allows the reports bucket but explicitly denies payroll/.
aws iam create-user --user-name kiran > /dev/null
aws iam put-user-policy --user-name kiran --policy-name reports-read --policy-document '{"Version":"2012-10-17","Statement":[
  {"Effect":"Allow","Action":["s3:GetObject","s3:ListBucket"],"Resource":["arn:aws:s3:::synfracore-reports","arn:aws:s3:::synfracore-reports/*"]},
  {"Effect":"Deny","Action":"s3:GetObject","Resource":"arn:aws:s3:::synfracore-reports/payroll/*"}]}'
read -r AK SK <<< "$(aws iam create-access-key --user-name kiran --query 'AccessKey.[AccessKeyId,SecretAccessKey]' --output text)"
aws s3api create-bucket --bucket synfracore-reports --create-bucket-configuration LocationConstraint=ap-south-1 > /dev/null
echo "q3 sales" | aws s3 cp - s3://synfracore-reports/sales/q3.csv
echo "dec pay" | aws s3 cp - s3://synfracore-reports/payroll/dec.csv
# Now act as kiran.
export AWS_ACCESS_KEY_ID=$AK AWS_SECRET_ACCESS_KEY=$SK
try() { echo "$1:"; shift; "$@" 2>&1 | sed 's/^/  /'; echo "  exit ${PIPESTATUS[0]}"; }
try "allowed read"           aws s3api get-object --bucket synfracore-reports --key sales/q3.csv /dev/stdout --query ContentLength
try "explicit deny wins"     aws s3api get-object --bucket synfracore-reports --key payroll/dec.csv /dev/stdout --query ContentLength
try "never allowed (implicit deny)" aws s3api put-object --bucket synfracore-reports --key sales/new.csv --query ETag
