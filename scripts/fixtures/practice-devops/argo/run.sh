B=~/c3tools/bin
for f in wf-dag.yaml wf-outputs.yaml cron-good.yaml cron-old.yaml; do echo "== $f"; $B/argo lint --offline $f 2>&1 | tail -4; done
echo "== refs (offline, with templates)"; $B/argo lint --offline wft.yaml 2>&1 | tail -4
echo "== submit -p flag"; $B/argo submit --help 2>&1 | grep -E -- "-p, --parameter" 
