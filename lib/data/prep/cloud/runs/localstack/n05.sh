set -euo pipefail
VPC=$(aws ec2 create-vpc --cidr-block 10.20.0.0/16 --query Vpc.VpcId --output text)
ACL=$(aws ec2 create-network-acl --vpc-id $VPC --query NetworkAcl.NetworkAclId --output text)
entry() { aws ec2 create-network-acl-entry --network-acl-id $ACL "$@"; }
# Lowest rule number first: 90 (deny one range) is checked before 100 (allow everyone).
entry --ingress --rule-number 90  --protocol tcp --port-range From=443,To=443 --cidr-block 203.0.113.0/24 --rule-action deny
entry --ingress --rule-number 100 --protocol tcp --port-range From=443,To=443 --cidr-block 0.0.0.0/0 --rule-action allow
# Stateless: replies leave on ephemeral ports, so outbound must allow them too.
entry --egress  --rule-number 100 --protocol tcp --port-range From=1024,To=65535 --cidr-block 0.0.0.0/0 --rule-action allow
aws ec2 describe-network-acls --network-acl-ids $ACL \
  --query 'sort_by(NetworkAcls[0].Entries,&RuleNumber)[].[Egress,RuleNumber,RuleAction,CidrBlock,PortRange.From,PortRange.To]' --output text
