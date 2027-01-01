# Recording rules for the availability SLI: check the file, then prove the
# 5-minute error ratio with a unit test on synthetic series.
promtool check rules slo-rules.yml

cat > sli-test.yml <<'YAML'
rule_files: [slo-rules.yml]
evaluation_interval: 1m
tests:
  - interval: 1m
    # 1,000 requests a minute to POST /api/pay: 980 succeed, 20 return 503.
    input_series:
      - series: 'http_requests_total{route="/api/pay",code="201"}'
        values: '0+980x30'
      - series: 'http_requests_total{route="/api/pay",code="503"}'
        values: '0+20x30'
    promql_expr_test:
      - expr: route:http_requests_errors:ratio_rate5m
        eval_time: 20m
        exp_samples:
          - labels: 'route:http_requests_errors:ratio_rate5m{route="/api/pay"}'
            value: 0.02
YAML
promtool test rules sli-test.yml
