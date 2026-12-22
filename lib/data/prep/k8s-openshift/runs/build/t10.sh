# Every pod that is not Running, or Running but not all containers ready.
awk 'NR > 1 { split($3, r, "/"); if ($4 != "Running" || r[1] != r[2]) print $1 "/" $2, $3, $4 }' pods.txt
