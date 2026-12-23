// AI-DevOps workbook: "Cost and capacity". Measured numbers only, no prices.
import type { PrepSection } from "../types";
import { S, buildTask, checked, onceTask, qa } from "./sources";

export const costCapacity: PrepSection = {
  slug: "cost-capacity",
  title: "Cost and capacity",
  intro: "Size AI serving from measured numbers: tokens per second, latency, concurrency. No prices here: they change too often and differ by contract, so every answer works from your own measured volumes and your own price sheet.",
  countLabel: "2 tasks, 6 questions",
  items: [
    buildTask("cc01", {
      level: "Intermediate", title: "From measured latency to concurrent streams", tags: ["capacity", "littles-law"],
      reviewedAgainst: "the practice data",
      why: "\"How many replicas do we need for 10 requests per second?\" has a one-line answer once you know the average time a request spends in the system.",
      task: "From the successful, uncached chat requests in `llm_requests.csv`, compute output tokens per second per stream and the mean latency, then use Little's law (concurrency = arrival rate × time in system) for 2, 5 and 10 requests per second.",
      after: [{ md: "At 10 req/s and 5.3 s per request, about 53 requests are in flight at any moment. If one replica serves 16 concurrent streams within your latency target (measure it: it depends on the model, GPU and context length), you need 4 replicas, plus headroom for peaks and for a replica that is restarting. The same arithmetic tells you that halving output length roughly halves the replicas." }],
    }),
    onceTask("ollama", "cc02", {
      level: "Basic", title: "Measure output speed on your own machine", tags: ["benchmark", "ollama"],
      reviewedAgainst: "the Ollama API docs",
      task: "Warm both models, then generate 96 tokens three times with each and print tokens per second from `eval_count` and `eval_duration`.",
      after: [{ md: "About 10 tokens/s for Granite 3B and 14 for Qwen 0.8B on this 12-CPU laptop: fine for learning, far too slow for many users (a GPU serving engine with batching is a different league). Always warm up first, run several times and report the median; benchmark with prompts and output lengths like your real traffic." }],
    }),
    qa("cc03", { level: "Intermediate", title: "The cost levers, in order", tags: ["cost"],
      answer: "Measure first (tokens per route and tenant, lo01), then: **don't call the model** when you don't need to (rules, caching: lo07); **shorter prompts** (trim history, fewer retrieved chunks, shared-prefix caching); **shorter outputs** (output limits, ask for the format you need); **smaller model** for routes where your evals show it's good enough (routing in the gateway); **batch** non-interactive work; then infrastructure (quantisation, better batching, right-sized GPUs, scale-to-zero for idle endpoints). Each lever is checked against the eval gate: a cheaper answer that's wrong is the most expensive one." }),
    qa("cc04", { level: "Intermediate", title: "Batching and concurrency on a GPU server", tags: ["batching", "throughput"],
      answer: "A GPU generates tokens for many requests in one step almost as fast as for one, so throughput comes from **batching** concurrent requests (engines like vLLM add new requests to the running batch continuously instead of waiting for a batch to finish). More concurrency raises total tokens per second but also each user's latency, and is limited by KV-cache memory (long contexts × many requests). So capacity is a curve: measure throughput and p95 latency at increasing concurrency, and pick the highest concurrency that still meets your latency SLO. That number, not GPU utilisation, sizes your replicas." }),
    qa("cc05", { level: "Intermediate", title: "Quantisation trade-offs", tags: ["quantisation"], sources: [S.graniteOllama],
      answer: "Fewer bits per weight: less memory (a 3B model drops from about 6 GB at 16-bit to 2.2 GB at 4-bit, sm01), so a smaller or cheaper GPU or more replicas per GPU, and faster CPU inference. The cost is some quality, usually small for 8-bit and larger at 4-bit and below, and different per task, so run your eval set on the quantised version before switching. On GPUs the speed gain depends on whether the engine has fast kernels for that format; on CPUs (Ollama/llama.cpp) 4-bit is the normal choice.",
      v: checked("The 2.2 GB size of granite4.2:3b read on ollama.com/library/granite4.2 and in task sm01's run on 2026-12-23.") }),
    qa("cc06", { level: "Intermediate", title: "GPU utilisation is not capacity", tags: ["gpu", "metrics"],
      answer: "\"GPU at 100%\" can mean fully used and healthy, or saturated with a growing queue; \"GPU at 30%\" can mean idle, or a server limited by memory, CPU preprocessing, or a small batch size. Capacity decisions use **user-facing** numbers: requests waiting, TTFT and latency at the current concurrency, KV-cache usage. Utilisation helps find waste (a GPU at 5% all night is a scale-down or scale-to-zero candidate) and bottlenecks, not how many replicas you need." }),
    qa("cc07", { level: "Intermediate", title: "Scale to zero and cold starts", tags: ["autoscaling", "cold-start"], sources: [S.kserveAutoscale],
      answer: "Scaling an idle endpoint to zero saves the most expensive resource (an idle GPU), and every first request after idle pays the full start: schedule a pod, maybe add a node, pull a large image, load the weights (16 s for a 2.2 GB model on a laptop in sm02; minutes for large models on GPUs). Use it for internal tools, batch-like or spiky low-volume routes; keep a warm minimum for user-facing chat. Reduce cold starts with smaller images, node-local model caches, pre-pulled images and a scale-down delay (KServe's KEDA setup waits 300 s by default).",
      v: checked("The 300-second default delay read on KServe's generative-inference autoscaling page on 2026-12-23.") }),
    qa("cc08", { level: "Advanced", title: "Showing cost per team", tags: ["finops", "chargeback"],
      answer: "Attribute every request to a team, product and route at the gateway (API keys per team, or headers), record input and output tokens and the model, and multiply by your **own** price sheet (hosted APIs) or by the cost of the serving capacity divided by tokens served (self-hosted). Publish a weekly table per team: tokens, cost, cost per successful request, cache hit rate. Showback alone usually cuts waste; add budgets and alerts per team for the rest. Keep GPU training costs separate: they are per job, and Kueue quotas (gp03) are the control." }),
  ],
};
