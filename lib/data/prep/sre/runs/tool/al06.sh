# Why two windows: a short blip does not page, and the page clears soon
# after the fix even though the 1-hour window is still full of errors.
cat > windows-test.yml <<'YAML'
rule_files: [slo-rules.yml]
evaluation_interval: 1m
tests:
  # A 2-minute blip at 20% errors from minute 360: the 5m window spikes,
  # the 1h window stays under 1.44%, so no page.
  - interval: 1m
    input_series:
      - series: 'http_requests_total{route="/api/pay",code="201"}'
        values: '0+1000x360 360800+800x1 362600+1000x30'
      - series: 'http_requests_total{route="/api/pay",code="503"}'
        values: '0x360 200+200x1 400x30'
    alert_rule_test:
      - eval_time: 363m
        alertname: PaymentsFastBurn
        exp_alerts: []
  # A 60-minute burn at 5% errors from minute 360, then fixed at minute 420.
  - interval: 1m
    input_series:
      - series: 'http_requests_total{route="/api/pay",code="201"}'
        values: '0+1000x360 360950+950x59 418000+1000x30'
      - series: 'http_requests_total{route="/api/pay",code="503"}'
        values: '0x360 50+50x59 3000x30'
    alert_rule_test:
      - eval_time: 418m
        alertname: PaymentsFastBurn
        exp_alerts:
          - exp_labels: { severity: page, service: payments, slo: payments-availability, route: /api/pay }
            exp_annotations:
              summary: "Payments API is burning its 30-day error budget at 14.4x or faster"
              runbook_url: "https://runbooks.example.com/payments/error-budget-burn"
      - eval_time: 427m
        alertname: PaymentsFastBurn
        exp_alerts: []
YAML
promtool test rules windows-test.yml
