# Routing: check the config, then ask amtool where each alert would go.
amtool check-config alertmanager.yml
amtool config routes show --config.file=alertmanager.yml
echo "--- severity=page service=payments"
amtool config routes test --config.file=alertmanager.yml severity=page service=payments
echo "--- severity=page service=alarm-pipeline"
amtool config routes test --config.file=alertmanager.yml severity=page service=alarm-pipeline
echo "--- severity=ticket service=payments"
amtool config routes test --config.file=alertmanager.yml severity=ticket service=payments
echo "--- severity=warning service=payments (no route matches: the default)"
amtool config routes test --config.file=alertmanager.yml severity=warning service=payments
echo "--- assert: pages for payments reach the payments pager"
amtool config routes test --config.file=alertmanager.yml --verify.receivers=payments-pager severity=page service=payments
