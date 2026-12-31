B=~/c3tools/bin
echo "== wf-bad"; $B/argo lint --offline wf-bad.yaml 2>&1 | tail -4
echo "== rollouts lint"; $B/kubectl-argo-rollouts lint -f rollout.yaml 2>&1 | tail -3; echo rc=$?
$B/kubectl-argo-rollouts lint -f bluegreen.yaml 2>&1 | tail -3
echo "== plugin cmds"; $B/kubectl-argo-rollouts --help 2>&1 | grep -E "^\s+(promote|abort|retry|undo|pause)" 
echo "== rbac"
$B/argocd admin settings rbac can ci-bot sync applications 'team-a/shop' --policy-file rbac.csv
$B/argocd admin settings rbac can ci-bot delete applications 'team-a/shop' --policy-file rbac.csv
$B/argocd admin settings rbac can ci-bot sync applications 'team-b/shop' --policy-file rbac.csv
$B/argocd admin settings rbac can ci-bot get applications 'team-b/shop' --policy-file rbac.csv --default-role role:readonly
echo "== kubeconform"
S='https://raw.githubusercontent.com/datreeio/CRDs-catalog/main/{{.Group}}/{{.ResourceKind}}_{{.ResourceAPIVersion}}.json'
$B/kubeconform -strict -summary -schema-location "$S" app.yaml sensor.yaml rollout.yaml bluegreen.yaml 2>&1 | tail -8
