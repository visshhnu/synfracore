D=~/c3tools/bin/docker
$D compose -f stack.yaml config --quiet && echo "compose config OK"
$D compose -f stack.yaml config 2>&1 | sed -n '/^services:/,/^networks:/p' | grep -E "mode:|published|constraints|failure_action|order|encrypted|attachable" | head -12
~/c3tools/bin/kubeconform -strict -summary k8s.yaml 2>&1 | tail -2
~/c3tools/bin/kubeconform -strict -summary k8s-badport.yaml 2>&1 | tail -3
