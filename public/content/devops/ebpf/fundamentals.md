# eBPF

Linux kernel programmability for Kubernetes: Cilium, Hubble, Tetragon, Falco and bpftrace.


## ⚡ What is eBPF?

eBPF is a Linux kernel technology that lets you **run sandboxed programs inside the kernel at runtime**, without changing kernel source code or loading a kernel module. Each program is checked by the kernel's verifier (it must always run to completion and may only touch memory it is allowed to), compiled to native machine code, and attached to a hook that fires when an event happens: a system call, a kernel function, a packet arriving.

The name: BPF originally stood for Berkeley Packet Filter, and eBPF for "extended BPF". eBPF now does far more than filter packets, so ebpf.io treats it as a standalone term that doesn't stand for anything ([ebpf.io, What is eBPF?](https://ebpf.io/what-is-ebpf/), checked 2026-12-23).

**Analogy.** eBPF is to the Linux kernel what JavaScript is to a web browser (the comparison ebpf.io itself uses). The browser lets a page run small programs safely inside it, in a sandbox, without anyone rebuilding the browser. eBPF lets you load small programs into a running kernel, and the verifier is the sandbox.

Before eBPF, changing what the kernel observes or does meant writing a kernel module: C code that runs with full kernel privileges, can crash the whole machine if it has a bug, and has to be built for each kernel version. An eBPF program loads in milliseconds, cannot crash the kernel (the verifier rejects unsafe programs), and is removed when you stop it.

```flow
{
  "layout": "flow",
  "steps": [
    { "label": "Write", "sublabel": "bpftrace script, C or a tool like Cilium generates it", "color": "slate" },
    { "label": "Verify", "sublabel": "Kernel verifier: safe memory access, always finishes", "color": "blue" },
    { "label": "JIT compile", "sublabel": "Turned into native machine code", "color": "purple" },
    { "label": "Attach to a hook", "sublabel": "syscall, kprobe, tracepoint, network (TC/XDP)", "color": "amber" },
    { "label": "Share results", "sublabel": "eBPF maps: counters, histograms, events read from user space", "color": "green" }
  ]
}
```


#### What makes eBPF important for Kubernetes
| Capability | Without eBPF | With eBPF |
|---|---|---|
| Network policy enforcement | iptables rules, checked one after another; slows down as rules grow | eBPF hash-map lookups that stay fast as the number of services grows |
| Runtime security monitoring | User-space agent polling, higher overhead, can miss short-lived events | Kernel hooks see every event as it happens |
| Distributed tracing | Add an SDK to every app (code changes) | uprobes trace an app with no code changes |
| Load balancing | kube-proxy iptables, one rule per endpoint | Cilium's eBPF datapath can replace kube-proxy entirely |


#### eBPF hook points — where programs attach
| Hook point | What it observes | Used for |
|---|---|---|
| kprobe/tracepoint | System calls, kernel function calls | Security: detect privilege escalation, file access |
| TC (Traffic Control) | Network packets at ingress/egress | Network policy, load balancing |
| XDP (Express Data Path) | Packets before the kernel networking stack | Very fast packet filtering, DDoS mitigation |
| uprobe | User-space function calls (libc, application code) | Zero-instrumentation app tracing |


## ⚡ eBPF in Production DevOps


#### Three areas where eBPF changes things

**Networking:** Cilium replaces kube-proxy. iptables checks rules one after another, so it slows down as the number of Services grows; Cilium's eBPF maps look a Service up directly.


**Security:** Tetragon watches kernel-level behaviour and can enforce policy: not just alert, but block an action or kill the process. A container that reads /etc/passwd, starts an unexpected shell or connects to an unexpected IP can be stopped as it happens.


**Observability:** Hubble and Pixie give you service-level metrics, network flows and CPU profiles without modifying application code or adding sidecars.


#### Cilium, Hubble and Tetragon — practical usage

Hubble shows the network flows Cilium sees. These flags are from `hubble observe --help` in Hubble v1.20.6 (checked 2026-12-23):

```bash
hubble observe --namespace production --follow        # every flow in a namespace, live
hubble observe --pod production/payment-api --protocol http
hubble observe --pod production/payment-api --verdict DROPPED   # what policy blocked
hubble observe --pod production/payment-api --type l7           # HTTP/DNS/Kafka requests only
```

Tetragon loads a `TracingPolicy` that says which kernel functions to watch. This one, cut down from Tetragon's own `tcp-connect.yaml` example, reports every TCP connect and close with the process that made it:

```yaml
apiVersion: cilium.io/v1alpha1
kind: TracingPolicy
metadata:
  name: connect
spec:
  kprobes:
  - call: tcp_connect      # kernel function called for every outgoing TCP connection
    syscall: false
    args:
    - index: 0
      type: sock           # Tetragon decodes the socket into addresses and ports
  - call: tcp_close
    syscall: false
    args:
    - index: 0
      type: sock
```

```bash
kubectl apply -f connect.yaml
# Watch the events from the Tetragon agent (compact, one line per event):
kubectl exec -n kube-system ds/tetragon -c tetragon -- tetra getevents -o compact
# One line per event: "🔌 connect" or "🧹 close", then the pod or process,
# then "tcp <source ip>:<port> -> <destination ip>:<port>".
```

The SynfraCore team ran this policy on 2026-12-23 with Tetragon v1.8.0, as the documented Docker container rather than on a cluster. A `wget` to ebpf.io from another container showed up as a `connect` event to port 443. Run record: `scripts/labs/runs/2026-12-23/lesson7-ebpf.txt`.


## 🛠️ eBPF Tools Reference


#### bpftrace one-liners

bpftrace is a small language for writing eBPF programs on one line. The first and third lines come from bpftrace's own one-liner tutorial. The second follows its `tcpconnect.bt` tool:

```bash
# Which files are processes opening right now?
bpftrace -e 'tracepoint:syscalls:sys_enter_openat { printf("%s %s\n", comm, str(args.filename)); }'

# Every outgoing TCP connection: process name and destination address
bpftrace -e 'kprobe:tcp_connect { $sk = (struct sock *)arg0; printf("%s -> %s\n", comm, ntop($sk->__sk_common.skc_daddr)); }'

# Which processes make the most system calls? (Ctrl-C prints the counts)
bpftrace -e 'tracepoint:raw_syscalls:sys_enter { @[comm] = count(); }'
```

A kprobe has no named `args`; you read the function's raw arguments (`arg0`, `arg1`, …) and cast them to the right kernel type. Tracepoints have named, stable `args` fields. That's why the TCP one-liner casts `arg0` to `struct sock *`.

#### BCC tools

BCC ships ready-made tools written in Python + eBPF. Four you will use first (from the BCC README):

| Tool | What it traces |
|---|---|
| `execsnoop` | New processes, via `exec()` |
| `opensnoop` | `open()` system calls: which process opened which file |
| `tcpconnect` | Active TCP connections (`connect()`) |
| `biolatency` | Block device (disk) I/O latency, as a histogram |

On Ubuntu they come from the `bpfcc-tools` package, with a `-bpfcc` suffix (`execsnoop-bpfcc`). BCC compiles its programs when it starts, so it needs the running kernel's headers. When the SynfraCore team tried `execsnoop` on 2026-12-23 in Docker Desktop's WSL2 kernel, which ships no headers, it failed with "Unable to find kernel headers". bpftrace, which reads the kernel's BTF type information instead, worked on the same machine.

**Interview answer — "A container is slow and you don't know why. Where does eBPF help?"** Start broad, then narrow down. Use `execsnoop` to spot processes that start and die over and over, and `opensnoop` for files the app keeps failing to open. Use `biolatency` to check whether disk I/O is the bottleneck, and `tcpconnect` for connections to services you didn't expect. All of them run without restarting or changing the application, which is the main reason to reach for eBPF in production.


## 🔐 Cilium — eBPF for Kubernetes Networking

#### Cilium — the most important eBPF tool for Kubernetes
Cilium is a Kubernetes CNI (Container Network Interface) plugin that uses eBPF instead of iptables for networking and security. GKE Dataplane V2, for example, is implemented using Cilium ([Google Cloud docs](https://cloud.google.com/kubernetes-engine/docs/concepts/dataplane-v2), checked 2026-12-23).

| Feature | What it does |
|---|---|
| Network Policy | L3/L4/L7 network policies enforced by eBPF, including HTTP-level rules |
| Service Load Balancing | Replaces kube-proxy: eBPF maps look Services up directly instead of walking iptables rules |
| Hubble | Real-time network observability: see every flow between pods with no app changes |
| ClusterMesh | Multi-cluster connectivity between Kubernetes clusters |
| Transparent Encryption | WireGuard or IPsec encryption between nodes, no sidecar needed |

```bash
# Install Cilium (replaces kube-proxy). Without kube-proxy, Cilium must be
# told where the API server is: set API_SERVER_IP and API_SERVER_PORT first.
helm repo add cilium https://helm.cilium.io
helm install cilium cilium/cilium   --namespace kube-system   --set kubeProxyReplacement=true   --set k8sServiceHost=${API_SERVER_IP}   --set k8sServicePort=${API_SERVER_PORT}   --set hubble.relay.enabled=true   --set hubble.ui.enabled=true

# Check Cilium status
cilium status

# Hubble CLI — observe network flows in real time
hubble observe --namespace production
hubble observe --pod payment-api --protocol http

# DNS requests from the payment-api pod
hubble observe --pod payment-api --protocol dns
```

#### L7 network policy with Cilium (iptables cannot do this)
```yaml
apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: payment-api-policy
spec:
  endpointSelector:
    matchLabels:
      app: payment-api
  ingress:
  - fromEndpoints:
    - matchLabels:
        app: order-service
    toPorts:
    - ports:
      - port: "8080"
        protocol: TCP
      rules:
        http:
        - method: POST
          path: /api/v1/payment    # only allow POST to this path
# GET requests from order-service are DENIED
```


## 👁️ Hubble, Falco and eBPF Observability

#### eBPF for observability — zero instrumentation tracing
| Tool | What it does |
|---|---|
| Pixie (CNCF sandbox project) | Auto-instruments K8s apps — HTTP, gRPC, SQL traces with zero code changes. Uses eBPF uprobes. |
| Hubble (Cilium) | Network-level observability — see all traffic flows, DNS queries, dropped packets. |
| Falco | Security monitoring — detect abnormal system calls (shell spawned in container, file write in /etc). |
| bpftrace | Ad-hoc kernel tracing — write one-liners to trace any kernel event for debugging. |
| Tetragon (Cilium) | Security observability and enforcement — can kill a process that violates policy, using eBPF. |

```bash
# Falco — detect a shell spawned inside a container (possible attack).
# The default rule "Terminal shell in container" has priority NOTICE:
kubectl logs -n falco -l app.kubernetes.io/name=falco | grep "Terminal shell in container"

# bpftrace — trace outgoing TCP connections in real time
bpftrace -e 'kprobe:tcp_connect { $sk = (struct sock *)arg0; printf("%s -> %s\n", comm, ntop($sk->__sk_common.skc_daddr)); }'

# Pixie — HTTP requests without code changes (after installing Pixie on the cluster).
# Script arguments go after "--", each with two dashes:
px run px/http_data -- --start_time=-5m   # last 5 minutes of HTTP traffic
```

Sources (checked 2026-12-23): Falco's rule from `falcosecurity/rules` `falco_rules.yaml`; Pixie's argument syntax from docs.px.dev "Using the CLI" and the `px/http_data` script's own `start_time` argument (default `-5m`).


## Try it (2 minutes)

On a Linux machine with Docker (Docker Desktop works too) whose kernel has BTF type information (the file `/sys/kernel/btf/vmlinux` exists), watch every file your system opens for three seconds:

```bash
docker run --rm --privileged --pid=host alpine:3 sh -c '
  mount -t tracefs tracefs /sys/kernel/tracing
  apk add -q bpftrace
  timeout -s INT 3 bpftrace -e "tracepoint:syscalls:sys_enter_openat { printf(\"%s %s\n\", comm, str(args.filename)); }"'
```

Each line is a process name, then the file it opened, for example `kubelet /proc/diskstats`. Nothing was installed on the host and no program was changed, and once `timeout` stops bpftrace the eBPF program is gone from the kernel. `--privileged` is needed because loading eBPF programs needs root-level kernel access; only do this on a machine you own.


## 🎯 Interview Questions

**Q: What is eBPF, and why is it called a paradigm shift for observability and security?**
eBPF lets you run sandboxed programs inside the Linux kernel safely. Before eBPF, seeing what processes do at kernel level meant either kernel modules (a bug can crash the machine) or user-space tools like `strace`, which slow the traced process down a lot. eBPF programs are checked by the kernel's verifier before they run (they must finish, and may only touch allowed memory), so they are safe in production. The shift: you get observability without changing application code, without loading kernel modules and without restarting anything. One kernel-level mechanism now powers networking (Cilium), security (Tetragon, Falco) and tracing (bpftrace, Pixie).

**Q: Why can Cilium replace kube-proxy, and what changes when it does?**
kube-proxy programs iptables (or IPVS) rules for every Service endpoint, and iptables checks its rules one after another. Cilium handles Service load balancing in its eBPF datapath with hash-map lookups instead. Without kube-proxy, Cilium must be told how to reach the API server (`k8sServiceHost` / `k8sServicePort`), because the in-cluster `kubernetes` Service address only works once something is load-balancing Services.

**Q: Falco and Tetragon both use eBPF for runtime security. What is the difference?**
Falco is mainly detection: it matches kernel events against rules (for example "Terminal shell in container") and raises alerts. Tetragon does observability and enforcement: its `TracingPolicy` can also act in the kernel, for example by killing the offending process. Many teams use Falco's rule set for alerting and add enforcement only where they are sure the policy won't break the application.
