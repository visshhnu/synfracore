// DevOps workbook: "Terraform". Outputs come from the stored runs (sources.ts).
import type { PrepSection } from "../types";
import { S, checked, onceTask, qa } from "./sources";

export const terraformTasks: PrepSection = {
  slug: "terraform",
  title: "Terraform",
  intro: "Seven tasks and three questions. Every task uses only the `local` and `random` providers, so you need no cloud account and pay nothing. Run each one in an empty folder. Every output comes from one real run. Step by step: [Terraform labs](/academies/devops/terraform/labs).",
  countLabel: "7 tasks, 3 questions",
  items: [
    onceTask("t01", {
      level: "Basic",
      title: "init, plan, apply, and apply again",
      tags: ["workflow"],
      sources: [S.tfPlan],
      why: "Terraform compares three things: your code, its state, and the real world. When they agree, it does nothing.",
      mistake: ["Running `apply -auto-approve` in production without reading a plan.", "Save the plan, review it, and apply exactly that file, as here."],
      task: "Create a file with Terraform. Apply twice, and explain why the second run changes nothing.",
      code: `cat > main.tf <<'TF'
terraform {
  required_version = ">= 1.6"
  required_providers {
    local = { source = "hashicorp/local", version = "~> 2.5" }
  }
}

resource "local_file" "settings" {
  filename = "\${path.module}/settings.txt"
  content  = "log_level=info\\n"
}
TF
terraform init > /dev/null
terraform plan -out=change.plan | grep '^Plan:'
terraform apply change.plan | tail -1
cat settings.txt
terraform apply -auto-approve | grep -o 'No changes.*'`,
    }),
    onceTask("t02", {
      level: "Basic",
      title: "Variables with a check, and outputs",
      tags: ["variables","outputs"],
      why: "A clear error at plan time is much better than a half-built environment.",
      mistake: ["Writing a password as a default value.", "Give it from outside and mark it `sensitive`. Even then it can be stored in the state, so protect the state too."],
      task: "Accept only `test` or `prod` as the environment. Show the error for a wrong value, then apply a right one and read the output.",
      code: `cat > main.tf <<'TF'
variable "env" {
  type        = string
  description = "Environment name"
  validation {
    condition     = contains(["test", "prod"], var.env)
    error_message = "env must be test or prod."
  }
}

locals {
  size = { test = 1, prod = 3 }
}

output "copies" {
  value = local.size[var.env]
}
TF
terraform init > /dev/null
terraform plan -var env=mars 2>&1 | grep -o 'env must be.*'
terraform apply -auto-approve -var env=prod > /dev/null
echo "copies: $(terraform output -raw copies)"`,
    }),
    onceTask("t03", {
      level: "Intermediate",
      title: "What is in the state?",
      tags: ["state","random"],
      why: "The state connects your code with real things. The random name stays the same because it is stored there.",
      mistake: ["Keeping the state in Git.", "It can hold secrets in plain text, and two people can overwrite each other. Use a remote backend with locking."],
      task: "Create a random name and two files with `for_each`. List the resources in the state and show one of them.",
      code: `cat > main.tf <<'TF'
resource "random_pet" "name" {
  length = 2
}
resource "local_file" "service" {
  for_each = toset(["api", "worker"])
  filename = "\${path.module}/\${each.key}.txt"
  content  = "\${each.key} of \${random_pet.name.id}\\n"
}
TF
terraform init > /dev/null
terraform apply -auto-approve | tail -1
terraform state list
terraform state show 'local_file.service["api"]' | grep 'filename' | tr -s ' '
first=$(cat api.txt); terraform apply -auto-approve > /dev/null
[ "$first" = "$(cat api.txt)" ] && echo "the random name did not change"`,
      after: [{ md: `\`for_each\` uses names as keys (\`["api"]\`). With \`count\`, the key is a number, so removing the first item moves all the others.` }],
    }),
    onceTask("t04", {
      level: "Intermediate",
      title: "Somebody changed it by hand: find the drift",
      tags: ["drift"],
      sources: [S.tfPlan, S.tfRefresh],
      why: "Before you overwrite a manual change, ask why it was made. It may be an emergency fix that belongs in the code.",
      mistake: ["Using the old `terraform refresh`.", "It is deprecated, because it changes the state without showing you first. Use `terraform plan -refresh-only`."],
      task: "Apply a file, change it by hand, and let Terraform detect the difference. Then bring it back.",
      code: `cat > main.tf <<'TF'
resource "local_file" "conf" {
  filename = "\${path.module}/app.conf"
  content  = "port=8080\\n"
}
TF
terraform init > /dev/null
terraform apply -auto-approve > /dev/null
echo "port=9999" > app.conf                      # the change by hand
terraform plan -detailed-exitcode > plan.txt
echo "plan exit code: $?"
grep '^Plan:' plan.txt
terraform apply -auto-approve > /dev/null
cat app.conf`,
      after: [{ md: `With \`-detailed-exitcode\`, 0 means no change, 1 means an error, and 2 means there are changes. A nightly job can use that to report drift. This provider deletes and creates the file again, so the plan says "1 to add"; most cloud resources show "1 to change" instead.` }],
    }),
    onceTask("t05", {
      level: "Intermediate",
      title: "Write a small module and use it twice",
      tags: ["modules"],
      why: "A module is a folder with inputs and outputs. It keeps thirty services the same, and one fix reaches all of them.",
      mistake: ["Building one giant module with fifty variables.", "Keep modules small, and give shared ones a version tag."],
      task: "Put the same pattern in a module with one input and one output. Use it for two services.",
      code: `mkdir -p modules/service
cat > modules/service/main.tf <<'TF'
variable "name" { type = string }
variable "port" {
  type    = number
  default = 8080
}
resource "local_file" "conf" {
  filename = "\${path.root}/out/\${var.name}.conf"
  content  = "name=\${var.name}\\nport=\${var.port}\\n"
}
output "file" { value = local_file.conf.filename }
TF
cat > main.tf <<'TF'
module "claims" {
  source = "./modules/service"
  name   = "claims"
}
module "billing" {
  source = "./modules/service"
  name   = "billing"
  port   = 9090
}
output "files" { value = [module.claims.file, module.billing.file] }
TF
terraform init > /dev/null
terraform apply -auto-approve | grep '^Apply'
terraform output -json files
cat out/billing.conf`,
    }),
    onceTask("t06", {
      level: "Advanced",
      title: "Bring an existing thing under Terraform",
      tags: ["import"],
      sources: [S.tfImport],
      why: `The goal after an import is always the same: a plan that says "no changes". Until then, your code does not match reality.`,
      mistake: ["Importing and applying without reading the plan.", "If the code is different, Terraform may change or even replace the live resource."],
      task: "A random port was chosen by hand last year: 24601, between 20000 and 30000. Import it, so that Terraform manages it without changing it.",
      code: `cat > main.tf <<'TF'
import {
  to = random_integer.port
  id = "24601,20000,30000"
}
resource "random_integer" "port" {
  min = 20000
  max = 30000
}
output "port" { value = random_integer.port.result }
TF
terraform init > /dev/null
terraform plan | grep '^Plan:'
terraform apply -auto-approve | grep '^Apply'
terraform plan -detailed-exitcode > /dev/null; echo "plan exit code after import: $?"
terraform output port`,
      after: [{ md: "The form of the `id` is different for each resource type. It is at the bottom of that resource's page in the provider docs." }],
    }),
    onceTask("t07", {
      level: "Advanced",
      title: "Rename a resource without destroying it",
      tags: ["moved","refactoring"],
      sources: [S.tfMoved, S.tfRemoved],
      why: `On a database, "1 to destroy" would be a disaster. Read the destroy number in every plan before anything else.`,
      mistake: ["Editing the state file by hand.", "Use `moved`, `removed` and `import` blocks. They are reviewed in a pull request like other code."],
      task: "Rename `random_pet.x` to `random_pet.server_name`. First show what a simple rename would do, then do it safely.",
      code: `echo 'resource "random_pet" "x" {}' > main.tf
terraform init > /dev/null
terraform apply -auto-approve > /dev/null
echo 'resource "random_pet" "server_name" {}' > main.tf
echo "simple rename: $(terraform plan | grep '^Plan:')"
cat >> main.tf <<'TF'
moved {
  from = random_pet.x
  to   = random_pet.server_name
}
TF
echo "with moved:    $(terraform plan | grep '^Plan:')"
terraform plan | grep 'has moved to' | tr -s ' '
terraform apply -auto-approve | grep '^Apply'`,
      after: [{ md: "To stop managing something **without** deleting it, use a `removed` block with `destroy = false`." }],
    }),
    qa("t08", {
      level: "Intermediate",
      title: "The state is locked. What now?",
      tags: ["state","locking"],
      sources: [S.tfLock, S.tfUnlock],
      volatile: true,
      v: checked("Read against the state locking and force-unlock pages."),
      answer: `A lock means that somebody, or some pipeline, is writing to the state. **First find out who**: the message shows the owner and the time.

If a run is still going, wait. If it crashed and the lock is your own, use \`terraform force-unlock <id>\`. Then run a plan, because the crashed run may have made half of its changes. Forcing the lock while another run works can damage the state, so never do it just to go faster.`,
    }),
    qa("t09", {
      level: "Intermediate",
      title: "Workspaces or separate folders for test and production?",
      tags: ["workspaces","environments"],
      sources: [S.tfWorkspaces],
      v: checked("Read against the workspaces page."),
      answer: `Workspaces keep several states for the **same** code and the same backend. They are handy for short copies, such as one per feature branch.

For test and production, many teams prefer separate folders (or repositories) with their own state and their own access. The reason is safety: in a workspace setup, one forgotten \`workspace select\` applies a test change to production. Say the reason, not just the choice.`,
    }),
    qa("t10", {
      level: "Advanced",
      title: "What checks belong in a Terraform pipeline?",
      tags: ["pipeline","quality"],
      sources: [S.tfFmt, S.tfValidate, S.tfLifecycle],
      volatile: true,
      v: checked("The commands were read in the Terraform docs; the order of steps is general practice."),
      answer: `On a pull request:
1. \`terraform fmt -check\`: fails when the format is wrong.
2. \`terraform init -backend=false\` and \`terraform validate\`: finds wrong names and types without touching the state.
3. A security scan and the team's rules.
4. \`terraform plan\`, posted on the pull request for review.

After the merge: apply the **saved** plan, with an approval for production. Add \`prevent_destroy\` to resources that hold data, so a wrong plan stops with an error. The pipeline's account needs only the rights for this project.`,
    }),
  ],
};
