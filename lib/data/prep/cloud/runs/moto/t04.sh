set -uo pipefail
# Setup, as an admin: user "dev" whose policy names the BUCKET ARN where object actions need OBJECT ARNs.
aws iam create-user --user-name dev > /dev/null
aws iam put-user-policy --user-name dev --policy-name read-exports --policy-document '{"Version":"2012-10-17","Statement":[
  {"Effect":"Allow","Action":"s3:GetObject","Resource":"arn:aws:s3:::synfracore-exports"}]}'
read -r AK SK <<< "$(aws iam create-access-key --user-name dev --query 'AccessKey.[AccessKeyId,SecretAccessKey]' --output text)"
aws s3api create-bucket --bucket synfracore-exports --create-bucket-configuration LocationConstraint=ap-south-1 > /dev/null
echo "id,total" | aws s3 cp - s3://synfracore-exports/daily.csv
export AWS_ACCESS_KEY_ID=$AK AWS_SECRET_ACCESS_KEY=$SK
# Step 1 of every AccessDenied: WHO am I really calling as?
aws sts get-caller-identity --query Arn --output text
# Step 2: the exact action and resource that failed.
aws s3api get-object --bucket synfracore-exports --key daily.csv /dev/stdout --query ContentLength 2>&1; echo "exit $?"
# Step 3: read the policy. Resource is the bucket; GetObject acts on arn:aws:s3:::synfracore-exports/daily.csv.
echo "fix: Resource \"arn:aws:s3:::synfracore-exports/*\""
