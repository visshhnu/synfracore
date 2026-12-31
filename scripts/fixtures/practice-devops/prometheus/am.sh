A=~/c3tools/bin/amtool
$A check-config alertmanager.yml
echo "--- page"; $A config routes test --config.file=alertmanager.yml severity=page team=db
echo "--- db warning"; $A config routes test --config.file=alertmanager.yml severity=warning team=db
echo "--- other"; $A config routes test --config.file=alertmanager.yml severity=info
echo "--- tree"; $A config routes show --config.file=alertmanager.yml
echo "--- silence help"; $A silence add --help 2>&1 | grep -E -- "--duration|--comment|--author|matcher" | head -6
