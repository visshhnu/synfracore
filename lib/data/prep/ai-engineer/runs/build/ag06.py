# Tool errors are data for the model, not crashes for the app. A SCRIPTED
# model calls a tool with a bad id, gets the error back as a tool result
# (is_error), and corrects itself; a transient error is retried by the app.
import json

calls = {"n": 0}
def get_ticket(ticket_id):
    calls["n"] += 1
    if not ticket_id.startswith("T-"):
        raise ValueError(f"ticket_id must look like T-0001, got {ticket_id!r}")
    if calls["n"] == 2:
        raise TimeoutError("ticket service timed out")
    return {"ticket_id": ticket_id, "subject": "Refund for annual plan"}

def call_tool(name, args, retries=2):
    for attempt in range(1, retries + 2):
        try:
            return {"is_error": False, "content": json.dumps(get_ticket(**args))}
        except TimeoutError as e:          # transient: retry here, quietly
            print(f"  app retry {attempt}: {e}")
        except ValueError as e:            # the model's mistake: tell the model
            return {"is_error": True, "content": str(e)}
    return {"is_error": True, "content": "ticket service unavailable, try later"}

for args in [{"ticket_id": "17"}, {"ticket_id": "T-0017"}]:  # scripted model turns
    r = call_tool("get_ticket", args)
    print(f"get_ticket({args['ticket_id']}) -> is_error={r['is_error']}: {r['content']}")
