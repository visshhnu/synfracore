set -euo pipefail
# A role that principals in this account may assume (000000000000 = the emulator's account).
cat > trust.json <<'JSON'
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"AWS":"arn:aws:iam::000000000000:root"},"Action":"sts:AssumeRole"}]}
JSON
aws iam create-role --role-name deploy --assume-role-policy-document file://trust.json > /dev/null
echo "before: $(aws sts get-caller-identity --query Arn --output text)"
read -r AK SK ST <<< "$(aws sts assume-role --role-arn arn:aws:iam::000000000000:role/deploy \
  --role-session-name ci-run-42 --duration-seconds 900 \
  --query 'Credentials.[AccessKeyId,SecretAccessKey,SessionToken]' --output text)"
# Temporary credentials: key, secret AND session token, valid for 900 seconds.
export AWS_ACCESS_KEY_ID=$AK AWS_SECRET_ACCESS_KEY=$SK AWS_SESSION_TOKEN=$ST
echo "after:  $(aws sts get-caller-identity --query Arn --output text)"
