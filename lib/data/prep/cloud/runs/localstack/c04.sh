set -euo pipefail
AMI=$(aws ssm get-parameter --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64 --query Parameter.Value --output text)
aws ec2 create-launch-template --launch-template-name web --launch-template-data '{"ImageId":"'$AMI'","InstanceType":"t3.micro"}' > /dev/null
ID=$(aws ec2 run-instances --launch-template LaunchTemplateName=web --count 1 \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=web-1},{Key=env,Value=dev}]' \
  --query 'Instances[0].InstanceId' --output text)
aws ec2 wait instance-running --instance-ids $ID
show() { aws ec2 describe-instances --filters Name=tag:env,Values=dev --query 'Reservations[].Instances[].[Tags[?Key==`Name`]|[0].Value,State.Name]' --output text; }
show
aws ec2 stop-instances --instance-ids $ID > /dev/null
aws ec2 wait instance-stopped --instance-ids $ID
show
