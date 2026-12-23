// Cloud workbook: the one-hour plan and the practice setup (LocalStack, moto,
// Terraform/Bicep validation).
import type { PrepSection } from "../types";
import { S, checked, note } from "./sources";

const B = "/prep/cloud";

export const oneHourPlan: PrepSection = {
  slug: "one-hour-plan",
  title: "One-hour plan",
  intro: "Interview tomorrow? Use this page. More time? Start with the [3-week plan](/prep/cloud/study-plan) and come back here the evening before.",
  items: [
    note("plan-1h", {
      level: "Intermediate", title: "One hour before the interview, and the practice setup", tags: ["plan", "setup", "localstack"],
      sources: [S.localstack, S.localstackAuth, S.motoAuth, S.tfValidate, S.bicepCli], volatile: true,
      v: checked("The LocalStack image, the auth-token change, moto's IAM enforcement switch and the validate/build commands were read against their official pages on 2026-12-23."),
      body: [
        { table: { columns: ["Minutes", "Do this", "Where"], rows: [
          ["0–10", "Say your introduction and one incident story aloud, twice", `[HR round](${B}/hr-round): h01, h02`],
          ["10–20", "IAM policy evaluation and roles versus users; Azure RBAC scopes", `[Identity](${B}/identity): id02, id09; [Interview questions](${B}/interview-questions): q05`],
          ["20–30", "Draw a two-AZ VPC from memory: public, private, NAT, routes", `[Networking](${B}/networking): n03, n08; q09`],
          ["30–40", "One troubleshooting story with the method, aloud", `[Troubleshooting](${B}/troubleshooting): t01 or t04`],
          ["40–50", "One architecture answer: requirements first, then the design", `[Architecture round](${B}/architecture): ar01 or ar03`],
          ["50–60", "Cost and security one-liners; two questions for the interviewer", `[Cost](${B}/cost): co01; [HR round](${B}/hr-round): h08`],
        ] } },
        { md: "**The practice setup.** You need Docker. Nothing in this workbook needs a paid cloud account. The AWS tasks were run on **LocalStack 4.14.0** (an AWS emulator), the IAM policy tasks on **moto 5.2.7** with IAM enforcement on (LocalStack's open-source image accepts every request, so it can't show an AccessDenied), and the Terraform and Bicep files were checked with `terraform validate` and `az bicep build`. Later LocalStack images need a free or paid account token; 4.14.0 is the last open-source release and runs without one." },
        { code: { label: "Start the emulators (once per session)", lang: "bash", code: `docker network create synfra-ls
docker run -d --name localstack --network synfra-ls -p 4566:4566 \\
  -v /var/run/docker.sock:/var/run/docker.sock localstack/localstack:4.14.0
# the socket lets LocalStack start Lambda functions as containers` } },
        { code: { label: "Point the AWS CLI at it (in every new terminal)", lang: "bash", code: `export AWS_ENDPOINT_URL=http://localhost:4566 AWS_DEFAULT_REGION=ap-south-1
export AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test   # dummy keys: the emulator accepts any
aws sts get-caller-identity --query Arn --output text       # arn:aws:iam::000000000000:root` } },
        { md: "The stored runs used the `amazon/aws-cli:2.44.7` container on the same Docker network (endpoint `http://localstack:4566`); a locally installed AWS CLI v2 with the variables above works the same way. Each task started on a **freshly restarted** LocalStack, so run one task, then `docker restart localstack` before the next if names clash.\n\n**For the IAM tasks** (id05 and t04) start moto instead; `INITIAL_NO_AUTH_ACTION_COUNT` is the number of setup requests the script makes before it switches to the limited user's keys (6 and 5). moto enforces identity policies but, in our run, not permission boundaries, so id06 is reviewed, not run:" },
        { code: { label: "moto with IAM enforcement", lang: "bash", code: `docker run -d --name moto -p 5000:5000 -e INITIAL_NO_AUTH_ACTION_COUNT=6 motoserver/moto:5.2.7
export AWS_ENDPOINT_URL=http://localhost:5000
docker rm -f moto     # start a fresh one before each IAM task` } },
        { md: "**Terraform and Bicep** (the IaC section and a few others): save the file, then run the check shown under it. `terraform validate` needs no cloud account (it downloads the provider once); `az bicep build` needs no subscription. Neither creates anything.\n\n**How to use a task:** read it, try it for ten minutes, then open the solution. Your IDs will differ from the stored output (the emulator also uses its own account number); the statuses and messages should not. When you finish: `docker rm -f localstack moto; docker network rm synfra-ls`.\n\n**Already know Terraform and Kubernetes basics?** This workbook does not repeat them: see the [DevOps workbook](/prep/devops/terraform) and the [Kubernetes & OpenShift workbook](/prep/k8s-openshift)." },
      ],
    }),
  ],
};
