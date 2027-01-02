// Senior platform workbook: Python tasks 1-15 (Basic and Intermediate; tasks
// 16-30 are in coding-python-advanced.ts, split for page weight). Each is one
// file (solution + pytest tests, standard library only); the stored runs are
// py records py01-py30. Starter files (same tests, empty bodies) are in the
// downloads.
import type { PrepSection } from "../types";
import { L, S, pyTask } from "./sources";

const T = ["coding", "python"];
/** "Common errors" block shown after the solution: what you will see, what it means. */
const errs = (...lines: string[]) => [{ md: `**Common errors, and how to read them.**\n\n${lines.map((l) => `- ${l}`).join("\n")}` }];
const TB = "Read a traceback from the bottom up: the last line is the error type and message; the line above it is where it happened in your file.";

export const codingPython: PrepSection = {
  slug: "coding-python",
  title: "Python coding: tasks 1–15",
  intro: `The live-coding round is the one most experienced engineers fail, not because the tasks are hard but because they have not written code under a timer for years. These 30 tasks (15 here, 15 in ${L("coding-python-advanced", "the harder half")}) are the kind a platform interviewer asks: parse a log, call an API with retries, lint a manifest, summarise a Terraform plan. Work in order: easy ones first, the time budget is in each title. Use the hints one at a time, and only after 5 minutes stuck. Say your plan aloud before you type, as you would with an interviewer. Standard library only; every solution passes its tests. ${L("read-code", "Reading code")} and ${L("coding-bash", "Bash one-liners")} come next.`,
  items: [
    pyTask("py01", { level: "Basic", title: "Errors per service from a log file (10 min)", tags: [...T, "logs", "regex"],
      task: "A log file has lines like `2027-01-02T10:00:01Z ERROR [payments] timeout`. Return a dict of ERROR counts per service name. Skip lines that do not match, and do not crash on bytes that are not valid UTF-8.",
      hints: ["Read the file line by line; a regex with named groups pulls out the level and the service.", "`open(path, encoding=\"utf-8\", errors=\"replace\")` stops a bad byte crashing the loop.", "Use `collections.Counter` or `dict.get(k, 0) + 1`, and only count when the level is `ERROR`."],
      after: errs("`UnicodeDecodeError: 'utf-8' codec can't decode byte …`: the file has bad bytes; open it with `errors=\"replace\"`.", "`AttributeError: 'NoneType' object has no attribute 'group'`: `re.match` returned `None` for a line that did not match; check the match before using it.", TB) }),
    pyTask("py02", { level: "Basic", title: "Top client IPs, with stable ties (10 min)", tags: [...T, "sorting"],
      task: "Given access-log lines whose first field is the client IP, return the top `n` IPs as `(ip, count)` pairs. When two IPs have the same count, order them by IP so the result never depends on input order.",
      hints: ["Count with `Counter(line.split()[0] for line in lines if line.strip())`.", "`Counter.most_common` does not promise an order for ties.", "Sort with a key of `(-count, ip)`, then slice `[:n]`."],
      after: errs("`IndexError: list index out of range`: an empty line has no first field; skip blank lines.", "A test that passes alone but fails in CI is often a tie-order bug: always give ties an explicit order.", TB) }),
    pyTask("py03", { level: "Basic", title: "Parse a .env file (12 min)", tags: [...T, "parsing", "config"],
      task: "Parse `KEY=value` lines: skip blanks and `#` comments, strip matching single or double quotes, keep `=` inside values, let a later duplicate win, and raise `ValueError` naming the line number for a line with no `=`.",
      hints: ["`line.partition(\"=\")` splits on the first `=` only, so `a=b=c` keeps `b=c` as the value.", "Strip quotes only when the value starts and ends with the same quote character.", "Use `enumerate(text.splitlines(), start=1)` so the error can name the line."],
      after: errs("`ValueError: too many values to unpack`: `line.split(\"=\")` split on every `=`; use `partition` or `split(\"=\", 1)`.", "A test expecting `ValueError` fails with `DID NOT RAISE`: your code silently skipped the bad line instead of raising.", TB) }),
    pyTask("py04", { level: "Basic", title: "Find big files without following symlinks (12 min)", tags: [...T, "filesystem"],
      task: "Walk a folder and return `(relative_path, size)` for files at least `min_bytes` long, largest first, with `/` in paths on every OS. Do not follow symlinks, so a link loop cannot hang the walk.",
      hints: ["`os.walk(root)` does not follow directory symlinks by default.", "Skip a file when `os.path.islink(path)` is true; use `os.path.getsize` for the size.", "`os.path.relpath(path, root).replace(os.sep, \"/\")` gives the same result on Windows and Linux; sort by `(-size, path)`."],
      after: errs("`FileNotFoundError` in the middle of a walk: a file was deleted while you walked; on a real system catch `OSError` per file.", "Paths with `\\\\` on Windows break a test that expects `/`: normalise the separator.", TB) }),
    pyTask("py05", { level: "Basic", title: "Cloud cost by team from a CSV export (12 min)", tags: [...T, "csv", "finops"],
      task: "Given a CSV export with `team` and `cost` columns, return `(team, total)` pairs, highest total first, with totals as `Decimal`. A row with an empty team counts as `untagged`. Do not use float for money.",
      hints: ["`csv.DictReader(io.StringIO(text))` gives each row as a dict.", "`Decimal(row[\"cost\"])` keeps exact cents; `float` would give `0.30000000000000004`.", "`(row[\"team\"] or \"\").strip() or \"untagged\"` handles empty and missing teams."],
      after: errs("`decimal.InvalidOperation`: a cost cell is empty or has a currency symbol; clean the string first.", "`KeyError: 'team'`: the header has a different name or a byte-order mark; print `reader.fieldnames`.", TB) }),
    pyTask("py06", { level: "Basic", title: "Pods that are not Ready, from kubectl JSON (12 min)", tags: [...T, "kubernetes", "json"],
      task: "Given the JSON of `kubectl get pods -o json`, return `(namespace/name, phase, restarts)` for pods whose `Ready` condition is not `True`, most restarts first.",
      hints: ["Loop over `data[\"items\"]`; the conditions are in `status.conditions`, a list of `{type, status}`.", "A pod with no conditions yet is not Ready; use `.get(..., [])` at each level.", "Restarts are `sum(c.get(\"restartCount\", 0) for c in status.get(\"containerStatuses\", []))`."],
      after: errs("`KeyError: 'conditions'`: a Pending pod may have no conditions; use `.get`.", "`TypeError: string indices must be integers`: you looped over a dict's keys instead of its list of items.", TB) }),
    pyTask("py07", { level: "Basic", title: "Deployments short of replicas (12 min)", tags: [...T, "kubernetes", "json"],
      task: "From `kubectl get deploy -o json` data, list deployments whose available replicas are fewer than desired. A missing `spec.replicas` means 1; a deployment scaled to zero is not short.",
      hints: ["Desired is `spec.get(\"replicas\", 1)`; available is `status.get(\"availableReplicas\", 0)`.", "A missing field in `status` means zero available, not an error.", "Return `(namespace/name, available, desired)` tuples, sorted."],
      after: errs("`TypeError: '<' not supported between 'NoneType' and 'int'`: a field came back as `None`; default it to 0.", TB) }),
    pyTask("py08", { level: "Intermediate", title: "Unpinned images, including init containers (15 min)", tags: [...T, "images", "parsing"],
      task: "Split an image reference into repository, tag and digest (the repository keeps its registry, which may have a port, like `registry.example.com:5000/api:1.4.2`). Then list every image, including init containers, whose image has no tag, uses `:latest`, or (when asked) has no digest.",
      hints: ["Split off `@sha256:…` first; the digest, if any, is everything after `@`.", "The tag is after the last `:` only if that colon comes after the last `/`; otherwise it is a registry port.", "Loop over `spec.get(\"initContainers\", []) + spec.get(\"containers\", [])`."],
      after: errs("`ValueError: not enough values to unpack`: `ref.split(\":\")` breaks on a registry port; use `rsplit` after finding the last `/`.", "A test for `registry:5000/app` failing with tag `5000/app`: you treated the port colon as the tag separator.", TB) }),
    pyTask("py09", { level: "Intermediate", title: "Run a command safely with a timeout (15 min)", tags: [...T, "subprocess"],
      task: "Write `run(cmd, timeout)` that accepts only a list (raise `TypeError` for a string, so no shell is involved), returns `(code, stdout, stderr)`, returns 127 when the program does not exist and 124 when it times out.",
      hints: ["`subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)` with no `shell=True`.", "Catch `FileNotFoundError` for a missing program and `subprocess.TimeoutExpired` for the timeout.", "127 and 124 are the codes shells and the `timeout` command use; matching them makes logs familiar."],
      after: errs("`FileNotFoundError: [WinError 2]` or `[Errno 2] No such file or directory`: the program is not on PATH; that is the 127 case.", "`subprocess.TimeoutExpired`: raised, not returned; you must catch it.", TB),
      sources: [S.pySubprocess] }),
    pyTask("py10", { level: "Intermediate", title: "A small CLI with argparse and a prod guard (15 min)", tags: [...T, "cli", "argparse"],
      task: "Write `restart-app --env {dev,test,prod} [--dry-run] [--yes]`. Prod requires `--yes` (exit 3 with a message otherwise); bad arguments exit 2; `--dry-run` prints what it would do and changes nothing.",
      hints: ["`parser.add_argument(\"--env\", choices=[...], required=True)` makes argparse exit 2 on a bad value.", "Return an exit code from `main(argv, out)` instead of calling `sys.exit` deep inside, and write to `out`, so tests can check both.", "Check the prod guard before doing anything else."],
      after: errs("`SystemExit: 2` in a test: argparse exits on bad input; catch it with `pytest.raises(SystemExit)` and check `.code`.", "A test that passes locally but reads real arguments in CI: pass `argv` in, never read `sys.argv` inside the logic.", TB) }),
    pyTask("py11", { level: "Intermediate", title: "Call a JSON API with retries and backoff (18 min)", tags: [...T, "http", "retries"],
      task: "Write `get_json(url, opener, attempts, sleep)` that retries only on 429 and 5xx (and connection errors), waits `0.5 × 2^attempt` seconds between tries, never retries a 4xx like 404, and raises after the last attempt. The opener and sleep are injected, so tests need no network and no waiting.",
      hints: ["Keep a set `RETRYABLE = {429, 500, 502, 503, 504}`.", "Catch `urllib.error.HTTPError` to read `.code`; a 404 should raise straight away.", "Inject `sleep` and record the waits in the test instead of really sleeping."],
      after: errs("A test that takes many seconds: the real `time.sleep` was called; inject a fake.", "`urllib.error.URLError: <urlopen error …>`: a connection error, not an HTTP status; it has no `.code`.", TB) }),
    pyTask("py12", { level: "Intermediate", title: "Follow pagination and detect a loop (15 min)", tags: [...T, "http", "pagination"],
      task: "Given `fetch_page(token)` that returns `{\"items\": [...], \"next\": token or None}`, collect every item. Stop with an error if a token repeats (an API bug that would loop forever) or after `max_pages`.",
      hints: ["Loop while the next token is not `None`.", "Keep a `set` of tokens seen; a repeat means a loop.", "Count pages and raise `RuntimeError` with a clear message when over the limit."],
      after: errs("A test that never finishes: there is no loop guard; always cap pages when calling an API you do not control.", TB) }),
    pyTask("py13", { level: "Intermediate", title: "Log rotation: keep the newest N (15 min)", tags: [...T, "filesystem", "safety"],
      task: "Return the `.log` files that would be deleted to keep only the newest `keep` (by modification time). Dry run by default; with `dry_run=False` delete them. Never touch other files.",
      hints: ["Filter by suffix and `os.path.isfile` first.", "Sort newest first by `os.path.getmtime`; everything after the first `keep` goes.", "Default to dry run: a destructive script should do nothing unless asked."],
      after: errs("`PermissionError` on Windows: a file is open in another program; report it and carry on with the rest.", "A test failing on equal times: give ties a second sort key (the name).", TB) }),
    pyTask("py14", { level: "Intermediate", title: "Certificate expiry report (15 min)", tags: [...T, "tls", "datetime"],
      task: "Given `(host, notAfter)` pairs in the format `openssl x509 -enddate` prints (`Mar  1 12:00:00 2027 GMT`, note the two spaces), return `(host, days_left, status)` sorted by days left, with status `EXPIRED`, `WARN` (under `warn_days`) or `OK`. Use aware UTC datetimes.",
      hints: ["`\" \".join(s.split())` collapses the double space before parsing.", "Parse with `strptime(…, \"%b %d %H:%M:%S %Y %Z\")`, then `.replace(tzinfo=timezone.utc)`.", "`(end - now).days` gives whole days; negative means expired."],
      after: errs("`ValueError: time data 'Mar  1 …' does not match format`: the double space; normalise whitespace first.", "`TypeError: can't subtract offset-naive and offset-aware datetimes`: one side has no time zone; make both UTC.", TB) }),
    pyTask("py15", { level: "Intermediate", title: "Parse Prometheus metrics and sum by label (18 min)", tags: [...T, "prometheus", "parsing"],
      task: "Parse the Prometheus text format (skip `#` lines, allow an optional timestamp, handle escaped quotes in label values) and sum a metric by one label. Raise `ValueError` on a line that is not a sample.",
      hints: ["One regex for the sample line: name, optional `{labels}`, value, optional timestamp.", "A second regex finds `key=\"value\"` pairs, allowing `\\\\\"` inside the value.", "Sum with `out[key] = out.get(key, 0.0) + value`."],
      after: errs("`ValueError: could not convert string to float: '1735819200000'`: you took the timestamp as the value; the value is the first number after the labels.", "Labels split wrongly on a comma inside a quoted value: split with a regex, not `split(\",\")`.", TB) }),
  ],
};
