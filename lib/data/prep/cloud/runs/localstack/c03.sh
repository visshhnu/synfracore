set -euo pipefail
# Never hard-code an AMI ID: read the current Amazon Linux 2023 image from the public SSM parameter.
AMI=$(aws ssm get-parameter --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64 --query Parameter.Value --output text)
echo "$AMI" | sed 's/ami-[0-9a-f]*/ami-<id>/'
# A launch template that requires IMDSv2 (session tokens) for the instance metadata service.
aws ec2 create-launch-template --launch-template-name web \
  --launch-template-data '{"ImageId":"'$AMI'","InstanceType":"t3.micro","MetadataOptions":{"HttpTokens":"required","HttpEndpoint":"enabled"}}' \
  --query LaunchTemplate.LatestVersionNumber --output text
aws ec2 describe-launch-template-versions --launch-template-name web \
  --query 'LaunchTemplateVersions[0].LaunchTemplateData.[InstanceType,MetadataOptions.HttpTokens]' --output text
