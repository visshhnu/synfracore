B=~/c3tools/bin
$B/promtool check config prom-good.yml 2>&1; echo "good rc=$?"
$B/promtool check metrics < bad.prom 2>&1; echo "bad rc=$?"
$B/promtool check metrics < good.prom 2>&1; echo "goodm rc=$?"
$B/prometheus --help 2>&1 | grep -i -B1 -A2 "agent" | head -12
