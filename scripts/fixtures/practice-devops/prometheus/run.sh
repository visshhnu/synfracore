B=~/c3tools/bin
$B/promtool check config prom-good.yml; echo "good rc=$?"
$B/promtool check config prom-bad.yml; echo "bad rc=$?"
echo "--- lint good"; $B/promtool check metrics < good.prom; echo rc=$?
echo "--- lint bad"; $B/promtool check metrics < bad.prom; echo rc=$?
$B/prometheus --help 2>&1 | grep -E -- "--agent|retention.time|enable-lifecycle|lookback-delta" | cut -c1-140
rm -rf /tmp/c3prom; $B/prometheus --config.file=prom-good.yml --storage.tsdb.path=/tmp/c3prom --web.listen-address=127.0.0.1:9391 --web.enable-lifecycle > /tmp/c3prom.log 2>&1 &
P=$!; sleep 14
q() { curl -s --data-urlencode "query=$1" http://127.0.0.1:9391/api/v1/query; echo; }
q up; q 'count({__name__=~"scrape_.*"}) by (__name__)'; q 'count({__name__=~"go_gc_duration_seconds.*"})'
curl -s -o /dev/null -w "reload=%{http_code}\n" -X POST http://127.0.0.1:9391/-/reload
kill $P; wait $P 2>/dev/null; echo stopped
