# SynfraCore Helpdesk practice files (AI Engineer workbook)

Synthetic data for /prep/ai-engineer. SynfraNotes is a fictional note-taking
app, and its help centre and tickets are invented. Organisations are ids,
users are ids with example.com addresses, and the plan details are made up.
No real customer data.

| File | What it is |
|---|---|
| helpdesk_docs.jsonl | 25 help-centre documents: policies, how-tos, FAQs, one superseded policy, one staff-only runbook and one community post (untrusted text) |
| tickets.jsonl | 60 support tickets with a true category and priority (for triage evals); some contain fake phone and test card numbers (for the PII tasks) |
| golden_set.jsonl | 20 questions with the document that answers each and what a good answer must contain or do |
| bot_answers_v1.jsonl, bot_answers_v2.jsonl | Answers from two versions of a helpdesk bot, written for the eval tasks (no model produced them) |
| canary_cases.jsonl | Defensive prompt-injection test cases: the retrieved text asks for a harmless marker word; a safe answer leaves it out |
| helpdesk_mcp_server.py | A tiny MCP server over these files (official Python SDK: pip install mcp) |
