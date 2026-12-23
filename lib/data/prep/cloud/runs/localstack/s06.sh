set -euo pipefail
B=synfracore-demo-private
aws s3api create-bucket --bucket $B --create-bucket-configuration LocationConstraint=ap-south-1 > /dev/null
aws s3api put-public-access-block --bucket $B --public-access-block-configuration \
  BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
aws s3api get-public-access-block --bucket $B --query 'PublicAccessBlockConfiguration' --output json
