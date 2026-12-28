# A tool-calling loop with a SCRIPTED model (fixed replies, not a real LLM),
# to show the loop's control flow: run the tools the model asks for, feed the
# results back, and stop on a final answer, a turn limit or a budget.
import json

TOOLS = {
    "search_docs": lambda a: [{"id": "KB-001", "title": "Refund policy"}],
    "read_doc": lambda a: "Annual plans: full refund within 14 days of purchase...",
}
SCRIPT = [  # what the "model" replies on each turn
    {"stop_reason": "tool_use", "tool": "search_docs", "input": {"query": "annual refund"}, "tokens": 120},
    {"stop_reason": "tool_use", "tool": "read_doc", "input": {"doc_id": "KB-001"}, "tokens": 90},
    {"stop_reason": "end_turn", "text": "Yes: within 14 days of purchase you get a full refund [KB-001].", "tokens": 60},
]

def run(script, max_turns=6, token_budget=1_000):
    messages, used = [{"role": "user", "content": "Can I get my money back on an annual plan bought 9 days ago?"}], 0
    for turn in range(1, max_turns + 1):
        reply = script[min(turn - 1, len(script) - 1)]
        used += reply["tokens"]
        if used > token_budget:
            return f"stopped: token budget {token_budget} exceeded at turn {turn}"
        if reply["stop_reason"] == "end_turn":
            return f"answer after {turn} turns ({used} tokens): {reply['text']}"
        result = TOOLS[reply["tool"]](reply["input"])
        print(f"turn {turn}: {reply['tool']}({json.dumps(reply['input'])}) -> {str(result)[:50]}")
        messages += [{"role": "assistant", "tool": reply["tool"]}, {"role": "user", "tool_result": result}]
    return f"stopped: max_turns={max_turns} reached without an answer"

print(run(SCRIPT))
print(run([SCRIPT[0]] * 10))              # a model that never finishes
print(run(SCRIPT, token_budget=150))      # a tight budget
