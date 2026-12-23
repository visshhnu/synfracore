set -euo pipefail
B=synfracore-demo-reports
aws s3api create-bucket --bucket $B --create-bucket-configuration LocationConstraint=ap-south-1 > /dev/null
aws s3api put-bucket-versioning --bucket $B --versioning-configuration Status=Enabled
echo "v1" > report.csv; aws s3 cp report.csv s3://$B/report.csv --quiet
echo "v2" > report.csv; aws s3 cp report.csv s3://$B/report.csv --quiet
aws s3 rm s3://$B/report.csv --quiet          # "deleted" ...
echo "objects listed after delete: $(aws s3 ls s3://$B/ | wc -l)"
# ... but with versioning on, the delete only added a delete marker on top of both versions.
echo "versions kept: $(aws s3api list-object-versions --bucket $B --prefix report.csv --query 'length(Versions)')"
echo "delete markers: $(aws s3api list-object-versions --bucket $B --prefix report.csv --query 'length(DeleteMarkers)')"
# Undelete = delete the delete marker.
M=$(aws s3api list-object-versions --bucket $B --prefix report.csv --query 'DeleteMarkers[0].VersionId' --output text)
aws s3api delete-object --bucket $B --key report.csv --version-id $M > /dev/null
aws s3 cp s3://$B/report.csv -
