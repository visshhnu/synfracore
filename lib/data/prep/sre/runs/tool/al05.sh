# The slow-burn page (6x over 6h and 30m): 0.7% errors (a 7x burn) never
# trips the fast-burn page, but the slow-burn page fires after about 5 hours.
cat > slow-burn-test.yml <<'YAML'
rule_files: [slo-rules.yml]
evaluation_interval: 5m
tests:
  - interval: 1m
    input_series:
      - series: 'http_requests_total{route="/api/pay",code="201"}'
        values: '0+1000x360 360993+993x400'
      - series: 'http_requests_total{route="/api/pay",code="503"}'
        values: '0x360 7+7x400'
    alert_rule_test:
      - eval_time: 700m
        alertname: PaymentsFastBurn
        exp_alerts: []
      - eval_time: 650m
        alertname: PaymentsSlowBurn
        exp_alerts: []
      - eval_time: 700m
        alertname: PaymentsSlowBurn
        exp_alerts:
          - exp_labels: { severity: page, service: payments, slo: payments-availability, route: /api/pay }
            exp_annotations:
              summary: "Payments API is burning its 30-day error budget at 6x or faster"
              runbook_url: "https://runbooks.example.com/payments/error-budget-burn"
YAML
promtool test rules slow-burn-test.yml
