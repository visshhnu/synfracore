# AI for DevOps workbook: practice files

Fictional data made for the SynfraCore AI-DevOps workbook (/prep/ai-devops).
No real company, person, customer or system is described. Download all files
into one folder and run the workbook's Python tasks there (Python 3, standard
library only).

| File | What it is | Used by |
|---|---|---|
| latency.csv | 180 minutes of a chat API: requests/s, p95 latency, error rate | ai01, ai02 |
| app.log | 240 log lines from an LLM gateway and model server | ai03 |
| alerts.csv | 36 alert notifications | ai04 |
| prompts_train.csv, prompts_live.csv | Prompt length and language, training sample vs live traffic | ob01, ob02 |
| llm_requests.csv | 400 gateway requests: route, tokens, latency, status, cache hit | lo01, cc01 |
| eval_answers.csv | 40 graded eval cases: expected answer, current model, two candidates | lo02 |
| pr_texts.txt | 8 pull-request descriptions, two with instructions aimed at an AI reviewer | sg01 |

Every Python task in the workbook runs against these exact files on every
build of the site, and its output must match the output shown on the page.
