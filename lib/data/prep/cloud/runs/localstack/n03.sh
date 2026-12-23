set -euo pipefail
VPC=$(aws ec2 create-vpc --cidr-block 10.20.0.0/16 --query Vpc.VpcId --output text)
subnet() { aws ec2 create-subnet --vpc-id $VPC --cidr-block $1 --availability-zone $2 --query Subnet.SubnetId --output text; }
PUB_A=$(subnet 10.20.0.0/24 ap-south-1a);  PUB_B=$(subnet 10.20.1.0/24 ap-south-1b)
APP_A=$(subnet 10.20.10.0/24 ap-south-1a); APP_B=$(subnet 10.20.11.0/24 ap-south-1b)
IGW=$(aws ec2 create-internet-gateway --query InternetGateway.InternetGatewayId --output text)
aws ec2 attach-internet-gateway --internet-gateway-id $IGW --vpc-id $VPC
# A subnet is "public" only because its route table sends 0.0.0.0/0 to the internet gateway.
RT=$(aws ec2 create-route-table --vpc-id $VPC --query RouteTable.RouteTableId --output text)
aws ec2 create-route --route-table-id $RT --destination-cidr-block 0.0.0.0/0 --gateway-id $IGW > /dev/null
for s in $PUB_A $PUB_B; do
  aws ec2 associate-route-table --route-table-id $RT --subnet-id $s > /dev/null
  aws ec2 modify-subnet-attribute --subnet-id $s --map-public-ip-on-launch
done
aws ec2 describe-subnets --filters Name=vpc-id,Values=$VPC \
  --query 'sort_by(Subnets,&CidrBlock)[].[CidrBlock,AvailabilityZone,MapPublicIpOnLaunch]' --output text
aws ec2 describe-route-tables --route-table-ids $RT --query 'RouteTables[0].Routes[].[DestinationCidrBlock,GatewayId]' --output text | sed "s/$IGW/<the internet gateway>/"
