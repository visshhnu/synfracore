// DevOps workbook: "Linux and networking tasks". Outputs come from the stored runs (sources.ts).
import type { PrepSection } from "../types";
import { S, buildTask, checked, onceTask, qa } from "./sources";

export const linuxTasks: PrepSection = {
  slug: "linux-tasks",
  title: "Linux and networking tasks",
  intro: `Fourteen tasks and six short questions: files and logs, processes, permissions, services, ports and DNS. Create the practice folder first with **practice-setup.sh** (download on the workbook home). Where a task says "as root", use \`sudo -i\` in your own VM or WSL. The same skills, step by step: [Linux labs](/academies/devops/linux/labs) and [networking labs](/academies/devops/networking/labs).`,
  countLabel: "14 tasks, 6 questions",
  items: [
    buildTask("l01", {
      level: "Basic",
      title: "Find the three largest files in a folder",
      tags: ["files","disk"],
      why: `"The disk is full" is one of the most common first questions. The interviewer wants to see you measure before you delete.`,
      mistake: ["Running `rm` on the first big log you see.", "Find out which process writes it and whether anybody still needs it. Rotate or archive it, then delete."],
      task: "A server is short of space. Inside `devops-practice`, list the three largest files, biggest first, with their size in bytes.",
      tryIn: "A terminal, inside the `devops-practice` folder.",
      code: `find . -type f -printf '%s %p\\n' | sort -rn | head -3`,
      after: [{ md: "On a real server, start wider: `df -h` shows which filesystem is full, then `du -xh --max-depth=1 /var | sort -h` shows which folder." }],
    }),
    buildTask("l02", {
      level: "Basic",
      title: "Find the errors in an application log",
      tags: ["grep","logs"],
      why: "Reading a log quickly is daily work. `-n` gives you a line to jump to; `-c` gives you a number to report.",
      mistake: ["Searching for `error` without thinking about case or context.", "Look at the log's real format first. Add `-i` for mixed case, and `-C 3` to see three lines around each match."],
      task: "From `logs/app.log`, show every ERROR line with its line number. Then print how many there are.",
      code: `grep -n ' ERROR ' logs/app.log
echo "errors: $(grep -c ' ERROR ' logs/app.log)"`,
    }),
    buildTask("l03", {
      level: "Basic",
      title: "Top client addresses in an access log",
      tags: ["awk","logs"],
      why: "Interviewers often set this one live. The shorter pipeline `cut -d' ' -f1 logs/access.log | sort | uniq -c | sort -rn` gives the same counts.",
      mistake: ["Forgetting the first `sort` before `uniq -c`.", "`uniq` only joins lines that sit next to each other, so sort first."],
      task: "Which addresses send the most requests? From `logs/access.log`, print the count and address, busiest first.",
      code: "awk '{ hits[$1]++ } END { for (ip in hits) print hits[ip], ip }' logs/access.log | sort -k1,1nr -k2,2",
    }),
    buildTask("l04", {
      level: "Intermediate",
      title: "What share of requests failed?",
      tags: ["awk","logs","errors"],
      why: `A percentage tells you how bad it is, and the path tells you where to look. "One quarter of requests fail, all on /report" is a real incident update.`,
      mistake: [`Counting 4xx and 5xx together as "errors".`, "4xx usually means the client sent something wrong; 5xx means our side failed. Report them separately."],
      task: "From `logs/access.log`, print the total number of requests, the number with a 5xx status, the percentage, and which paths failed.",
      code: `awk '
  { total++ }
  $9 >= 500 { failed++; paths[$7]++ }
  END {
    printf "requests: %d\\n5xx: %d (%.1f%%)\\n", total, failed, 100 * failed / total
    for (p in paths) printf "failing path: %s x%d\\n", p, paths[p]
  }' logs/access.log`,
    }),
    buildTask("l05", {
      level: "Intermediate",
      title: "Change a config value and prove what changed",
      tags: ["sed","config"],
      why: `A backup and a diff turn "I think I changed it" into proof. For Nginx, the next step is \`nginx -t\`, and only then a reload.`,
      mistake: ["Replacing `8080` everywhere in the file.", "Match the whole setting (`listen 8080;`) so a port inside another line is not changed by accident."],
      task: "Change the port from 8080 to 9090 in `config/site.conf`. Keep a backup and show the difference.",
      code: `cp config/site.conf config/site.conf.bak
sed -i 's/listen 8080;/listen 9090;/' config/site.conf
diff config/site.conf.bak config/site.conf || true`,
      after: [{ md: "`diff` ends with exit code 1 when the files differ. That is not a failure here, so `|| true` stops a strict script from ending." }],
    }),
    buildTask("l06", {
      level: "Basic",
      title: "Which accounts can log in?",
      tags: ["users","awk"],
      why: "The seven fields are name, password marker, user id, group id, comment, home and shell. Knowing them by heart helps with access reviews.",
      mistake: [`Saying "a nologin account cannot be used at all".`, "It cannot open a normal shell, but services still run as that user. `www-data` is an example."],
      task: "`users.txt` has the same format as `/etc/passwd`. Print the name, user id and shell of each account whose shell is not `nologin` or `false`.",
      code: "awk -F: '$7 !~ /(nologin|false)$/ { print $1, $3, $7 }' users.txt",
    }),
    buildTask("l07", {
      level: "Intermediate",
      title: "List backups older than a date",
      tags: ["find","backups"],
      why: "Print first, delete second. The interviewer is checking that you are careful with deletes.",
      mistake: ["Using `-mtime +7` without knowing what it counts.", `\`-mtime +7\` counts whole 24-hour periods, so it means "at least 8 days". Print the list and read it first.`],
      task: "List the backup files last changed before 17 December 2026, oldest first. Do not delete anything yet.",
      code: "find backups -name '*.sql' ! -newermt '2026-12-17 00:00' | sort",
      after: [{ md: "To remove them, run the same command again with `-delete` at the **end**. `find` works from left to right, so a `-delete` placed first would remove everything." }],
    }),
    buildTask("l08", {
      level: "Intermediate",
      title: "Separate normal output from errors",
      tags: ["redirection","exit codes"],
      why: "Cron jobs and pipelines depend on this. Stream 1 is normal output, stream 2 is errors, and exit code 0 means success.",
      mistake: ["Writing `2>&1 > all.txt` to capture both.", "The order matters. `> all.txt 2>&1` sends stream 1 to the file first, then points stream 2 at the same place."],
      task: "Run one `ls` on a file that exists and one that does not. Send normal output to `out.txt` and errors to `err.txt`, then print the exit code and the size of each file in lines.",
      code: `ls inventory.csv missing.csv > out.txt 2> err.txt
code=$?
[ "$code" -ne 0 ] && echo "ls failed (exit code is not 0)"
echo "out.txt: $(wc -l < out.txt | tr -d ' ') line, err.txt: $(wc -l < err.txt | tr -d ' ') line"
cat out.txt`,
    }),
    onceTask("l09", {
      level: "Intermediate",
      title: "Stop a process that will not stop",
      tags: ["processes","signals"],
      why: `The expected answer is "SIGTERM first, wait, then SIGKILL". Say why: SIGTERM lets the program finish its writes and close connections.`,
      mistake: ["Starting with `kill -9`.", "SIGKILL gives no time to clean up. Files can be half written and lock files left behind."],
      task: "Start a process that ignores the polite stop signal. Find it, ask it to stop, confirm that it is still running, then force it.",
      code: `bash -c 'trap "" TERM; while true; do sleep 1; done' &
pid=$!
sleep 1
ps -o pid,stat,args -p "$pid"
kill "$pid"          # SIGTERM, the polite signal
sleep 2
kill -0 "$pid" && echo "still running after SIGTERM"
kill -9 "$pid"       # SIGKILL cannot be ignored
wait "$pid" 2>/dev/null
echo "exit code: $?"`,
      after: [{ md: "Exit code 137 is 128 + 9, the number of SIGKILL. You will see 137 again with Docker and Kubernetes." }],
    }),
    onceTask("l10", {
      level: "Intermediate",
      title: "A shared folder for one team",
      tags: ["permissions","groups"],
      sources: [S.chmod],
      why: `Permission problems are common on build servers. A good answer names the owner, the group and the mode, not "chmod 777".`,
      mistake: [`Fixing "permission denied" with \`chmod -R 777\`.`, "That lets every account change the files. Find which user the process runs as, then give that user or group the access it needs."],
      task: "As root: create users `asha` and `kiran` in a group `release`. Make `/srv/release` a folder where both can write, new files belong to the group, and nobody else can read. Test it with three users.",
      code: `groupadd release
useradd -m -G release asha
useradd -m -G release kiran
useradd -m guest
mkdir /srv/release
chgrp release /srv/release
chmod 2770 /srv/release
su asha -c 'umask 027; echo "v1.4.0" > /srv/release/version.txt'
stat -c '%A %a %U %G %n' /srv/release /srv/release/version.txt
su kiran -c 'cat /srv/release/version.txt'
su guest -c 'cat /srv/release/version.txt' 2>&1 || true`,
      after: [{ md: "The `2` in `2770` is the **setgid** bit: files made inside take the folder's group. With `umask 027` a new file gets mode 640, so group members can read it but not change it. Use `umask 007` (mode 660) when they must edit each other's files." }],
    }),
    onceTask("l11", {
      level: "Advanced",
      title: "The file is deleted but the disk is still full",
      tags: ["disk","lsof"],
      sources: [S.unlink, S.lsof],
      why: "`df` says full, `du` finds nothing: this is the classic follow-up. Linux frees the space only when the last process closes the file.",
      mistake: ["Deleting a log that a running service is writing to.", "Empty it in place (`: > app.log`), or use logrotate, which tells the service to reopen its log."],
      task: "A process holds a deleted log file open. Find it, and free the space without restarting the process.",
      code: `python3 - <<'PY' &
import time
f = open("/tmp/big.log", "w")
f.write("x" * 50_000_000); f.flush()
time.sleep(60)
PY
sleep 2
rm /tmp/big.log
ls /tmp/big.log 2>&1 || true
lsof +L1 2>/dev/null | grep big.log
pid=$(lsof -t +L1 2>/dev/null | head -1)
fd=$(ls -l "/proc/$pid/fd" | awk '/big.log/ { print $9 }')
: > "/proc/$pid/fd/$fd"          # empty the file through the open handle
echo "size now: $(stat -Lc %s "/proc/$pid/fd/$fd") bytes"
kill "$pid"`,
    }),
    onceTask("l12", {
      level: "Basic",
      title: "Which process is using this port?",
      tags: ["ports","ss"],
      sources: [S.ss],
      why: `"Address already in use" and "connection refused" both start here. Look at the local address too: \`127.0.0.1:8080\` can only be reached from the same machine.`,
      mistake: [`Saying "the port is open" because the process is running.`, "Check three things: is it listening, on which address, and does the firewall allow it."],
      task: "Start a small web server on port 8080. Show which process listens there, check that it answers, then try a port where nothing listens.",
      code: `python3 -m http.server 8080 >/dev/null 2>&1 &
sleep 3
ss -ltnp 'sport = :8080'
curl -s -o /dev/null -w 'port 8080: HTTP %{http_code}\\n' http://127.0.0.1:8080/
curl -sS http://127.0.0.1:8081/ 2>&1 || true
kill %1`,
      after: [{ md: "The flags: `-l` listening, `-t` TCP, `-n` numbers instead of names, `-p` the process. You need root to see other users' processes." }],
    }),
    onceTask("l13", {
      level: "Intermediate",
      title: "Run a script as a service that restarts itself",
      tags: ["systemd","journalctl"],
      sources: [S.systemctl, S.sdService, S.journalctl],
      why: "Services are how most programs run on a server. `status`, then `journalctl -u`, is the pair of commands the interviewer is waiting for.",
      mistake: ["Editing a unit file and only restarting the service.", "Run `systemctl daemon-reload` first, so systemd reads the new file."],
      task: "As root on a machine with systemd: create a service for a script that crashes after a few seconds. Make it restart by itself, then read its log.",
      code: `cat > /usr/local/bin/claims-worker.sh <<'SH'
#!/usr/bin/env bash
echo "worker started"
sleep 3
echo "worker lost its database" >&2
exit 1
SH
chmod 755 /usr/local/bin/claims-worker.sh
cat > /etc/systemd/system/claims-worker.service <<'UNIT'
[Unit]
Description=Claims worker (practice)

[Service]
ExecStart=/usr/local/bin/claims-worker.sh
Restart=on-failure
RestartSec=2

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable --now claims-worker.service
sleep 9
systemctl show claims-worker -p ActiveState -p NRestarts
journalctl -u claims-worker --no-pager -o cat | head -8
systemctl disable --now claims-worker.service`,
    }),
    onceTask("l14", {
      level: "Intermediate",
      title: "Which address does this name give?",
      tags: ["dns","dig"],
      sources: [S.dig],
      why: `"It works on my machine" is often an old line in \`/etc/hosts\`. The number in the \`dig\` answer is the TTL: how many seconds the answer may be cached.`,
      mistake: [`Changing a DNS record and saying "it is broken" a minute later.`, "Old answers stay in caches until the TTL runs out. Lower the TTL before a planned move."],
      task: "As root, add a line to `/etc/hosts` for `claims.internal`. Compare what programs see with what the DNS server says, then look up a public name.",
      code: `echo "192.0.2.50 claims.internal" >> /etc/hosts
echo "programs see:  $(getent hosts claims.internal)"
echo "DNS says:      $(dig +short claims.internal | head -1)"
echo "DNS status:    $(dig claims.internal | grep -o 'status: [A-Z]*')"
dig +noall +answer example.com A | head -2`,
      after: [{ md: "`getent` follows the same order as normal programs (`/etc/hosts`, then DNS). `dig` asks the DNS server directly and skips `/etc/hosts`." }],
    }),
    qa("l15", {
      level: "Intermediate",
      title: "Load average is 8. Is the server overloaded?",
      tags: ["cpu","performance"],
      answer: `It depends on the number of CPUs, so check \`nproc\` first. Load average counts processes that are running, waiting for a CPU, or stuck waiting for disk. A load of 8 on 16 CPUs is fine; on 2 CPUs it is a queue.

Next, find the reason. In \`top\`, high \`us\` means programs are busy, and high \`wa\` means they wait for the disk. The three numbers cover 1, 5 and 15 minutes, so they also show whether it is getting worse.`,
    }),
    qa("l16", {
      level: "Intermediate",
      title: `"No space left on device", but df shows free space. Why?`,
      tags: ["disk","inodes"],
      answer: `Most likely the filesystem has no free **inodes**. Every file needs one, whatever its size. Check with \`df -i\`.

Millions of tiny files cause it: sessions, mail queues, cache folders. Find the folder with \`du --inodes -x / | sort -n | tail\`, clean it, and fix the job that creates the files. Other causes to mention: a user quota, or a different filesystem being full from the one you looked at.`,
    }),
    qa("l17", {
      level: "Basic",
      title: `"Connection refused" and "timed out": what is the difference?`,
      tags: ["networking","ports"],
      answer: `**Refused** means the machine answered, but nothing accepts connections on that port. Check the service and its port.

**Timed out** means no answer came back. Suspect a firewall or security group that drops packets, a wrong address, or a machine that is down. Saying this difference out loud often saves half an hour in an incident.`,
    }),
    qa("l18", {
      level: "Intermediate",
      title: "A script works by hand but fails in cron. What do you check?",
      tags: ["cron"],
      sources: [S.crontab],
      v: checked("Read against the crontab(5) manual page."),
      answer: `1. **PATH.** Cron gives a very short one. Use full paths, or set PATH at the top of the crontab.
2. **Folder.** Cron starts in the home folder, so relative paths break. Add a \`cd\`.
3. **Variables.** Your profile is not loaded.
4. **Output.** Send it to a file so you can see the error: \`>> /var/log/job.log 2>&1\`.
5. **The \`%\` sign.** In a crontab it means a new line unless you write \`\\%\`.

The five time fields are minute, hour, day of month, month and day of week. \`30 2 * * 1\` is 02:30 every Monday.`,
    }),
    qa("l19", {
      level: "Basic",
      title: "Hard link or symbolic link?",
      tags: ["files"],
      answer: `A **symbolic link** is a small file that holds a path. It can cross filesystems and point to a folder, and it breaks if the target is removed.

A **hard link** is a second name for the same file on the same filesystem. The data stays until the last name is deleted. Release folders usually use a symbolic link (\`current -> releases/42\`), because switching the link switches the version.`,
    }),
    qa("l20", {
      level: "Intermediate",
      title: "free shows almost no free memory. Is that a problem?",
      tags: ["memory"],
      answer: `Usually not. Linux uses spare memory to cache files and gives it back when programs ask. Read the **available** column, not **free**.

It is a problem when \`available\` is close to zero, when swap is constantly busy (\`vmstat 1\`, columns \`si\` and \`so\`), or when the kernel starts killing programs. Check that last one with \`journalctl -k | grep -i 'out of memory'\`.`,
    }),
  ],
};
