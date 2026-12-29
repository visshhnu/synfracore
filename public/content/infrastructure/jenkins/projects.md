# Jenkins -- Portfolio Projects

---

## Project 1: Node.js CI with Coverage Gate

**Level:** Beginner | **Time:** 1-2 days | **GitHub:** `jenkins-nodejs-pipeline`

Pipeline that enforces 80% code coverage -- fails the build if coverage drops below threshold.

```javascript
// jest.config.js — the coverage gate lives in Jest itself
module.exports = {
  coverageThreshold: {
    global: { lines: 80 }, // below 80% line coverage, Jest fails the run (non-zero exit)
  },
};
```

```groovy
pipeline {
    agent none
    environment {
        IMAGE = "yourdockerhub/nodeapp"
    }
    stages {
        stage("Install, Lint, Test + Coverage Gate") {
            agent { docker { image "node:24-alpine" } }
            steps {
                sh "npm ci"
                sh "npm run lint"
                // coverageThreshold in jest.config.js makes this step fail below 80%
                sh "npm test -- --coverage"
            }
        }
        stage("Build & Push") {
            when { branch "main" }
            agent { label "docker" } // a node with the Docker CLI; the node:24-alpine container has none
            steps {
                script {
                    docker.withRegistry("", "dockerhub-creds") {
                        docker.build("${IMAGE}:${BUILD_NUMBER}").push()
                    }
                }
            }
        }
    }
    post {
        failure { slackSend channel: "#ci", color: "danger", message: "FAILED: ${JOB_NAME}" }
    }
}
```

Why the gate is `coverageThreshold` and not a script that reads a coverage file: Jest's default coverage reporters (`clover`, `json`, `lcov`, `text`) do not write `coverage/coverage-summary.json`, and the official `node:24-alpine` image has no Python, so a `python3` one-liner would fail there. With the threshold in `jest.config.js`, the same gate also runs on every developer's machine.

**Steps:** Jenkins via Docker, webhooks, Pipeline Graph View for the run view (not Blue Ocean, which is deprecated), intentionally break coverage to test gate

---

## Project 2: Multi-Environment Deployment with Approvals

**Level:** Intermediate | **Time:** 2-3 days | **GitHub:** `jenkins-multienvironment-deploy`

Build once, deploy to dev automatically, then staged approvals for staging and production.

```groovy
stage("Approve Staging") {
    steps {
        input message: "Deploy ${BUILD_NUMBER} to Staging?",
              ok: "Deploy",
              submitter: "senior-devops,team-lead"
    }
}
stage("Deploy Staging") {
    steps {
        sh "kubectl set image deployment/myapp myapp=myrepo/myapp:${BUILD_NUMBER} -n staging"
    }
}
stage("Approve Production") {
    steps {
        input message: "Deploy to PRODUCTION?",
              ok: "YES - Deploy",
              submitter: "engineering-manager"
    }
}
```

**Steps:** 3 K8s namespaces, approval gates, rollback parameter, MTTR tracking

---

## Portfolio Checklist
- [ ] Jenkinsfiles in the same Git repo as the application
- [ ] No credentials in Jenkinsfile -- use Jenkins Credential Store
- [ ] Pipeline fails fast (lint before test, test before build)
- [ ] Pipeline Graph View installed for stage-by-stage run views (Blue Ocean is deprecated since July 2026)
