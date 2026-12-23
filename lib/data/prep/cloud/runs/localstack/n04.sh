set -euo pipefail
VPC=$(aws ec2 create-vpc --cidr-block 10.20.0.0/16 --query Vpc.VpcId --output text)
WEB=$(aws ec2 create-security-group --group-name web --description "web tier" --vpc-id $VPC --query GroupId --output text)
APP=$(aws ec2 create-security-group --group-name app --description "app tier" --vpc-id $VPC --query GroupId --output text)
aws ec2 authorize-security-group-ingress --group-id $WEB --protocol tcp --port 443 --cidr 0.0.0.0/0 > /dev/null
# The app tier accepts 8080 only from members of the web group: a group reference, not an IP range.
aws ec2 authorize-security-group-ingress --group-id $APP --protocol tcp --port 8080 --source-group $WEB > /dev/null
echo "app inbound:"
aws ec2 describe-security-groups --group-ids $APP \
  --query 'SecurityGroups[0].IpPermissions[].[IpProtocol,FromPort,UserIdGroupPairs[0].GroupId]' --output text | sed "s/$WEB/<the web group>/"
echo "app outbound (the default rule):"
aws ec2 describe-security-groups --group-ids $APP \
  --query 'SecurityGroups[0].IpPermissionsEgress[].[IpProtocol,IpRanges[0].CidrIp]' --output text
