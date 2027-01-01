"""ob06: trace a checkout that calls the practice service, with the OpenTelemetry
SDK, and send the spans to a local Collector (127.0.0.1:4318) over OTLP/HTTP.
Attribute names follow the stable HTTP semantic conventions."""
import json
import urllib.error
import urllib.parse
import urllib.request

from opentelemetry import trace
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.trace import SpanKind, Status, StatusCode

SERVICE = "http://127.0.0.1:3400"
provider = TracerProvider(resource=Resource.create({"service.name": "checkout", "service.version": "1.4.0", "deployment.environment.name": "laptop"}))
provider.add_span_processor(BatchSpanProcessor(OTLPSpanExporter(endpoint="http://127.0.0.1:4318/v1/traces")))
trace.set_tracer_provider(provider)
tracer = trace.get_tracer("practice.checkout")


def call(method, path, body=None):
    url = SERVICE + path
    u = urllib.parse.urlsplit(url)
    with tracer.start_as_current_span(f"{method}", kind=SpanKind.CLIENT) as span:
        span.set_attribute("http.request.method", method)
        span.set_attribute("url.full", url)
        span.set_attribute("url.path", u.path)
        span.set_attribute("server.address", u.hostname)
        span.set_attribute("server.port", u.port)
        span.set_attribute("http.request.header.authorization", ["Bearer practice-token"])  # the Collector deletes this
        req = urllib.request.Request(url, method=method, data=json.dumps(body).encode() if body else None, headers={"content-type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=5) as r:
                code = r.status
        except urllib.error.HTTPError as e:
            code = e.code
        span.set_attribute("http.response.status_code", code)
        if code >= 400:
            span.set_attribute("error.type", str(code))
            span.set_status(Status(StatusCode.ERROR))
        return code


with tracer.start_as_current_span("checkout") as root:
    root.set_attribute("checkout.items", 2)
    print("health check:", call("GET", "/healthz"))
    print("good payment:", call("POST", "/api/pay", {"amount": 49900, "currency": "INR"}))
    print("bad payment:", call("POST", "/api/pay", {"amount": -1, "currency": "INR"}))
provider.shutdown()  # flush the batch before exit
