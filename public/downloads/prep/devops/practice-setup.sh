#!/usr/bin/env bash
# SynfraCore DevOps prep workbook: practice data.
# Creates ./devops-practice with small, fictional files. Nothing is
# installed, nothing outside that folder is touched, no network is used.
# Run:  bash practice-setup.sh && cd devops-practice
set -euo pipefail

mkdir -p devops-practice
cd devops-practice
mkdir -p logs config backups releases

# Web server log: client address, time, request, status, bytes, seconds.
# Addresses come from 192.0.2.0/24 and 198.51.100.0/24, reserved for examples.
cat > logs/access.log <<'LOG'
192.0.2.10 - - [20/Dec/2026:09:00:01 +0530] "GET / HTTP/1.1" 200 5120 0.041
192.0.2.10 - - [20/Dec/2026:09:00:04 +0530] "GET /claims HTTP/1.1" 200 8420 0.120
198.51.100.7 - - [20/Dec/2026:09:00:09 +0530] "POST /login HTTP/1.1" 401 310 0.055
198.51.100.7 - - [20/Dec/2026:09:00:11 +0530] "POST /login HTTP/1.1" 200 512 0.071
192.0.2.25 - - [20/Dec/2026:09:01:15 +0530] "GET /claims/42 HTTP/1.1" 404 180 0.018
192.0.2.10 - - [20/Dec/2026:09:02:30 +0530] "GET /report HTTP/1.1" 500 220 2.310
192.0.2.31 - - [20/Dec/2026:09:02:41 +0530] "GET /report HTTP/1.1" 500 220 2.205
192.0.2.10 - - [20/Dec/2026:09:03:02 +0530] "GET /report HTTP/1.1" 502 190 5.002
198.51.100.7 - - [20/Dec/2026:09:03:40 +0530] "GET /claims HTTP/1.1" 200 8420 0.133
192.0.2.31 - - [20/Dec/2026:09:04:12 +0530] "GET /health HTTP/1.1" 200 15 0.003
192.0.2.10 - - [20/Dec/2026:09:05:55 +0530] "GET /claims HTTP/1.1" 200 8420 0.118
192.0.2.25 - - [20/Dec/2026:09:06:20 +0530] "GET / HTTP/1.1" 200 5120 0.039
LOG

# Application log: time, level, service, message.
cat > logs/app.log <<'LOG'
2026-12-20T09:00:00 INFO  api      service started
2026-12-20T09:01:10 WARN  api      slow query 812 ms
2026-12-20T09:02:30 ERROR report   database connection timed out
2026-12-20T09:02:41 ERROR report   database connection timed out
2026-12-20T09:03:02 ERROR gateway  upstream report returned 502
2026-12-20T09:03:30 INFO  report   reconnected to database
2026-12-20T09:05:12 WARN  billing  retry 1 of 3
2026-12-20T09:05:20 ERROR billing  payment queue is full
2026-12-20T09:07:00 INFO  api      health check passed
LOG

# Servers: host,role,env,cpu,memory_gb
cat > inventory.csv <<'CSV'
host,role,env,cpu,memory_gb
web-01,web,prod,4,8
web-02,web,prod,4,8
db-01,database,prod,8,32
web-test-01,web,test,2,4
ci-01,build,shared,8,16
CSV

# A copy of the /etc/passwd format with fictional accounts.
cat > users.txt <<'TXT'
root:x:0:0:root:/root:/bin/bash
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
kiran:x:1001:1001:Kiran T.:/home/kiran:/bin/bash
asha:x:1002:1002:Asha M.:/home/asha:/bin/zsh
backup:x:34:34:backup:/var/backups:/usr/sbin/nologin
TXT

printf 'APP_PORT=8080\nAPP_ENV=prod\nDB_HOST=db-01\nDB_PASSWORD=\n' > config/app.env
printf 'server {\n  listen 8080;\n  server_name claims.example.com;\n  location / { proxy_pass http://127.0.0.1:3000; }\n}\n' > config/site.conf

# Five dated backups and one big old log, with fixed dates.
for d in 2026-12-14 2026-12-15 2026-12-16 2026-12-17 2026-12-18; do
  echo "backup of $d" > "backups/claims-$d.sql"
  touch -d "$d 02:00" "backups/claims-$d.sql"
done
head -c 20000 /dev/zero | tr '\0' 'x' > logs/debug.log
touch -d "2026-12-01 10:00" logs/debug.log
touch -d "2026-12-20 09:10" logs/access.log logs/app.log
echo "Ready: $(pwd | sed 's#.*/##') ($(find . -type f | wc -l | tr -d ' ') files)"
