// DevOps workbook: "CI/CD: Jenkins and GitHub Actions". Outputs come from the stored runs (sources.ts).
import type { PrepSection } from "../types";
import { S, reviewed, reviewedTask } from "./sources";

export const cicdTasks: PrepSection = {
  slug: "cicd",
  title: "CI/CD: Jenkins and GitHub Actions",
  intro: "Six Jenkins pipelines and four GitHub Actions workflows, from a first build to a production approval. The syntax was accepted by Jenkins' own validator and by actionlint, and the files were checked against the official docs. They were **not executed here**, because they need a Jenkins server or a GitHub repository. Step by step: [Jenkins labs](/academies/devops/jenkins/labs). Lessons: [GitHub Actions](/academies/devops/github-actions). Testing side: [the QA & Test Automation workbook](/prep/qa-automation/ci-gates) (test gates, reports and flaky tests).",
  items: [
    reviewedTask("j01", {
      level: "Basic",
      title: "A first Jenkinsfile: build, test, report",
      tags: ["jenkins","pipeline"],
      sources: [S.jSyntax, S.jFile],
      volatile: true,
      why: "A timeout, a build limit and a report that always appears show that you have looked after real pipelines.",
      mistake: ["Putting `junit` in the steps after the tests.", "A failed test stops the stage, so the report is never published. Use `post { always { ... } }`."],
      v: reviewed("Jenkins", "Accepted by the validator of Jenkins 2.580.3 (2026-12-20). Checked against the Jenkins Pipeline syntax and Jenkinsfile pages."),
      task: "Write a declarative pipeline with a build and a test stage. Publish the test report even when tests fail, and keep the package only when everything passed.",
      solution: [{ label: "Jenkinsfile", lang: "groovy", code: `pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 20, unit: 'MINUTES')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '20'))
  }
  stages {
    stage('Build') {
      steps { sh './mvnw -B -DskipTests package' }
    }
    stage('Test') {
      steps { sh './mvnw -B test' }
      post { always { junit 'target/surefire-reports/*.xml' } }
    }
  }
  post {
    success { archiveArtifacts artifacts: 'target/*.jar', fingerprint: true }
    failure { echo "Failed: \${env.BUILD_URL}" }
  }
}` }],
      expected: "Both stages are green, the build page shows a test report, and the `.jar` is listed under the artifacts. If a test fails, the report still appears, but no `.jar` is kept.",
    }),
    reviewedTask("j02", {
      level: "Intermediate",
      title: "Use a password without showing it",
      tags: ["jenkins","credentials"],
      sources: [S.jFile],
      volatile: true,
      why: "The credential exists only in the stage that needs it. The single quotes in `sh '...'` matter: the **shell** reads the variable, not Groovy.",
      mistake: [`Writing \`sh "docker login -p \${LOGIN_PSW}"\` with double quotes.`, "Groovy puts the secret into the command text, where it can leak. Masking only lowers the risk."],
      v: reviewed("Jenkins", "Accepted by the validator of Jenkins 2.580.3 (2026-12-20). Checked against the Jenkins page on handling credentials."),
      task: "Push an image to a registry. The user name and password are stored in Jenkins under the id `registry-login`.",
      solution: [{ label: "Jenkinsfile", lang: "groovy", code: `pipeline {
  agent { label 'docker' }
  environment {
    REGISTRY = 'registry.example.com'
    IMAGE    = "\${REGISTRY}/claims-api:\${env.GIT_COMMIT}"
  }
  stages {
    stage('Push') {
      environment { LOGIN = credentials('registry-login') }
      steps {
        sh 'docker build -t "$IMAGE" .'
        sh 'echo "$LOGIN_PSW" | docker login "$REGISTRY" -u "$LOGIN_USR" --password-stdin'
        sh 'docker push "$IMAGE"'
      }
      post { always { sh 'docker logout "$REGISTRY"' } }
    }
  }
}` }],
      expected: "The image appears in the registry with the commit id as its tag. The log shows `****` in place of the password.",
      after: [{ md: `For a "user name and password" credential, Jenkins creates three variables: \`LOGIN\`, \`LOGIN_USR\` and \`LOGIN_PSW\`.` }],
    }),
    reviewedTask("j03", {
      level: "Intermediate",
      title: "Run three checks at the same time",
      tags: ["jenkins","parallel"],
      sources: [S.jSyntax],
      volatile: true,
      why: `"Make it faster" starts with measuring each stage. Parallel work helps only if there are enough agents.`,
      mistake: ["Running parallel stages in the same workspace.", "They overwrite each other's files. Give each stage its own agent, as here."],
      v: reviewed("Jenkins", "Accepted by the validator of Jenkins 2.580.3 (2026-12-20). Checked against the Pipeline syntax page (parallel, failFast, when)."),
      task: "The pipeline takes 18 minutes: lint 4, unit tests 8, security scan 6. Make it faster, and deploy to test only from `main`.",
      solution: [{ label: "Jenkinsfile", lang: "groovy", code: `pipeline {
  agent none
  stages {
    stage('Checks') {
      failFast true
      parallel {
        stage('Lint') {
          agent { label 'linux' }
          steps { sh 'npm ci && npm run lint' }
        }
        stage('Unit') {
          agent { label 'linux' }
          steps { sh 'npm ci && npm test' }
        }
        stage('Scan') {
          agent { label 'linux' }
          steps { sh './scripts/scan.sh' }
        }
      }
    }
    stage('Deploy to test') {
      when { branch 'main' }
      agent { label 'linux' }
      steps { sh './scripts/deploy.sh test' }
    }
  }
}` }],
      expected: "With three free agents, the checks take about as long as the slowest one (8 minutes) instead of 18. On other branches, the deploy stage is skipped.",
      after: [{ md: "`when { branch 'main' }` works in a **multibranch** pipeline. In a simple pipeline job there is no branch name, so the stage would never run." }],
    }),
    reviewedTask("j04", {
      level: "Intermediate",
      title: "Build inside a container",
      tags: ["jenkins","docker agent"],
      sources: [S.jDocker],
      volatile: true,
      why: "The tool version now lives in the repository, next to the code. New agents need only Docker.",
      mistake: ["Pulling `node:latest`.", "The build can break on a day when nobody changed anything. Fix the version."],
      v: reviewed("Jenkins with the Docker Pipeline plugin", "Accepted by the validator of Jenkins 2.580.3 (2026-12-20). Checked against the Jenkins page on using Docker with Pipeline."),
      task: "One project needs Node 24 and another needs Python 3.13. Build both on the same agents without installing either.",
      solution: [{ label: "Jenkinsfile", lang: "groovy", code: `pipeline {
  agent none
  stages {
    stage('Web') {
      agent { docker { image 'node:24-alpine' } }
      environment { npm_config_cache = "\${WORKSPACE}/.npm" }
      steps { dir('web') { sh 'npm ci && npm run build' } }
    }
    stage('Reports') {
      agent { docker { image 'python:3.13-slim' } }
      steps { dir('reports') { sh 'python -m unittest' } }
    }
  }
}` }],
      expected: "Each stage pulls its image, runs inside it, and leaves nothing installed on the agent.",
    }),
    reviewedTask("j05", {
      level: "Scenario",
      title: "Ask a person before production",
      tags: ["jenkins","approval"],
      sources: [S.jSyntax],
      volatile: true,
      why: "This is continuous **delivery**: every build can be released, and a person decides when. Without the question it is continuous **deployment**.",
      mistake: ["Building the package again for production.", "Deploy the same package that you tested. A new build may contain something different."],
      v: reviewed("Jenkins", "Accepted by the validator of Jenkins 2.580.3 (2026-12-20). Checked against the Pipeline syntax page (input directive)."),
      task: "After the test deployment, wait for an approval from the release team. Do not block an agent while you wait, and give up after 4 hours.",
      solution: [{ label: "Jenkinsfile", lang: "groovy", code: `pipeline {
  agent none
  stages {
    stage('Deploy to test') {
      agent { label 'linux' }
      steps { sh './scripts/deploy.sh test && ./scripts/smoke-test.sh test' }
    }
    stage('Approve') {
      options { timeout(time: 4, unit: 'HOURS') }
      input {
        message 'Release this build to production?'
        ok 'Release'
        submitter 'release-team'
      }
      steps { echo 'Approved' }
    }
    stage('Deploy to production') {
      agent { label 'linux' }
      steps { sh './scripts/deploy.sh prod && ./scripts/smoke-test.sh prod' }
    }
  }
}` }],
      expected: `The build pauses at "Approve" and holds no agent. Only \`release-team\` can continue. After 4 hours without an answer, the build is aborted.`,
    }),
    reviewedTask("j06", {
      level: "Advanced",
      title: "One pipeline for thirty repositories",
      tags: ["jenkins","shared library"],
      sources: [S.jLibrary, S.jController],
      volatile: true,
      why: "A senior answer also covers the risk: one library mistake breaks thirty builds. So use version tags, and test the library like any other code.",
      mistake: ["Running builds on the controller itself.", "Set its number of executors to 0 and use agents. A build on the controller can reach the settings and secrets of Jenkins."],
      v: reviewed("Jenkins", "Checked against the shared libraries and controller isolation pages."),
      task: "Thirty services have almost the same Jenkinsfile. Move the shared part into a library, so that each repository needs only a few lines.",
      solution: [{ label: "vars/servicePipeline.groovy (in the library repository)", lang: "groovy", code: `def call(Map cfg) {
  pipeline {
    agent { label "\${cfg.agent ?: 'linux'}" }
    options { timeout(time: 30, unit: 'MINUTES') }
    stages {
      stage('Test')  { steps { sh cfg.test } }
      stage('Image') { steps { sh "docker build -t \${cfg.name}:\${env.GIT_COMMIT} ." } }
    }
  }
}` }, { label: "Jenkinsfile (in each service)", lang: "groovy", code: `@Library('platform@v3') _
servicePipeline(name: 'claims-api', test: './mvnw -B test')` }],
      expected: "A change in the library reaches each service when it moves to the new library version.",
      after: [{ md: "`platform` is the name an administrator gives the library in the Jenkins settings, and `v3` is a Git tag." }],
    }),
    reviewedTask("a01", {
      level: "Basic",
      title: "Test every pull request",
      tags: ["github actions","ci"],
      sources: [S.ghSyntax, S.ghCache, S.ghSecurity],
      volatile: true,
      why: "Small permissions, a time limit and cancelling old runs are the three lines that juniors leave out.",
      mistake: ["Using `npm install` in CI.", "`npm ci` installs exactly what the lock file says and fails if the two files do not match."],
      v: reviewed("a GitHub repository", "Parsed on every build and passed actionlint 1.7.12 on 2026-12-20. Checked against the GitHub workflow syntax page."),
      task: "Run lint and tests for each pull request to `main`. Use the dependency cache, the smallest permissions, and stop the old run when a new commit arrives.",
      solution: [{ label: ".github/workflows/ci.yml", lang: "yaml", code: `name: CI
on:
  pull_request:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: ci-\${{ github.ref }}
  cancel-in-progress: true

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test` }],
      expected: "A check called `test` appears on the pull request. Make it a required check, and nobody can merge while it is red.",
      after: [{ md: "`@v6` is a tag, and a tag can be moved. GitHub's security guide recommends the full commit id: `uses: actions/checkout@<40-character id> # v6`." }],
    }),
    reviewedTask("a02", {
      level: "Intermediate",
      title: "Build once, pass the result to the next job",
      tags: ["github actions","artifacts","matrix"],
      sources: [S.ghArtifacts, S.ghSyntax],
      volatile: true,
      why: "Each job starts on a clean machine, so files do not travel by themselves. An **artifact** carries results; a **cache** only saves time and may be missing.",
      mistake: ["Building again in the deploy job.", "You would then ship something that nobody tested. Download the artifact instead."],
      v: reviewed("a GitHub repository", "Parsed on every build and passed actionlint 1.7.12 on 2026-12-20. Checked against the artifacts and workflow syntax pages."),
      task: "Test on two Node versions, build only if both pass, and hand the build to a second job that checks it.",
      solution: [{ label: ".github/workflows/build.yml", lang: "yaml", code: `name: Build
on:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node: [24, 26]
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v7
        with:
          node-version: \${{ matrix.node }}
      - run: npm ci && npm test

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: npm ci && npm run build
      - uses: actions/upload-artifact@v4
        with:
          name: site
          path: dist/
          if-no-files-found: error
          retention-days: 7

  verify:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v5
        with:
          name: site
          path: dist
      - run: test -s dist/index.html` }],
      expected: "Two test jobs run side by side, then `build`, then `verify`. The run page offers the artifact `site` for 7 days.",
    }),
    reviewedTask("a03", {
      level: "Intermediate",
      title: "Deploy with an approval",
      tags: ["github actions","environments"],
      sources: [S.ghEnv, S.ghSyntax],
      volatile: true,
      why: "A secret stored in the `production` environment is given only to a job that has passed its approval.",
      mistake: ["Using `cancel-in-progress: true` for a deployment.", "It can stop a release in the middle. Let it finish, and let the next one wait."],
      v: reviewed("a GitHub repository with environments", "Parsed on every build and passed actionlint 1.7.12 on 2026-12-20. Checked against the environments page."),
      task: "Deploy to `test` automatically and to `production` only after a named person approves. Never run two production deployments at once.",
      solution: [{ label: ".github/workflows/deploy.yml", lang: "yaml", code: `name: Deploy
on:
  push:
    tags: ["v*"]

permissions:
  contents: read

jobs:
  test-env:
    runs-on: ubuntu-latest
    environment: test
    steps:
      - uses: actions/checkout@v6
      - run: ./scripts/deploy.sh test "$GITHUB_REF_NAME"

  production:
    needs: test-env
    runs-on: ubuntu-latest
    environment:
      name: production
      url: https://claims.example.com
    concurrency:
      group: production
      cancel-in-progress: false
    steps:
      - uses: actions/checkout@v6
      - run: ./scripts/deploy.sh prod "$GITHUB_REF_NAME"
        env:
          DEPLOY_TOKEN: \${{ secrets.DEPLOY_TOKEN }}` }],
      expected: `The production job waits with "Review required". After the approval it runs, and the link to the site appears on the run page.`,
      after: [{ md: "The reviewers are set in the repository settings, under Environments. On the Free, Pro and Team plans, required reviewers work only for **public** repositories." }],
    }),
    reviewedTask("a04", {
      level: "Advanced",
      title: "Log in to a cloud without a stored key",
      tags: ["github actions","oidc"],
      sources: [S.ghSecurity],
      volatile: true,
      why: "There is no key to leak and nothing to change every 90 days. On the cloud side, trust only your repository **and** the `production` environment.",
      mistake: ["Trusting every repository of the organisation on the cloud side.", "Any of them could then deploy. Match the exact repository and environment."],
      v: reviewed("a GitHub repository and a cloud account", "Parsed on every build and passed actionlint 1.7.12 on 2026-12-20. Checked against GitHub's security guide."),
      task: "The company stores a long-lived cloud key as a GitHub secret. Replace it with short-lived access through OpenID Connect. Keep the workflow neutral: the cloud step is a script.",
      solution: [{ label: ".github/workflows/release.yml", lang: "yaml", code: `name: Release
on:
  workflow_dispatch:

permissions:
  contents: read
  id-token: write

jobs:
  release:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v6
      - name: Ask GitHub for a short-lived identity token
        run: |
          curl -sS -H "Authorization: Bearer $ACTIONS_ID_TOKEN_REQUEST_TOKEN" \\
            "$ACTIONS_ID_TOKEN_REQUEST_URL&audience=release.example.com" |
            jq -r .value > "$RUNNER_TEMP/identity.jwt"
      - name: Exchange it for cloud access and deploy
        run: ./scripts/exchange-and-deploy.sh "$RUNNER_TEMP/identity.jwt"` }],
      expected: "The job gets a token that names the repository, the branch and the environment. The cloud checks those claims and returns access that ends after a short time.",
      after: [{ md: "In daily work, use the login action of your cloud provider. It does both steps for you." }],
    }),
  ],
};
