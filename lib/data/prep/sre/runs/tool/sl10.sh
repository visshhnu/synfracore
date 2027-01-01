# Latency SLI from a histogram: the share of requests answered within 250 ms.
cat > latency-rules.yml <<'YAML'
groups:
  - name: payments-latency-sli
    rules:
      - record: route:http_request_duration_seconds:ratio_under_250ms_rate5m
        expr: |
          sum by (route) (rate(http_request_duration_seconds_bucket{route="/api/pay",le="0.25"}[5m]))
          /
          sum by (route) (rate(http_request_duration_seconds_count{route="/api/pay"}[5m]))
YAML
cat > latency-test.yml <<'YAML'
rule_files: [latency-rules.yml]
evaluation_interval: 1m
tests:
  - interval: 1m
    # 1,000 requests a minute; 960 of them land in the le="0.25" bucket.
    input_series:
      - series: 'http_request_duration_seconds_bucket{route="/api/pay",le="0.25"}'
        values: '0+960x30'
      - series: 'http_request_duration_seconds_count{route="/api/pay"}'
        values: '0+1000x30'
    promql_expr_test:
      - expr: route:http_request_duration_seconds:ratio_under_250ms_rate5m
        eval_time: 20m
        exp_samples:
          - labels: 'route:http_request_duration_seconds:ratio_under_250ms_rate5m{route="/api/pay"}'
            value: 0.96
YAML
promtool check rules latency-rules.yml
promtool test rules latency-test.yml
