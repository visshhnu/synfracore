# Inhibition, on a real Alertmanager on 127.0.0.1 (no cluster, no real pager).
alertmanager --config.file=alertmanager.yml --storage.path=am-data \
  --web.listen-address=127.0.0.1:9093 --cluster.listen-address= --log.level=error &
AM=$!
A="--alertmanager.url=http://127.0.0.1:9093"
for i in $(seq 1 50); do amtool $A config show >/dev/null 2>&1 && break; sleep 0.2; done
names() { amtool $A alert query "$@" --output=simple | awk 'NR > 1 { print "  " $1 }' | sort; }

echo "=== 1. fast burn and slow burn together"
amtool $A alert add PaymentsSlowBurn severity=page service=payments slo=payments-availability env=prod
amtool $A alert add PaymentsFastBurn severity=page service=payments slo=payments-availability env=prod
sleep 2
echo "not muted:"; names --active
echo "inhibited:"; names --inhibited

echo "=== 2. the ledger goes down, and a latency page arrives"
amtool $A alert add LedgerDown severity=page service=ledger env=prod
amtool $A alert add PaymentsLatencyHigh severity=page service=payments env=prod
sleep 2
echo "not muted:"; names --active
echo "inhibited:"; names --inhibited
kill $AM; wait $AM 2>/dev/null || true  # Alertmanager exits 143 on SIGTERM
