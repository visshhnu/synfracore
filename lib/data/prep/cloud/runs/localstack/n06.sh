set -euo pipefail
VPC=$(aws ec2 create-vpc --cidr-block 10.20.0.0/16 --query Vpc.VpcId --output text)
RT=$(aws ec2 create-route-table --vpc-id $VPC --query RouteTable.RouteTableId --output text)
# Gateway endpoint: S3 traffic from subnets using this route table stays on the AWS network, no NAT needed.
EP=$(aws ec2 create-vpc-endpoint --vpc-id $VPC --vpc-endpoint-type Gateway \
  --service-name com.amazonaws.ap-south-1.s3 --route-table-ids $RT --query VpcEndpoint.VpcEndpointId --output text)
aws ec2 describe-vpc-endpoints --vpc-endpoint-ids $EP --query 'VpcEndpoints[0].[VpcEndpointType,ServiceName,State]' --output text
aws ec2 describe-vpc-endpoints --vpc-endpoint-ids $EP --query 'length(VpcEndpoints[0].RouteTableIds)' --output text
