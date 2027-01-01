# `for:` keeps an alert pending until the condition has held that long.
cat > for-rules.yml <<'YAML'
groups:
  - name: for-demo
    rules:
      - alert: PaymentsErrorRatioHigh
        expr: route:http_requests_errors:ratio_rate5m > 0.05
        for: 10m
        labels: { severity: ticket, service: payments }
YAML
cat > for-test.yml <<'YAML'
rule_files: [slo-rules.yml, for-rules.yml]
evaluation_interval: 1m
tests:
  # 10% errors for 6 minutes only: pending, never firing.
  - interval: 1m
    input_series:
      - series: 'http_requests_total{route="/api/pay",code="201"}'
        values: '0+1000x60 60900+900x5 66400+1000x30'
      - series: 'http_requests_total{route="/api/pay",code="503"}'
        values: '0x60 100+100x5 600x30'
    alert_rule_test:
      - eval_time: 66m
        alertname: PaymentsErrorRatioHigh
        exp_alerts: []
      - eval_time: 80m
        alertname: PaymentsErrorRatioHigh
        exp_alerts: []
  # 10% errors that keep going: fires once it has held for 10 minutes.
  - interval: 1m
    input_series:
      - series: 'http_requests_total{route="/api/pay",code="201"}'
        values: '0+1000x60 60900+900x40'
      - series: 'http_requests_total{route="/api/pay",code="503"}'
        values: '0x60 100+100x40'
    alert_rule_test:
      - eval_time: 68m
        alertname: PaymentsErrorRatioHigh
        exp_alerts: []
      - eval_time: 75m
        alertname: PaymentsErrorRatioHigh
        exp_alerts:
          - exp_labels: { severity: ticket, service: payments, route: /api/pay }
YAML
promtool check rules for-rules.yml
promtool test rules for-test.yml
