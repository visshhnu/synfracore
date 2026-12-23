set -euo pipefail
KEY=$(aws kms create-key --description "orders data key" --query KeyMetadata.KeyId --output text)
aws kms enable-key-rotation --key-id $KEY --rotation-period-in-days 180
aws kms get-key-rotation-status --key-id $KEY --query '[KeyRotationEnabled,RotationPeriodInDays]' --output text
# Encrypt and decrypt a small value (KMS encrypt takes up to 4 KB; bigger data uses a data key).
printf 'card-token-demo' > token.txt
aws kms encrypt --key-id $KEY --plaintext fileb://token.txt --query CiphertextBlob --output text | base64 -d > token.enc
echo "ciphertext bytes: $(wc -c < token.enc | tr -d ' ')"
aws kms decrypt --ciphertext-blob fileb://token.enc --query Plaintext --output text | base64 -d; echo
