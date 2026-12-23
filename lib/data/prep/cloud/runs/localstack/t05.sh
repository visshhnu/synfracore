set -euo pipefail
cat > app.py <<'PY'
import time

def handler(event, context):
    time.sleep(5)          # a slow call to another service
    return "done"
PY
python3 -c "import zipfile; zipfile.ZipFile('fn.zip', 'w').write('app.py')"
echo '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}' > trust.json
ROLE=$(aws iam create-role --role-name slow-fn-role --assume-role-policy-document file://trust.json --query Role.Arn --output text)
aws lambda create-function --function-name slow-fn --runtime python3.13 --handler app.handler \
  --role "$ROLE" --zip-file fileb://fn.zip --timeout 2 > /dev/null
aws lambda wait function-active-v2 --function-name slow-fn
# invoke itself "succeeds" (exit 0, HTTP 200): the failure is in FunctionError and the payload.
aws lambda invoke --function-name slow-fn out.json --query '[StatusCode,FunctionError]' --output text
jq -r .errorMessage out.json
