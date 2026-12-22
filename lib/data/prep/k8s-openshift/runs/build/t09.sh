# Count shop-prod pods by the STATUS column (4th column with -A).
awk '$1 == "shop-prod" {print $4}' pods.txt | sort | uniq -c | sort -k1,1nr -k2
