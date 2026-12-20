// DevOps workbook: "Docker". Outputs come from the stored runs (sources.ts).
import type { PrepSection } from "../types";
import { S, checked, onceTask, qa } from "./sources";

export const dockerTasks: PrepSection = {
  slug: "docker",
  title: "Docker",
  intro: "Eleven tasks and four questions: images, layers, networks, volumes and a container that keeps crashing. You need Docker Engine or Docker Desktop. Each script creates its own files, so run it in an empty folder. Every output comes from one real run, named under each task. Step by step: [Docker labs](/academies/devops/docker/labs).",
  countLabel: "11 tasks, 4 questions",
  items: [
    onceTask("d01", {
      level: "Basic",
      title: "Build an image and run it",
      tags: ["dockerfile","build"],
      sources: [S.dockerfile],
      why: "An image is the packed app; a container is one running copy of it. The output also shows a fact that interviewers ask about: without a `USER` line, the process runs as root.",
      mistake: ["Building with the tag `latest` only.", "Tag with a version or commit id, so you always know what is running."],
      task: "Build an image with one script and one label. Run it, and read the label back.",
      code: `cat > hello.sh <<'SH'
#!/bin/sh
echo "Hello from a container, running as $(id -un)"
SH
cat > Dockerfile <<'DF'
FROM alpine:3.22
LABEL org.opencontainers.image.version="1.0.0"
COPY --chmod=755 hello.sh /usr/local/bin/hello.sh
CMD ["hello.sh"]
DF
docker build -q -t pw-hello:1.0.0 . > /dev/null
docker run --rm pw-hello:1.0.0
docker image inspect pw-hello:1.0.0 --format '{{index .Config.Labels "org.opencontainers.image.version"}}'
docker rmi pw-hello:1.0.0 > /dev/null`,
    }),
    onceTask("d02", {
      level: "Intermediate",
      title: "Order the Dockerfile so builds stay fast",
      tags: ["layers","cache"],
      sources: [S.dockerfile],
      why: `"Why is our build slow?" is a favourite question. The order of two lines is often the whole answer.`,
      mistake: ["Copying the whole project first.", "Copy the dependency files first (`package*.json`, `requirements.txt`, `pom.xml`), install, then copy the code."],
      task: `Build the same app twice with a small code change in between. Compare two orders: "copy everything, then install" and "copy the dependency list, install, then copy the code".`,
      code: `echo "requests" > deps.txt; echo "v1" > app.txt
cat > slow.Dockerfile <<'DF'
FROM alpine:3.22
COPY . /app
RUN echo "installing $(cat /app/deps.txt)" && sleep 3
DF
cat > fast.Dockerfile <<'DF'
FROM alpine:3.22
COPY deps.txt /app/deps.txt
RUN echo "installing $(cat /app/deps.txt)" && sleep 3
COPY . /app
DF
for f in slow fast; do docker build -q -f $f.Dockerfile -t pw-$f . > /dev/null; done
echo "v2" > app.txt                     # only the code changes
for f in slow fast; do
  n=$(docker build --progress=plain -f $f.Dockerfile -t pw-$f . 2>&1 | grep -c 'CACHED')
  echo "$f: $n steps came from the cache"
done
docker rmi pw-slow pw-fast > /dev/null`,
      after: [{ md: "When one step changes, every step after it runs again. `sleep 3` stands for a real install, which can take minutes." }],
    }),
    onceTask("d03", {
      level: "Intermediate",
      title: "Make the image smaller with two stages",
      tags: ["multi-stage"],
      sources: [S.dockerMulti],
      why: "A smaller image downloads faster and has fewer packages to patch. Say both reasons.",
      mistake: ["Using `scratch` for everything.", "It has no shell, no certificates and no time-zone data. Many teams choose a slim or distroless image instead."],
      task: "Compile a small C program. Compare the image that holds the compiler with a two-stage image that holds only the program.",
      code: `cat > main.c <<'C'
#include <stdio.h>
int main(void) { puts("claims service ready"); return 0; }
C
cat > Dockerfile <<'DF'
FROM alpine:3.22 AS build
RUN apk add --no-cache gcc musl-dev
COPY main.c .
RUN gcc -static -o /server main.c

FROM scratch
COPY --from=build /server /server
CMD ["/server"]
DF
docker build -q --target build -t pw-big . > /dev/null
docker build -q -t pw-small . > /dev/null
docker run --rm pw-small
for i in pw-big pw-small; do
  size=$(docker image inspect $i --format '{{.Size}}')
  echo "$i: $((size / 1024)) KB"
done
docker rmi pw-big pw-small > /dev/null`,
      after: [{ md: "The sizes depend on the Docker version and image store, so yours will differ. The gap will not." }],
    }),
    onceTask("d04", {
      level: "Basic",
      title: "Keep files out of the build",
      tags: ["dockerignore","secrets"],
      sources: [S.dockerfile],
      why: "`COPY . .` copies secrets too, and everybody who can pull the image can read them. The file also makes the build context smaller.",
      mistake: ["Deleting the secret in a later `RUN rm .env`.", "The earlier layer still holds it. Keep it out of the build, and change any key that was already shipped."],
      task: "A folder holds code, a `.env` file and a `.git` folder. Show what reaches the image without a `.dockerignore`, and with one.",
      code: `mkdir -p .git; echo "objects" > .git/data; echo "API_KEY=practice-only" > .env; echo "code" > app.js
printf 'FROM alpine:3.22\\nCOPY . /app\\nCMD ["ls", "-A", "/app"]\\n' > Dockerfile
docker build -q -t pw-ctx . > /dev/null
echo "without:"; docker run --rm pw-ctx
printf '.git\\n.env\\nnode_modules\\nDockerfile\\n.dockerignore\\n' > .dockerignore
docker build -q -t pw-ctx . > /dev/null
echo "with:"; docker run --rm pw-ctx
docker rmi pw-ctx > /dev/null`,
    }),
    onceTask("d05", {
      level: "Intermediate",
      title: "CMD and ENTRYPOINT together",
      tags: ["entrypoint","cmd"],
      sources: [S.dockerfile],
      why: "`ENTRYPOINT` is what runs; `CMD` gives default arguments that `docker run` can replace. Kubernetes uses the same idea with `command` and `args`.",
      mistake: ["Writing `CMD node server.js` without brackets.", `That form starts a shell first, and the shell may not pass on the stop signal. Use the JSON form: \`CMD ["node", "server.js"]\`.`],
      task: "Build an image where the program is fixed but its default option can be changed on the command line. Show three ways to run it.",
      code: `cat > Dockerfile <<'DF'
FROM alpine:3.22
ENTRYPOINT ["echo", "backup"]
CMD ["--mode=daily"]
DF
docker build -q -t pw-entry . > /dev/null
docker run --rm pw-entry
docker run --rm pw-entry --mode=weekly
docker run --rm --entrypoint date pw-entry -d @0 -u +%Y
docker rmi pw-entry > /dev/null`,
    }),
    onceTask("d06", {
      level: "Intermediate",
      title: "Volume or container storage?",
      tags: ["volumes","data"],
      sources: [S.dockerVolumes],
      why: `Databases in containers lose everything without a volume. The follow-up question is always "and how do you back it up?"`,
      mistake: [`Running \`docker compose down -v\` to "restart cleanly".`, "`-v` also deletes the volumes, so the data is gone. Leave it out unless you mean it."],
      task: "Write one file inside a container and one in a named volume. Remove the container and see which file is still there.",
      code: `docker volume create pw-data > /dev/null
docker run --name pw-c1 -v pw-data:/data alpine:3.22 sh -c 'echo kept > /data/a.txt; echo lost > /tmp/b.txt'
docker rm pw-c1 > /dev/null
docker run --rm -v pw-data:/data alpine:3.22 sh -c 'echo "volume:    $(cat /data/a.txt)"; echo "container: $(cat /tmp/b.txt 2>&1)"'
docker volume rm pw-data > /dev/null`,
      after: [{ md: `Docker manages a **volume**. A **bind mount** (\`-v "$PWD":/app\`) is a folder of your own machine, which is handy while you write code.` }],
    }),
    onceTask("d07", {
      level: "Intermediate",
      title: "Two containers that cannot find each other",
      tags: ["networks","dns"],
      sources: [S.dockerBridge],
      why: "Names work only on a network that you create. Compose creates one for you, which is why service names work there.",
      mistake: ["Using `localhost` in one container to reach another.", "Inside a container, `localhost` is that container. Use the other container's name and its **internal** port."],
      task: "Start a web container on the default network and call it by name. Then repeat it on a network that you created.",
      code: `docker run -d --rm --name pw-web nginx:1.29-alpine > /dev/null
echo "default network:"
docker run --rm busybox:1.37 wget -qO- -T 3 http://pw-web 2>&1 | head -1
docker network create pw-net > /dev/null
docker network connect pw-net pw-web
echo "own network:"
docker run --rm --network pw-net busybox:1.37 wget -qO- -T 3 http://pw-web | grep -o '<title>.*</title>'
docker stop pw-web > /dev/null; docker network rm pw-net > /dev/null`,
    }),
    onceTask("d08", {
      level: "Intermediate",
      title: "The container starts and stops again. Why?",
      tags: ["debugging","logs","exit code"],
      why: "Use the same order every time: status, exit code, logs, then settings. It shows a method instead of guessing.",
      mistake: [`Adding a restart policy to "fix" a crash.`, "The container then crashes again and again. Read the log first."],
      task: "Start a container that crashes because a setting is missing. Find the reason with the status, the exit code and the log, then fix it.",
      code: `cat > Dockerfile <<'DF'
FROM alpine:3.22
CMD ["sh", "-c", ": \\"\${DB_HOST:?is not set}\\"; echo connected to $DB_HOST"]
DF
docker build -q -t pw-crash . > /dev/null
docker run -d --name pw-app pw-crash > /dev/null; sleep 2
docker ps -a --filter name=pw-app --format '{{.Names}}: {{.Status}}' | sed 's/) .*/)/'
docker inspect pw-app --format 'exit={{.State.ExitCode}} oom={{.State.OOMKilled}}'
docker logs pw-app 2>&1
docker rm pw-app > /dev/null
echo "--- fixed:"
docker run --rm -e DB_HOST=db-01 pw-crash
docker rmi pw-crash > /dev/null`,
      after: [{ md: "Nothing in the log? Open a shell in the same image: `docker run --rm -it --entrypoint sh <image>`." }],
    }),
    onceTask("d09", {
      level: "Advanced",
      title: "Out of memory: prove it",
      tags: ["memory","oom","exit code"],
      sources: [S.dockerRun],
      why: "Exit code 137 alone does not prove a memory problem: any SIGKILL gives 137. `OOMKilled=true` is the proof.",
      mistake: ["Raising the limit straight away.", "First look at the memory over time. A slow, steady climb is a leak, and a bigger limit only delays the crash."],
      task: "Give a container 32 MB of memory and let it use more. Show how Docker reports it.",
      code: `docker run --name pw-oom --memory 32m --memory-swap 32m alpine:3.22 \\
  sh -c 'tail /dev/zero' > /dev/null 2>&1
docker inspect pw-oom --format 'exit={{.State.ExitCode}} oom={{.State.OOMKilled}}'
docker rm pw-oom > /dev/null
docker run --rm alpine:3.22 sh -c 'exit 3' ; echo "an app error gives its own code: $?"`,
    }),
    onceTask("d10", {
      level: "Intermediate",
      title: "A health check and a user that is not root",
      tags: ["healthcheck","security"],
      sources: [S.dockerfile],
      why: `"Running" only means that the process exists. "Healthy" means that it answers.`,
      mistake: ["Putting `USER` before the steps that install packages.", "Installing needs root. Install first, then switch the user."],
      task: "Run a tiny web server as a normal user, with a health check. Show the health state at the start and after a few seconds, and the user.",
      code: `cat > Dockerfile <<'DF'
FROM python:3.13-alpine
RUN adduser -D -u 10001 app
USER app
WORKDIR /home/app
HEALTHCHECK --interval=2s --timeout=2s --retries=2 CMD wget -qO- http://127.0.0.1:8000/ > /dev/null || exit 1
CMD ["python", "-m", "http.server", "8000"]
DF
docker build -q -t pw-health . > /dev/null
docker run -d --rm --name pw-h pw-health > /dev/null
echo "at start: $(docker inspect pw-h --format '{{.State.Health.Status}}')"
sleep 6
echo "later:    $(docker inspect pw-h --format '{{.State.Health.Status}}')"
docker exec pw-h id -un
docker stop -t 1 pw-h > /dev/null; docker rmi pw-health > /dev/null`,
      after: [{ md: "In Kubernetes you write probes in the pod instead. You will practise them in the next section." }],
    }),
    onceTask("d11", {
      level: "Intermediate",
      title: "Start an app and its cache with Compose",
      tags: ["compose"],
      sources: [S.dockerDepends, S.dockerCompose],
      volatile: true,
      why: "`depends_on` alone waits only for the container to **start**. With `service_healthy` it waits until the service works.",
      mistake: ["Writing `sleep 10` in the start script.", "On a slow day, 10 seconds is too short. Use a health check and a condition."],
      task: "Describe two services in one file: Redis, and a job that waits until Redis is healthy, then writes and reads a value.",
      code: `cat > compose.yaml <<'YAML'
services:
  cache:
    image: redis:8-alpine
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 2s
      retries: 10
  job:
    image: redis:8-alpine
    depends_on:
      cache:
        condition: service_healthy
    command: sh -c "redis-cli -h cache set claim:42 approved && redis-cli -h cache get claim:42"
YAML
docker compose -p pwdemo up -d --wait cache 2> /dev/null
docker compose -p pwdemo run --rm job < /dev/null 2> /dev/null
docker compose -p pwdemo down 2> /dev/null`,
      after: [{ md: "New files need no `version:` line at the top. The current Compose specification calls it obsolete and prints a warning." }],
    }),
    qa("d12", {
      level: "Basic",
      title: "What is the difference between a container and a virtual machine?",
      tags: ["fundamentals"],
      answer: `A **virtual machine** has its own operating system and kernel on virtual hardware. A **container** is a normal process that shares the host's kernel, with its own view of files, network and processes.

So containers start in about a second and use less memory, while a virtual machine gives stronger separation. In practice you use both: containers running on virtual machines.`,
    }),
    qa("d13", {
      level: "Intermediate",
      title: "How do you pass a secret to docker build?",
      tags: ["secrets","build"],
      sources: [S.dockerSecrets],
      volatile: true,
      v: checked("Read against Docker's build secrets page."),
      answer: `Mount it only for the step that needs it:

\`RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci\`

and build with \`docker build --secret id=npmrc,src=$HOME/.npmrc .\`

The secret is not stored in a layer. \`ARG\` and \`ENV\` are the wrong tools, because their values can stay in the image history or in the final image. For secrets at **run time**, use the platform: a Kubernetes Secret or a vault.`,
    }),
    qa("d14", {
      level: "Basic",
      title: "What does EXPOSE really do?",
      tags: ["ports"],
      sources: [S.dockerfile],
      v: checked("Read against the Dockerfile reference."),
      answer: `It is a note for people and tools: "this app listens here". It does **not** open a port to the outside. For that you need \`-p 8080:80\` when you run the container (host port first, container port second).

Two containers on the same network can reach each other on any listening port, with or without \`EXPOSE\`.`,
    }),
    qa("d15", {
      level: "Intermediate",
      title: "Docker has filled the disk. What is safe to remove?",
      tags: ["cleanup","disk"],
      sources: [S.dockerPrune],
      volatile: true,
      v: checked("Read against the docker system prune page."),
      answer: `Look first: \`docker system df\` shows images, containers, volumes and build cache.

- \`docker system prune\` removes stopped containers, unused networks, dangling images and unused build cache.
- \`-a\` also removes every image that no container uses, so the next start must download again.
- \`--volumes\` also removes unused anonymous volumes. Volumes hold data, so list them with \`docker volume ls\` before you think about this one.

On a build server, plan it as a scheduled job. On a production host, also limit log size, because container logs often take the space.`,
    }),
  ],
};
