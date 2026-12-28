# Put a streamed reply back together. The events below are a SCRIPTED copy of
# the shape the Messages API streams (message_start, content_block_start,
# content_block_delta with text_delta, content_block_stop, message_delta,
# message_stop); no API was called.
import json

stream = """event: message_start
data: {"type":"message_start","message":{"id":"msg_x","role":"assistant","content":[]}}

event: content_block_start
data: {"type":"content_block_start","index":0,"content_block":{"type":"thinking","thinking":""}}

event: content_block_stop
data: {"type":"content_block_stop","index":0}

event: content_block_start
data: {"type":"content_block_start","index":1,"content_block":{"type":"text","text":""}}

event: content_block_delta
data: {"type":"content_block_delta","index":1,"delta":{"type":"text_delta","text":"Annual plans get a full refund "}}

event: content_block_delta
data: {"type":"content_block_delta","index":1,"delta":{"type":"text_delta","text":"within 14 days [KB-001]."}}

event: content_block_stop
data: {"type":"content_block_stop","index":1}

event: message_delta
data: {"type":"message_delta","delta":{"stop_reason":"end_turn"},"usage":{"output_tokens":21}}

event: message_stop
data: {"type":"message_stop"}
"""

blocks, stop = {}, None
for line in stream.splitlines():
    if not line.startswith("data: "):
        continue
    ev = json.loads(line[6:])
    if ev["type"] == "content_block_start":
        blocks[ev["index"]] = {"type": ev["content_block"]["type"], "text": ""}
    elif ev["type"] == "content_block_delta" and ev["delta"]["type"] == "text_delta":
        blocks[ev["index"]]["text"] += ev["delta"]["text"]
        print("show to user:", repr(ev["delta"]["text"]))
    elif ev["type"] == "message_delta":
        stop = ev["delta"]["stop_reason"]

# Read text blocks by type: the first block here is a thinking block.
answer = "".join(b["text"] for b in blocks.values() if b["type"] == "text")
print("block types:", [b["type"] for b in blocks.values()])
print("final text:", answer)
print("stop_reason:", stop)
