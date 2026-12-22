# Docker Certification Guide

_Last verified: 3 Dec 2026 against official sources._

## Certifications Available

**Docker Certified Associate (DCA)** is still offered — it did not retire. Docker Inc. sold its enterprise business to **Mirantis** in 2019, and Mirantis now runs the DCA program. As of March 2026 the exam costs $199, has 55 questions, and runs 90 minutes. Docker Inc. itself has no other official certification.

| Cert | Focus | Best For |
|------|-------|---------|
| **DCA** (Mirantis) | Docker itself — images, containers, orchestration, security | Container specialists, roles that screen for it by name |
| **CKA/CKAD** (CNCF) | Kubernetes (runs Docker containers) | DevOps/Platform engineers |
| **AWS DevOps Pro** | Containers on AWS (ECS/EKS) | AWS professionals |
| **AZ-204** | Containers on Azure | Azure developers |

Docker-specific knowledge is *also* tested within Kubernetes and cloud certifications — so CKA/CKAD stay worth it even for someone who takes the DCA too.

---

## Core Docker Knowledge (Tested in K8s/Cloud Certs)

```dockerfile
# Dockerfile best practices (tested in CKAD and AWS certs)
FROM node:24-alpine              # Use specific version + minimal base
WORKDIR /app
COPY package*.json ./            # Copy dependency files first (cache layer)
RUN npm ci --omit=dev            # Install production dependencies
COPY . .                         # Copy source (after deps — cache-friendly)
USER node                        # Non-root user (security!)
EXPOSE 3000
CMD ["node", "server.js"]

# Multi-stage build (reduce image size)
FROM node:24-alpine AS builder
WORKDIR /app
COPY . .
RUN npm ci && npm run build

FROM node:24-alpine AS production
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
USER node
CMD ["node", "dist/server.js"]
```

---

## Must-Know Docker Commands

```bash
# Images
docker build -t myapp:1.0 .
docker build --target production -t myapp:prod .   # Multi-stage target
docker image ls
docker image prune -a                               # Remove unused images
docker inspect myapp:1.0

# Containers
docker run -d -p 8080:3000 --name myapp myapp:1.0
docker run --rm -it ubuntu bash                     # Interactive, auto-remove
docker run -v $(pwd):/app -e NODE_ENV=dev myapp    # Volume + env var
docker ps -a
docker logs myapp -f --tail 100
docker exec -it myapp /bin/sh
docker stats                                        # Live resource usage
docker stop myapp && docker rm myapp

# Registry
docker login
docker tag myapp:1.0 myregistry.io/myapp:1.0
docker push myregistry.io/myapp:1.0
docker pull myregistry.io/myapp:1.0

# Compose
docker compose up -d
docker compose logs -f
docker compose down -v                              # Remove volumes too
docker compose ps

# Networking
docker network create mynet
docker run --network mynet myapp
docker network inspect mynet

# Volumes
docker volume create mydata
docker run -v mydata:/data myapp
docker volume inspect mydata
docker volume prune
```

---

## Security Best Practices (Tested in CKS/AWS Security)

```
IMAGE SECURITY:
  ✓ Use minimal base images (alpine, distroless)
  ✓ Specific image tags — never :latest in production
  ✓ Scan images: trivy image myapp:1.0 | docker scout cves myapp
  ✓ Non-root USER in Dockerfile
  ✓ Read-only filesystem: --read-only flag

RUNTIME SECURITY:
  ✓ Drop capabilities: --cap-drop ALL --cap-add NET_BIND_SERVICE
  ✓ No privileged: never --privileged in production
  ✓ Limit resources: --memory 512m --cpus 0.5
  ✓ Security profiles: --security-opt seccomp=profile.json

SUPPLY CHAIN:
  ✓ Content trust: DOCKER_CONTENT_TRUST=1
  ✓ Private registry with authentication
  ✓ Scan in CI pipeline before push
```

---

## Study Path

**For DevOps/Platform roles**: CKA → CKAD → CKS (Docker is a prerequisite, not a goal)

**Week 1**: Docker fundamentals (Dockerfile, compose, networking, volumes)
**Week 2**: Container security (image scanning, non-root, capabilities)
**Week 3-onwards**: Move to CKA/CKAD curriculum

:::simple
**Should you get this certification?** Worth considering if a job posting names it specifically — otherwise CKA/CKAD covers more ground.

**One-line idea:** Docker's own certification never went away — it just changed owners.

**Everyday comparison:** Like a shop that got bought out and renamed its loyalty card — same card, different company stamping it now.

| Question | Answer (verified Mar 2026) |
|---|---|
| Is DCA retired? | No |
| Who runs it now? | Mirantis, not Docker Inc. |
| Cost | $199 |
| Format | 55 questions, 90 minutes |
| Should I do DCA or CKA/CKAD? | Do CKA/CKAD regardless — most teams run Docker containers on Kubernetes, and DCA alone won't cover that |

**Try it in 2 minutes:** You see a job posting asking for "DCA or equivalent." Is that a dead requirement?

**Answer:** No — DCA is live and bookable through Mirantis today, so the requirement is current, not outdated.

**Common mistake + fix:** Assuming "I read somewhere DCA was retired" without checking a current source. Fix: certifications change owners and pricing often — re-verify at the vendor's own page before telling someone a cert doesn't exist.

**Memory line:** DCA didn't retire — it got a new owner (Mirantis) and a new price tag ($199).
:::

## Revision Notes
```
Docker DCA — still offered, now run by Mirantis ($199, 55 questions, 90 min)
Docker skills also tested IN Kubernetes and cloud provider exams

KEY DOCKERFILE RULES:
  Specific base image version | Non-root USER | .dockerignore
  Multi-stage builds | Copy deps first (cache) | EXPOSE documents port

MUST KNOW: build/run/push/pull/exec/logs/stats/compose
Security: trivy scan | non-root | read-only | drop capabilities
Networking: bridge (default) | host | none | custom named networks
Volumes: named volumes (persistent) | bind mounts (dev) | tmpfs (temp)
```

**Practice:** [20 free questions →](/practice/docker-dca-practice)
