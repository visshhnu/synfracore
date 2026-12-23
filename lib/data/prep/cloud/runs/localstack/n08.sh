set -euo pipefail
VPC=$(aws ec2 create-vpc --cidr-block 10.20.0.0/16 --query Vpc.VpcId --output text)
PUB=$(aws ec2 create-subnet --vpc-id $VPC --cidr-block 10.20.0.0/24 --availability-zone ap-south-1a --query Subnet.SubnetId --output text)
APP=$(aws ec2 create-subnet --vpc-id $VPC --cidr-block 10.20.10.0/24 --availability-zone ap-south-1a --query Subnet.SubnetId --output text)
IGW=$(aws ec2 create-internet-gateway --query InternetGateway.InternetGatewayId --output text)
aws ec2 attach-internet-gateway --internet-gateway-id $IGW --vpc-id $VPC
# A public NAT gateway lives in a PUBLIC subnet and needs an Elastic IP.
EIP=$(aws ec2 allocate-address --domain vpc --query AllocationId --output text)
NAT=$(aws ec2 create-nat-gateway --subnet-id $PUB --allocation-id $EIP --query NatGateway.NatGatewayId --output text)
aws ec2 wait nat-gateway-available --nat-gateway-ids $NAT
# The PRIVATE subnet's default route points at the NAT gateway.
RT=$(aws ec2 create-route-table --vpc-id $VPC --query RouteTable.RouteTableId --output text)
aws ec2 create-route --route-table-id $RT --destination-cidr-block 0.0.0.0/0 --nat-gateway-id $NAT > /dev/null
aws ec2 associate-route-table --route-table-id $RT --subnet-id $APP > /dev/null
aws ec2 describe-nat-gateways --nat-gateway-ids $NAT --query 'NatGateways[0].State' --output text
aws ec2 describe-route-tables --route-table-ids $RT --query 'RouteTables[0].Routes[].[DestinationCidrBlock,NatGatewayId||GatewayId]' --output text | sed "s/$NAT/<the NAT gateway>/"
