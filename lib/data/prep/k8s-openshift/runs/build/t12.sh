# Warning events, grouped by REASON.
awk 'NR > 1 && $2 == "Warning" {print $3}' events.txt | sort | uniq -c | sort -k1,1nr -k2
