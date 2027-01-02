# Senior DevOps & Platform Engineer workbook: practice files

Every coding task from the workbook at https://synfracore.com/prep/senior-platform,
as a starter file with the same tests. No zip: download what you need.

## Python tasks (py/)

py01.py to py30.py, and fl01.py (Mock B). Each file has the task as a
docstring, the function signatures with empty bodies, and the tests.

    pip install pytest
    pytest -q -rA py/py01.py

The tests fail (or error) until you write the function. Set a timer (the budget is in
each task's title on the workbook page) and make them pass.

## Shell tasks (sh/)

sh01.sh to sh15.sh. Each script writes its own practice data, then runs your
answer. Put your answer between the `# >>> answer` and `# <<< answer` lines.

    bash sh/sh07.sh

Needs bash, awk, sed, grep, find, xargs and jq (WSL works on Windows).

## Read this code (read-code/)

rc01 to rc10: each file has the buggy version, the fix and the tests that show
both. Read the task on the workbook page and find the problem before you open
the file.

    pytest -q -rA read-code/rc03.py
    bash read-code/rc01.sh

All data is made up. Nothing here needs a network connection, a cloud account
or Docker.

Files: 56 (plus this README).
