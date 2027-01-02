// Senior platform workbook: "read this code" rounds. 10 scripts with a bug or
// a risk. The two bash ones print the buggy and fixed behaviour side by side;
// the eight Python ones run the buggy version as a strict xfail (pytest shows
// XFAIL: the test fails, as it should) and the fixed version passing.
import type { PrepSection } from "../types";
import { DL, L, S, pyTask, shTask } from "./sources";

const T = ["read-code", "review"];
/** Each task links its own file in read-code/ (rc01-rc02 are bash, rc03-rc10 Python), plus the README listing all files. */
const TRY_RC = (file: string) => `Find the problem from the description first, then read the file: it holds the buggy version, the fix and the tests that show both. The same file is in the downloads: [${file}](${DL}/read-code/${file}) ([all files](${DL}/README.md)).`;
const say = (text: string) => [{ md: `**What to say in the interview.** ${text}` }];

export const readCode: PrepSection = {
  slug: "read-code",
  title: "Read this code: 10 bugs and risks",
  intro: `Some senior loops replace live coding with a review round: "here is a script from our repo, what would you change?". Read each task's description, find the problem before you open the solution, then say it the way you would in a code review: the risk, when it bites, and the smallest fix. In every solution the buggy version is run and shown failing (XFAIL in pytest, or the wrong output in bash), then the fix. If you can read code but freeze when writing it, start here, then move on to ${L("coding-python", "the Python tasks")}.`,
  items: [
    shTask("rc01", { tryIn: TRY_RC("rc01.sh"), level: "Intermediate", title: "An unquoted variable in a cleanup script", tags: [...T, "bash", "quoting"],
      task: "A cleanup script runs `rm -rf $dir/cache`. It worked for months; today `dir` is `build output`. What does `rm` receive, and what are the two fixes?",
      hints: ["Unquoted variables are split on spaces.", "Look at what `printf 'arg: [%s]\\n' $dir/cache` prints.", "Quote it, and refuse an empty value before deleting anything."],
      after: say("\"Unquoted, the path splits into `build` and `output/cache`, so `rm` gets two wrong targets. Quote every expansion, use `--` before paths, and guard with `${dir:?}` so an empty variable can never turn into `rm -rf /cache`.\""),
      sources: [S.bash] }),
    shTask("rc02", { tryIn: TRY_RC("rc02.sh"), level: "Intermediate", title: "A backup pipeline that always succeeds", tags: [...T, "bash", "pipefail"],
      task: "A backup step runs `dump | gzip > backup.gz` and uploads when the exit status is 0. The dump fails half-way. What status does the pipeline return, and what is the fix?",
      hints: ["A pipeline's status is the last command's status by default.", "gzip succeeded.", "`set -o pipefail` makes any failing stage fail the pipeline."],
      after: say("\"Without pipefail the status is gzip's, so a half dump is uploaded as a good backup. I'd set `-euo pipefail` at the top and check the status before uploading, and test a restore, not just the backup.\""),
      sources: [S.bash] }),
    pyTask("rc03", { tryIn: TRY_RC("rc03.py"), level: "Intermediate", title: "A health probe with no timeout", tags: [...T, "python", "timeouts"],
      task: "A probe opens a socket, sends `PING` and waits for a reply. A dependency starts accepting connections but never replies. What happens to the probe, and the caller?",
      hints: ["`socket.create_connection` with no timeout waits forever.", "So does `recv`.", "One `timeout=` covers connect and every read; the caller then gets `TimeoutError`."],
      after: say("\"No timeout means one stuck dependency hangs the probe and whatever waits on it: threads pile up. Every network call gets a timeout, shorter than the caller's own.\""),
      sources: [S.pySocket, S.pytestSkip] }),
    pyTask("rc04", { tryIn: TRY_RC("rc04.py"), level: "Intermediate", title: "A broad except that hides everything", tags: [...T, "python", "errors"],
      task: "`is_healthy` wraps its parse in `try: … except: return False`. An upstream proxy returns an HTML error page. What does the caller see, and what else does the bare `except` catch?",
      hints: ["Garbage and a real \"degraded\" answer both become `False`.", "A bare `except` also catches `KeyboardInterrupt` and bugs like a typo.", "Catch only the parse error, and raise a clear error of your own."],
      after: say("\"The bare except turns a broken response, a real outage and a typo into the same quiet False, so the alert says 'unhealthy' when the probe is broken. Catch `JSONDecodeError` only, and make 'I could not tell' different from 'unhealthy'.\""),
      sources: [S.pytestSkip] }),
    pyTask("rc05", { tryIn: TRY_RC("rc05.py"), level: "Intermediate", title: "A secret in a log line", tags: [...T, "python", "secrets", "logging"],
      task: "A deploy script logs `retry N for <url> headers=<headers>` on each retry. The URL carries a token in its query string and the headers carry a bearer token. What is the risk, and how do you keep the log useful?",
      hints: ["Logs are copied to many places and kept for a long time.", "Redact known sensitive header names and query keys.", "Keep the facts that help debugging: the attempt, the host, the non-secret parameters."],
      after: say("\"The token is now in every log store and backup, readable by anyone with log access. Redact before logging, rotate the token that leaked, and add a test that fails if a fake token appears in a log line.\""),
      sources: [S.pytestSkip] }),
    pyTask("rc06", { tryIn: TRY_RC("rc06.py"), level: "Basic", title: "A mutable default argument", tags: [...T, "python"],
      task: "`build_labels(app, extra={})` adds `app` to `extra` and returns it. The second call returns a label from the first. Why?",
      hints: ["The default `{}` is created once, when the function is defined.", "Every call without `extra` shares it.", "Default to `None` and make a new dict inside."],
      after: say("\"The default dict is shared across calls, so state leaks between unrelated deployments. Use `None` as the default and copy, so neither the default nor the caller's dict is changed.\""),
      sources: [S.pytestSkip] }),
    pyTask("rc07", { tryIn: TRY_RC("rc07.py"), level: "Advanced", title: "A shell string built from input", tags: [...T, "python", "subprocess", "security"],
      task: "A wrapper runs `subprocess.run(f'… {name}', shell=True)`. Someone passes a value containing `&&` and a second command (here, a harmless marker). What runs, and what is the fix?",
      hints: ["With `shell=True` the string is parsed by a shell.", "`&&` starts a second command.", "Pass a list of arguments and no shell: the input is one argument, never syntax."],
      after: say("\"Any input that reaches a shell string can add its own commands. Use a list of arguments with no shell; if a shell is truly needed, quote with `shlex.quote`, and still treat it as a smell.\""),
      sources: [S.pySubprocess, S.pytestSkip] }),
    pyTask("rc08", { tryIn: TRY_RC("rc08.py"), level: "Intermediate", title: "Retry 3 times, which tries twice", tags: [...T, "python", "retries"],
      task: "`with_retries(fn, retries=3)` loops `for attempt in range(1, retries)`. How many times does it call `fn`, and what does it return when every try fails?",
      hints: ["`range(1, 3)` has two values.", "The `if attempt == retries: raise` line can never be true.", "After the loop it returns `None`: failure looks like success."],
      after: say("\"It calls twice, and on total failure returns None, so the caller thinks it worked. Decide what 'retries' means (extra tries after the first), loop that many plus one, and raise the last error.\""),
      sources: [S.pytestSkip] }),
    pyTask("rc09", { tryIn: TRY_RC("rc09.py"), level: "Advanced", title: "A path join that escapes its folder", tags: [...T, "python", "security", "paths"],
      task: "A \"download build artifact\" helper does `open(os.path.join(base, rel))`, where `rel` comes from a request. What happens with a parent-folder path or an absolute path?",
      hints: ["`..` walks out of the folder.", "`os.path.join` discards `base` when `rel` is absolute.", "Resolve the final path and check it is still inside `base`."],
      after: say("\"Both forms read files outside the artifact folder. Resolve the real path (following `..` and links) and refuse anything not under the base; better still, look artifacts up by ID, not by path.\""),
      sources: [S.pytestSkip] }),
    pyTask("rc10", { tryIn: TRY_RC("rc10.py"), level: "Intermediate", title: "A naive time in a maintenance-window check", tags: [...T, "python", "datetime"],
      task: "The maintenance window is 01:00–03:00 UTC. The check compares `now.time()` with those times. It is called with a time in India Standard Time. What goes wrong?",
      hints: ["`now.time()` drops the time zone.", "07:00 IST is 01:30 UTC.", "Refuse naive datetimes, convert to UTC, then compare; handle windows that cross midnight."],
      after: say("\"Comparing wall-clock times from different zones opens the window at the wrong hour, so a change can run in business hours. Use aware datetimes everywhere and convert to UTC before comparing.\""),
      sources: [S.pytestSkip] }),
  ],
};
