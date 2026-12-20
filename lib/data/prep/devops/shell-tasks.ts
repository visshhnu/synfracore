// DevOps workbook: "Shell scripting tasks". Outputs come from the stored runs (sources.ts).
import type { PrepSection } from "../types";
import { buildTask } from "./sources";

export const shellTasks: PrepSection = {
  slug: "shell-tasks",
  title: "Shell scripting tasks",
  intro: "Ten scripts that interviewers really ask for: log reports, retries, backup rotation and safe deletes. Run them inside the `devops-practice` folder. Every script here is run again on each build of this site, and its output must match. Step-by-step practice: [shell scripting labs](/academies/devops/shell-scripting/labs).",
  items: [
    buildTask("b01", {
      level: "Basic",
      title: "What does strict mode change?",
      tags: ["bash","errors"],
      why: "Without it, a script can fail in the middle and still report success. That is how broken backups go unnoticed.",
      mistake: ["Believing `set -e` catches everything.", "It is ignored inside an `if` test, and on the left of `&&` or `||`. Check important steps yourself."],
      task: "Show the same two commands with and without `set -euo pipefail`. What happens after a failure?",
      code: `bash -c 'false | cat; echo "normal: carried on, exit code $?"'
bash -c 'set -euo pipefail; false | cat; echo "strict: never printed"' || echo "strict: stopped, exit code $?"
bash -c 'set -u; echo "$NOT_SET"' 2>/dev/null || echo "strict: an unset variable is an error"`,
      after: [{ md: "`-e` stops on a failed command, `-u` stops on an unset variable, and `pipefail` makes a pipe fail if any part of it fails." }],
    }),
    buildTask("b02", {
      level: "Intermediate",
      title: "Count errors per service",
      tags: ["awk","report"],
      why: "A small table by service tells the team who should look first.",
      mistake: ["Reading a file with `for line in $(cat file)`.", "That splits on every space. Use `while read -r line; do ... done < file`."],
      task: "From `logs/app.log`, print the number of ERROR lines for each service, highest first.",
      code: `awk '$2 == "ERROR" { n[$3]++ } END { for (s in n) print n[s], s }' logs/app.log |
  sort -k1,1nr -k2,2 |
  while read -r count service; do
    printf '%-10s %s\\n' "$service" "$count"
  done`,
    }),
    buildTask("b03", {
      level: "Intermediate",
      title: "Retry with a growing wait",
      tags: ["retry","functions"],
      why: "Networks fail for a second and recover. The growing wait stops many clients from hitting a weak service all at once.",
      mistake: ["Retrying every failure forever.", "Set a limit, and retry only what is safe to repeat. Sending a payment twice is not."],
      task: "Write a `retry` function: try a command up to N times and double the wait each time. Test it with a command that works on the third try.",
      code: `#!/usr/bin/env bash
set -euo pipefail

retry() {
  local max=$1 wait=1 try=1
  shift
  until "$@"; do
    if [ "$try" -ge "$max" ]; then
      echo "gave up after $try tries"
      return 1
    fi
    echo "try $try failed, waiting \${wait}s"
    sleep "$wait"
    try=$((try + 1))
    wait=$((wait * 2))
  done
  echo "worked on try $try"
}

tries=0
flaky() { tries=$((tries + 1)); [ "$tries" -ge 3 ]; }

retry 5 flaky`,
    }),
    buildTask("b04", {
      level: "Intermediate",
      title: "Keep the newest three backups",
      tags: ["backups","rotation"],
      why: "Sorting by a YYYY-MM-DD date in the name is safer than sorting by file time, because copying a file can change its time.",
      mistake: ["Deleting old backups before checking that the new one is good.", "Check the new backup first (its size, or better, a test restore). Rotate only after that."],
      task: "In `backups`, keep the three newest files and delete the rest. The date is in the file name.",
      code: `#!/usr/bin/env bash
set -euo pipefail
keep=3

ls backups/claims-*.sql | sort -r | tail -n +$((keep + 1)) | while read -r old; do
  echo "deleting $old"
  rm -- "$old"
done
echo "kept:"
ls backups`,
      after: [{ md: "These names contain no spaces or new lines, so `ls` in a pipe is safe here. For unknown names, use `find ... -print0` with `xargs -0`." }],
    }),
    buildTask("b05", {
      level: "Intermediate",
      title: "A script with options",
      tags: ["getopts","usage"],
      why: "Clear options and a usage line let other people run your script safely at 2 a.m.",
      mistake: ["Accepting any text as the environment name.", "Check it against a fixed list, as here. A typing mistake must never reach production."],
      task: "Write a script that takes `-e <environment>` and an optional `-n` for a dry run. Show a usage message for wrong input.",
      code: `cat > deploy.sh <<'SH'
#!/usr/bin/env bash
set -euo pipefail
usage() { echo "Usage: deploy.sh -e <test|prod> [-n]"; exit 2; }

env="" dry=no
while getopts ":e:n" opt; do
  case "$opt" in
    e) env=$OPTARG ;;
    n) dry=yes ;;
    *) usage ;;
  esac
done

case "$env" in
  test|prod) ;;
  *) usage ;;
esac
echo "environment=$env dry_run=$dry"
SH
bash deploy.sh -e test -n
bash deploy.sh -e prod
bash deploy.sh -e mars || echo "exit code $?"`,
    }),
    buildTask("b06", {
      level: "Basic",
      title: "Build a CSV report from a server list",
      tags: ["csv","awk"],
      why: "Small reports like this are asked for every week. `NR > 1` skips the header row.",
      mistake: ["Using `awk -F,` on a CSV that has commas inside quotes.", "Simple splitting breaks there. Use a real CSV tool or Python's `csv` module."],
      task: "From `inventory.csv`, print a CSV with the number of servers, total CPU and total memory for each environment, plus a total row.",
      code: `echo "env,servers,cpu,memory_gb"
awk -F, '
  NR > 1 { n[$3]++; cpu[$3] += $4; mem[$3] += $5 }
  END { for (e in n) printf "%s,%d,%d,%d\\n", e, n[e], cpu[e], mem[e] }' inventory.csv | sort
awk -F, 'NR > 1 { n++; c += $4; m += $5 } END { printf "total,%d,%d,%d\\n", n, c, m }' inventory.csv`,
      after: [{ md: "`awk` prints array keys in no fixed order, so always add a `sort`." }],
    }),
    buildTask("b07", {
      level: "Intermediate",
      title: "Always clean up, even after a failure",
      tags: ["trap","temporary files"],
      why: "Build servers run the same job hundreds of times. Without cleanup, they fill the disk.",
      mistake: [`Putting \`rm -rf "$work"\` only on the last line.`, "The script may never reach it. `trap ... EXIT` runs on success, on failure and on most stops (not on SIGKILL)."],
      task: "Write a script that makes a temporary folder and always removes it, also when a step fails in the middle.",
      code: `cat > job.sh <<'SH'
#!/usr/bin/env bash
set -euo pipefail
work=$(mktemp -d)
echo "$work" > last-work-folder.txt
trap 'rm -rf -- "$work"; echo "cleaned up"' EXIT

echo "step 1 ok"
cp missing-file "$work/" 2>/dev/null
echo "never reached"
SH
bash job.sh || echo "job failed with exit code $?"
[ -d "$(cat last-work-folder.txt)" ] && echo "folder is still there" || echo "folder is gone"`,
    }),
    buildTask("b08", {
      level: "Intermediate",
      title: "Group status codes with an associative array",
      tags: ["arrays","bash"],
      why: "It shows that you know arrays, default values (`:-0`) and reading fields. In daily work, `awk` is shorter and much faster on big files.",
      mistake: ["Using `declare -A` in a script that starts with `#!/bin/sh`.", "Associative arrays are a Bash feature (version 4 or newer), so ask for `bash` in the first line."],
      task: "Using only Bash for the counting (no awk), count the status codes in `logs/access.log` by group: 2xx, 4xx, 5xx.",
      code: `#!/usr/bin/env bash
set -euo pipefail
declare -A count

while read -r _ _ _ _ _ _ _ _ status _; do
  key="\${status:0:1}xx"
  count[$key]=$(( \${count[$key]:-0} + 1 ))
done < logs/access.log

for key in $(printf '%s\\n' "\${!count[@]}" | sort); do
  echo "$key \${count[$key]}"
done`,
    }),
    buildTask("b09", {
      level: "Intermediate",
      title: "Check a .env file before a deploy",
      tags: ["validation","config"],
      why: "It is cheaper to fail before the deploy than after. Listing every problem at once saves several slow rounds.",
      mistake: ["Printing the values to help debugging.", "That puts passwords in the build log. Print the key name only, as this script does."],
      task: "Check `config/app.env`: every required key must exist and have a value, and `APP_PORT` must be a number. List **all** problems, then fail.",
      code: `#!/usr/bin/env bash
set -uo pipefail
file=config/app.env
problems=0

value() { grep -E "^$1=" "$file" | tail -1 | cut -d= -f2-; }

for key in APP_PORT APP_ENV DB_HOST DB_PASSWORD API_URL; do
  if ! grep -qE "^$key=" "$file"; then
    echo "missing: $key"; problems=$((problems + 1))
  elif [ -z "$(value "$key")" ]; then
    echo "empty:   $key"; problems=$((problems + 1))
  fi
done
[[ "$(value APP_PORT)" =~ ^[0-9]+$ ]] || { echo "not a number: APP_PORT"; problems=$((problems + 1)); }

echo "problems: $problems"
[ "$problems" -eq 0 ] || echo "deploy stopped"`,
      after: [{ md: "In a real pipeline, replace the last `echo` with `exit 1`." }],
    }),
    buildTask("b10", {
      level: "Advanced",
      title: "A delete script that is hard to misuse",
      tags: ["safety","dry run"],
      why: `With an empty variable, \`rm -rf "$dir"/*\` means "delete everything from the top of the disk". Interviewers like to hear that you plan for this.`,
      mistake: ["Testing a delete script on a real server.", "Test it in a practice folder, print first, and make deleting the choice that needs an extra word."],
      task: "Write a cleanup script that deletes `.log` files above a size limit. It must only show the list by default, need `--yes` to delete, and refuse an empty or dangerous path.",
      code: `cat > clean-logs.sh <<'SH'
#!/usr/bin/env bash
set -euo pipefail
dir=\${1:-}
confirm=\${2:-}

case "$dir" in
  ""|/|/etc*|/usr*|/home) echo "refused: '$dir'"; exit 2 ;;
esac
[ -d "$dir" ] || { echo "no such folder: $dir"; exit 2; }

find "$dir" -type f -name '*.log' -size +10k | sort | while read -r f; do
  if [ "$confirm" = "--yes" ]; then
    rm -- "$f"; echo "deleted $f"
  else
    echo "would delete $f"
  fi
done
SH
bash clean-logs.sh "" || echo "exit code $?"
bash clean-logs.sh logs
bash clean-logs.sh logs --yes
ls logs`,
    }),
  ],
};
