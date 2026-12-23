set -euo pipefail
cat > bucket.yaml <<'YAML'
AWSTemplateFormatVersion: "2010-09-09"
Description: Reports bucket for one environment
Parameters:
  Env:
    Type: String
    AllowedValues: [dev, prod]
    Default: dev
Resources:
  ReportsBucket:
    Type: AWS::S3::Bucket
    Properties:
      BucketName: !Sub synfracore-reports-${Env}
      VersioningConfiguration:
        Status: Enabled
Outputs:
  BucketName:
    Value: !Ref ReportsBucket
YAML
aws cloudformation validate-template --template-body file://bucket.yaml --query 'Parameters[].ParameterKey' --output text
aws cloudformation deploy --stack-name reports-dev --template-file bucket.yaml --parameter-overrides Env=dev
aws cloudformation describe-stacks --stack-name reports-dev --query 'Stacks[0].[StackStatus,Outputs[0].OutputValue]' --output text
aws s3api get-bucket-versioning --bucket synfracore-reports-dev --query Status --output text
