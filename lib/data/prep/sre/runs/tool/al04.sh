# The fast-burn page (14.4x over 1h and 5m) on two synthetic incidents.
# Six hours of clean traffic first, so the long window starts from real history.
cat > fast-burn-test.yml <<'YAML'
rule_files: [slo-rules.yml]
evaluation_interval: 1m
tests:
  # Incident A: every request fails from minute 360 (a full outage).
  - interval: 1m
    input_series:
      - series: 'http_requests_total{route="/api/pay",code="201"}'
        values: '0+1000x360 360000x60'
      - series: 'http_requests_total{route="/api/pay",code="503"}'
        values: '0x360 1000+1000x59'
    alert_rule_test:
      - eval_time: 360m
        alertname: PaymentsFastBurn
        exp_alerts: []
      - eval_time: 363m
        alertname: PaymentsFastBurn
        exp_alerts:
          - exp_labels: { severity: page, service: payments, slo: payments-availability, route: /api/pay }
            exp_annotations:
              summary: "Payments API is burning its 30-day error budget at 14.4x or faster"
              runbook_url: "https://runbooks.example.com/payments/error-budget-burn"
  # Incident B: 2% of requests fail from minute 360 (a 20x burn).
  - interval: 1m
    input_series:
      - series: 'http_requests_total{route="/api/pay",code="201"}'
        values: '0+1000x360 360980+980x59'
      - series: 'http_requests_total{route="/api/pay",code="503"}'
        values: '0x360 20+20x59'
    alert_rule_test:
      - eval_time: 400m
        alertname: PaymentsFastBurn
        exp_alerts: []
      - eval_time: 406m
        alertname: PaymentsFastBurn
        exp_alerts:
          - exp_labels: { severity: page, service: payments, slo: payments-availability, route: /api/pay }
            exp_annotations:
              summary: "Payments API is burning its 30-day error budget at 14.4x or faster"
              runbook_url: "https://runbooks.example.com/payments/error-budget-burn"
YAML
promtool test rules fast-burn-test.yml
