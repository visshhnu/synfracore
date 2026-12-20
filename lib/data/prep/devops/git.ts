// DevOps workbook: "Git and GitHub". Outputs come from the stored runs (sources.ts).
import type { PrepSection } from "../types";
import { S, buildTask, checked, qa } from "./sources";

export const gitTasks: PrepSection = {
  slug: "git",
  title: "Git and GitHub",
  intro: "Eight tasks, each in its own small repository, and two GitHub questions. Run each task in an empty folder. The git tasks run again on every build of this site. First time with Git? Start with the [Git labs](/academies/devops/git/labs).",
  countLabel: "8 tasks, 2 questions",
  items: [
    buildTask("g01", {
      level: "Basic",
      title: "Fast-forward or merge commit?",
      tags: ["merge","history"],
      sources: [S.gitMerge],
      why: "A fast-forward just moves the branch pointer, so nothing shows that a branch existed. `--no-ff` keeps one commit that you can revert as a whole.",
      mistake: ["Saying one way is always right.", "It is a team rule. Say which one your team uses and why."],
      task: "Merge one branch with a fast-forward and one with `--no-ff`. Compare the history.",
      code: `git init -q -b main demo && cd demo
git commit -q --allow-empty -m "start"
git switch -q -c small-fix
git commit -q --allow-empty -m "fix typo"
git switch -q main
git merge -q small-fix
git switch -q -c login
git commit -q --allow-empty -m "add login page"
git switch -q main
git merge -q --no-ff -m "merge login" login
git log --graph --format='%s'`,
    }),
    buildTask("g02", {
      level: "Intermediate",
      title: "Rebase a feature branch on main",
      tags: ["rebase"],
      sources: [S.gitRebase],
      why: "Rebase gives a clean history for review; merge keeps what really happened. Both are fine if you can explain the cost.",
      mistake: ["Rebasing a branch that other people also use.", "Their copies still hold the old commits, so work gets doubled or lost. Rebase only your own branch."],
      task: "`main` moved on while you worked. Move your two commits on top of it with a rebase and check that the history is a straight line.",
      code: `git init -q -b main demo && cd demo
git commit -q --allow-empty -m "start"
git switch -q -c feature
echo one > a.txt && git add a.txt && git commit -q -m "feature: part 1"
echo two > b.txt && git add b.txt && git commit -q -m "feature: part 2"
git switch -q main
echo fix > c.txt && git add c.txt && git commit -q -m "main: hotfix"
git switch -q feature
git rebase -q main
git log --graph --format='%s'`,
      after: [{ md: "The two feature commits are **new** commits with new ids. That is why you must push with `git push --force-with-lease` if the branch was already on GitHub." }],
    }),
    buildTask("g03", {
      level: "Intermediate",
      title: "Solve a merge conflict",
      tags: ["conflict","merge"],
      why: "The skill is not the command. It is asking the other person which value is right, and testing the result.",
      mistake: [`Choosing "accept mine" for every file to finish faster.`, "You may remove a colleague's fix without knowing. Read both sides, then run the tests."],
      task: "Two branches changed the same line. Create the conflict, look at it, keep the right value and finish the merge.",
      code: `git init -q -b main demo && cd demo
echo "replicas: 2" > app.yaml && git add . && git commit -q -m "start"
git switch -q -c scale-up
echo "replicas: 5" > app.yaml && git commit -qam "scale to 5"
git switch -q main
echo "replicas: 3" > app.yaml && git commit -qam "scale to 3"
git merge scale-up > /dev/null || echo "conflict in: $(git diff --name-only --diff-filter=U)"
cat app.yaml
echo "replicas: 5" > app.yaml      # decided with the team
git add app.yaml
git commit -q -m "merge scale-up, keep 5"
echo "--- after:"
cat app.yaml
git log -1 --format='%s'`,
      after: [{ md: "Lost in the middle? `git merge --abort` takes you back to the point before the merge." }],
    }),
    buildTask("g04", {
      level: "Basic",
      title: "Undo a commit that is already pushed",
      tags: ["revert"],
      sources: [S.gitRevert],
      why: "`revert` adds a new commit with the opposite change, so it is safe on a shared branch. It also leaves a record for the incident review.",
      mistake: ["Using `git reset --hard` and a force push on `main`.", "Other people's copies break, and the history of the incident is gone."],
      task: "The last commit on `main` broke the app, and others have pulled it. Undo it without changing the history.",
      code: `git init -q -b main demo && cd demo
echo "timeout=30" > app.conf && git add . && git commit -q -m "set timeout"
echo "timeout=0" > app.conf && git commit -qam "remove timeout"
git revert --no-edit HEAD > /dev/null
git log --format='%s'
cat app.conf`,
    }),
    buildTask("g05", {
      level: "Intermediate",
      title: "reset: soft, mixed and hard",
      tags: ["reset"],
      sources: [S.gitReset],
      why: "All three move the branch back. Only `--hard` also throws away the change in your files.",
      mistake: ["Panicking after a wrong `--hard`.", "Committed work is usually still there: find it in `git reflog` and make a branch from it. Changes you never committed are gone."],
      task: "Make the same commit three times and undo it with `--soft`, `--mixed` and `--hard`. Show what happens to the change each time.",
      code: `git init -q -b main demo && cd demo
echo v1 > file.txt && git add . && git commit -q -m "v1"
for mode in soft mixed hard; do
  echo v2 > file.txt && git commit -qam "v2"
  git reset -q --$mode HEAD~1
  echo "$mode: file has $(cat file.txt), status '$(git status --short)'"
  git reset -q --hard
done`,
      after: [{ md: "In the short status, the first column is the staging area and the second is your folder. So `M ` is staged and ` M` is not staged." }],
    }),
    buildTask("g06", {
      level: "Basic",
      title: "Tag a release and name a build",
      tags: ["tags","versions"],
      sources: [S.gitTag, S.gitDescribe],
      why: "An image called `app:v1.4.0-2-g1a2b3c` can be traced to one commit. An image called `latest` cannot.",
      mistake: ["Forgetting that tags are not pushed with a normal `git push`.", "Push the tag by name: `git push origin v1.4.0`."],
      task: "Tag a release with a message, add two more commits, then print a version name for the build.",
      code: `git init -q -b main demo && cd demo
git commit -q --allow-empty -m "first release"
git tag -a v1.4.0 -m "Release 1.4.0"
git commit -q --allow-empty -m "fix one"
git commit -q --allow-empty -m "fix two"
git tag -n
git describe | sed 's/-g[0-9a-f]*$/-g<commit id>/'`,
      after: [{ md: "`v1.4.0-2-g<commit id>` means two commits after v1.4.0. The real command prints the short id; it is hidden here because it differs each time." }],
    }),
    buildTask("g07", {
      level: "Intermediate",
      title: "Bring one fix to a release branch",
      tags: ["cherry-pick"],
      why: "Hotfixes for an older version are normal work. Fix `main` first, then copy the fix back, so the next release also has it.",
      mistake: ["Fixing only the release branch.", "The bug returns in the next version. Always make sure `main` has the fix too."],
      task: "`main` has a new feature and a fix. Bring only the fix to `release-1.4`.",
      code: `git init -q -b main demo && cd demo
echo base > app.txt && git add . && git commit -q -m "release 1.4"
git branch release-1.4
echo new > feature.txt && git add . && git commit -q -m "add feature"
echo patch > fix.txt && git add . && git commit -q -m "fix login crash"
fix=$(git rev-parse HEAD)
git switch -q release-1.4
git cherry-pick -x "$fix" > /dev/null
git log --format='%s'
ls
git log -1 --format='%b' | sed 's/commit [0-9a-f]*/commit <id>/'`,
      after: [{ md: "`-x` writes the original commit id into the message, so others can see where the fix came from." }],
    }),
    buildTask("g08", {
      level: "Advanced",
      title: "Find the commit that broke it",
      tags: ["bisect","debugging"],
      sources: [S.gitBisect],
      why: "Git halves the list each time, so 1,000 commits need about 10 tests. Many candidates have never used it, so it stands out.",
      mistake: ["Using a test that matches too much.", `\`grep -q ok\` also finds the "ok" inside "broken", so Git would blame the wrong commit. \`-x\` matches the whole line. Try your test on one good and one bad commit first.`],
      task: "Eight commits, and one of them broke the app. Let Git find it with a test command.",
      code: `git init -q -b main demo && cd demo
for i in 1 2 3 4 5 6 7 8; do
  if [ "$i" -ge 6 ]; then echo broken > app.txt; else echo ok > app.txt; fi
  echo "$i" > version.txt
  git add . && git commit -q -m "change $i"
done
first=$(git rev-list --max-parents=0 HEAD)
git bisect start HEAD "$first" > /dev/null 2>&1
git bisect run grep -qx ok app.txt > /dev/null 2>&1
echo "first bad commit: $(git log -1 --format=%s refs/bisect/bad)"
git bisect reset > /dev/null 2>&1`,
      after: [{ md: `The command's exit code tells Git the answer: 0 is good, 125 means "skip this commit", and other codes from 1 to 127 are bad.` }],
    }),
    qa("g09", {
      level: "Intermediate",
      title: "How do you protect the main branch on GitHub?",
      tags: ["github","branch protection"],
      sources: [S.ghRules],
      volatile: true,
      v: checked("Read against the GitHub Docs page on rulesets. Which features you get can depend on the plan, so check your own."),
      answer: `Use a **ruleset** (or a branch protection rule) on \`main\`:

- changes come only through a pull request with at least one approval
- the required checks must pass: build, tests, scan
- force pushes and deleting the branch are blocked

Then add what the settings cannot do: small pull requests, a CODEOWNERS file, and no shared admin accounts.`,
    }),
    qa("g10", {
      level: "Scenario",
      title: "A password was pushed to GitHub. What do you do?",
      tags: ["secrets","incident"],
      sources: [S.ghPush],
      volatile: true,
      v: checked("Push protection was read in the GitHub Docs; the order of the steps is general practice."),
      answer: `1. **Change the password or revoke the key now.** Treat it as known to others from the moment it was pushed.
2. Check the access logs for use you do not recognise, and tell the security team.
3. Only then clean the history, if the policy asks for it. Copies can live on in clones and forks, so cleaning alone is never the fix.
4. Stop it from happening again: turn on secret scanning with push protection, add a local scan before commits, and move secrets to a secret store.

Most candidates start with step 3. Starting with step 1 is what the interviewer wants to hear.`,
    }),
  ],
};
