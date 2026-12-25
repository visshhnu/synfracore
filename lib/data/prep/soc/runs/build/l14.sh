# Firewall: distinct destination ports per source, and how many were denied.
awk -F, 'NR > 1 { k = $4 FS $6; if (!((k, $7) in seen)) { seen[k, $7] = 1; ports[k]++ } if ($2 == "deny") deny[k]++ }
END { for (k in ports) if (ports[k] >= 20) { split(k, a, FS); printf "%s -> %s: %d distinct ports, %d denied\n", a[1], a[2], ports[k], deny[k] } }' firewall.csv
