set -euo pipefail
VPC=$(aws ec2 create-vpc --cidr-block 10.20.0.0/16 --query Vpc.VpcId --output text)
# A PRIVATE hosted zone answers only inside the VPCs associated with it.
Z=$(aws route53 create-hosted-zone --name internal.synfracore.test --caller-reference run-1 \
  --vpc VPCRegion=ap-south-1,VPCId=$VPC --hosted-zone-config PrivateZone=true,Comment=internal-records --query HostedZone.Id --output text)
cat > change.json <<'JSON'
{"Changes":[{"Action":"UPSERT","ResourceRecordSet":{"Name":"orders-db.internal.synfracore.test","Type":"A","TTL":60,"ResourceRecords":[{"Value":"10.20.10.25"}]}}]}
JSON
aws route53 change-resource-record-sets --hosted-zone-id $Z --change-batch file://change.json --query ChangeInfo.Status --output text
aws route53 get-hosted-zone --id $Z --query 'HostedZone.Config.PrivateZone' --output text
aws route53 list-resource-record-sets --hosted-zone-id $Z --query 'ResourceRecordSets[].[Name,Type,TTL]' --output text
