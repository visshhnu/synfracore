set -euo pipefail
vpc() { aws ec2 create-vpc --cidr-block $1 --query Vpc.VpcId --output text; }
main_rt() { aws ec2 describe-route-tables --filters Name=vpc-id,Values=$1 Name=association.main,Values=true --query 'RouteTables[0].RouteTableId' --output text; }
A=$(vpc 10.20.0.0/16); B=$(vpc 10.30.0.0/16)   # CIDRs must not overlap
PCX=$(aws ec2 create-vpc-peering-connection --vpc-id $A --peer-vpc-id $B --query VpcPeeringConnection.VpcPeeringConnectionId --output text)
aws ec2 accept-vpc-peering-connection --vpc-peering-connection-id $PCX --query VpcPeeringConnection.Status.Code --output text
# Peering does nothing until BOTH sides route to the other's CIDR.
aws ec2 create-route --route-table-id $(main_rt $A) --destination-cidr-block 10.30.0.0/16 --vpc-peering-connection-id $PCX > /dev/null
aws ec2 create-route --route-table-id $(main_rt $B) --destination-cidr-block 10.20.0.0/16 --vpc-peering-connection-id $PCX > /dev/null
for v in $A $B; do
  aws ec2 describe-route-tables --route-table-ids $(main_rt $v) --query 'RouteTables[0].Routes[].[DestinationCidrBlock,VpcPeeringConnectionId||GatewayId]' --output text | sed "s/$PCX/<the peering>/"
done
