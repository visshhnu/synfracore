set -euo pipefail
# Trust policy: WHO may assume the role (here: EC2 instances).
cat > trust.json <<'JSON'
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"ec2.amazonaws.com"},"Action":"sts:AssumeRole"}]}
JSON
aws iam create-role --role-name app-reader --assume-role-policy-document file://trust.json --query Role.Arn --output text
# Permissions policy: WHAT the role may do.
aws iam attach-role-policy --role-name app-reader --policy-arn arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess
# EC2 picks up a role through an instance profile.
aws iam create-instance-profile --instance-profile-name app-reader --query InstanceProfile.Arn --output text
aws iam add-role-to-instance-profile --instance-profile-name app-reader --role-name app-reader
aws iam list-attached-role-policies --role-name app-reader --query 'AttachedPolicies[].PolicyName' --output text
aws iam get-instance-profile --instance-profile-name app-reader --query 'InstanceProfile.Roles[].RoleName' --output text
