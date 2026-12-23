set -euo pipefail
cat > app.py <<'PY'
import json, os

def handler(event, context):
    return {"statusCode": 200, "body": json.dumps({"order": event.get("orderId"), "region": os.environ["AWS_REGION"]})}
PY
python3 -c "import zipfile; zipfile.ZipFile('fn.zip', 'w').write('app.py')"
cat > trust.json <<'JSON'
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}
JSON
ROLE=$(aws iam create-role --role-name orders-fn-role --assume-role-policy-document file://trust.json --query Role.Arn --output text)
aws iam attach-role-policy --role-name orders-fn-role --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
aws lambda create-function --function-name orders-fn --runtime python3.13 --handler app.handler \
  --role "$ROLE" --zip-file fileb://fn.zip --timeout 10 --memory-size 256 --query '[Runtime,Timeout,MemorySize]' --output text
aws lambda wait function-active-v2 --function-name orders-fn
aws lambda invoke --function-name orders-fn --cli-binary-format raw-in-base64-out \
  --payload '{"orderId":"SO-1001"}' out.json --query StatusCode --output text
cat out.json; echo
