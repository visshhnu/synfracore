// Senior DevOps & Platform Engineer Interview Mastery (PREP19, 2027-01-02):
// the workbook for 8-15 years of experience. It trains the three places
// senior candidates most often fail (live coding, design rounds, resume deep
// dives) and the gap between a job description and the questions asked.
// Generic: no real employer, client or person; fictional companies only.
// 30 Python tasks, 8 Python "read this code" tasks and the Mock B task run
// with pytest (re-run when PREP_SP_PYTHON has the recorded pytest); 15 shell
// tasks and 2 shell read-code tasks were recorded on Linux and re-run on
// Linux (the CI build) by scripts/test-prep-senior-platform.mjs. OpenShift
// labs are reviewed against the 4.18 docs, not executed. Design numbers come
// from design-fixture.ts. Tool basics live in the DevOps, K8s & OpenShift,
// Cloud and SRE workbooks. Section and item ids are stored in
// lesson_progress: never rename them.
import type { PrepWorkbook } from "../types";
import { oneHourPlan } from "./one-hour-plan";
import { doubts } from "./doubts";
import { seniorLoop } from "./senior-loop";
import { howToSpeak } from "./how-to-speak";
import { codingPython } from "./coding-python";
import { codingPythonAdvanced } from "./coding-python-advanced";
import { codingBash } from "./coding-bash";
import { readCode } from "./read-code";
import { design } from "./design";
import { resume } from "./resume";
import { openshiftLabs } from "./openshift-labs";
import { cloudMapping } from "./cloud-mapping";
import { aiOps } from "./ai-ops";
import { behavioural } from "./behavioural";
import { jobSearch } from "./job-search";
import { fullLoop } from "./full-loop";
import { sixWeekPlan } from "./six-week-plan";

export const seniorPlatform: PrepWorkbook = {
  slug: "senior-platform",
  title: "Senior DevOps & Platform Engineer Interview Mastery",
  tagline: "Live coding, design rounds and resume deep dives for 8 to 15 years of experience.",
  summary: "For senior DevOps, platform and OpenShift engineers (about 8 to 15 years): the senior loop decoded, with a job-description-versus-questions decoder; how to speak, from weak to strong answers; 30 timed Python tasks with hint ladders and tests; 15 shell one-liners with their edge cases; 10 read-this-code bugs shown failing and fixed; a six-step design method with a scoring rubric, 15 platform scenarios and 8 push-back drills; 20 resume claims and how interviewers probe them; 14 OpenShift break-and-fix labs on the free Developer Sandbox; Azure, AWS and OpenShift mapping; AI-assisted operations; 12 STAR answers; the job search; a 40-question mock test, a full-loop mock and a 6-week plan for rotation shifts.",
  banner: "Generic on purpose: every company and scenario is fictional, and nothing here names a real employer, client or person. The Python tasks and read-this-code files ran with pytest and the shell tasks ran on Linux: the outputs shown are the stored runs, checked on every build. The OpenShift labs were reviewed against the OpenShift 4.18 docs, not run here: their outputs are marked \"Example output\". Design, resume and behavioural answers are coaching, scored against the rubric on the page. No Docker, no paid service.",
  color: "#0F766E",
  domains: ["Tech"],
  roles: ["Senior DevOps Engineer", "Platform Engineer", "OpenShift Platform Engineer"],
  level: "Advanced", // the level to START at (hub filter)
  links: [
    { label: "Senior Platform Engineer roadmap", href: "/roadmaps/senior-platform-engineer" },
    { label: "DevOps workbook (tool basics)", href: "/prep/devops" },
    { label: "Kubernetes & OpenShift workbook", href: "/prep/k8s-openshift" },
    { label: "Cloud workbook", href: "/prep/cloud" },
    { label: "SRE workbook", href: "/prep/sre" },
    { label: "AI-DevOps workbook", href: "/prep/ai-devops" },
    { label: "OpenShift lessons", href: "/academies/devops/openshift" },
    { label: "Platform Engineer roadmap", href: "/roadmaps/platform-engineer" },
    { label: "Free resume builder", href: "/resume-builder" },
  ],
  mockTest: { setSlug: "prep-senior-platform-mock", title: "Mock A: 40 questions across platform design, delivery, OpenShift and senior judgment" },
  downloads: [
    { file: "README.md", bytes: 1235, use: "How to run the starters, the shell tasks and the read-this-code files" },
    { file: "py/fl01.py", bytes: 1551, use: "Mock B coding task: starter with the tests" },
    { file: "py/py01.py", bytes: 1141, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py02.py", bytes: 986, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py03.py", bytes: 965, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py04.py", bytes: 788, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py05.py", bytes: 928, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py06.py", bytes: 1166, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py07.py", bytes: 1109, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py08.py", bytes: 1312, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py09.py", bytes: 1105, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py10.py", bytes: 749, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py11.py", bytes: 1714, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py12.py", bytes: 1011, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py13.py", bytes: 1029, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py14.py", bytes: 928, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py15.py", bytes: 1008, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py16.py", bytes: 1114, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py17.py", bytes: 1239, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py18.py", bytes: 971, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py19.py", bytes: 999, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py20.py", bytes: 755, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py21.py", bytes: 1342, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py22.py", bytes: 720, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py23.py", bytes: 703, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py24.py", bytes: 765, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py25.py", bytes: 1244, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py26.py", bytes: 981, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py27.py", bytes: 1206, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py28.py", bytes: 772, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py29.py", bytes: 941, use: "Python task starter: empty function bodies, the same tests" },
    { file: "py/py30.py", bytes: 1493, use: "Python task starter: empty function bodies, the same tests" },
    { file: "read-code/rc01.sh", bytes: 579, use: "Read this code: buggy version, fix and tests" },
    { file: "read-code/rc02.sh", bytes: 509, use: "Read this code: buggy version, fix and tests" },
    { file: "read-code/rc03.py", bytes: 1865, use: "Read this code: buggy version, fix and tests" },
    { file: "read-code/rc04.py", bytes: 1483, use: "Read this code: buggy version, fix and tests" },
    { file: "read-code/rc05.py", bytes: 1501, use: "Read this code: buggy version, fix and tests" },
    { file: "read-code/rc06.py", bytes: 865, use: "Read this code: buggy version, fix and tests" },
    { file: "read-code/rc07.py", bytes: 1106, use: "Read this code: buggy version, fix and tests" },
    { file: "read-code/rc08.py", bytes: 1503, use: "Read this code: buggy version, fix and tests" },
    { file: "read-code/rc09.py", bytes: 1488, use: "Read this code: buggy version, fix and tests" },
    { file: "read-code/rc10.py", bytes: 1531, use: "Read this code: buggy version, fix and tests" },
    { file: "sh/sh01.sh", bytes: 615, use: "Shell task starter: the data, and a space for your answer" },
    { file: "sh/sh02.sh", bytes: 320, use: "Shell task starter: the data, and a space for your answer" },
    { file: "sh/sh03.sh", bytes: 300, use: "Shell task starter: the data, and a space for your answer" },
    { file: "sh/sh04.sh", bytes: 336, use: "Shell task starter: the data, and a space for your answer" },
    { file: "sh/sh05.sh", bytes: 491, use: "Shell task starter: the data, and a space for your answer" },
    { file: "sh/sh06.sh", bytes: 316, use: "Shell task starter: the data, and a space for your answer" },
    { file: "sh/sh07.sh", bytes: 497, use: "Shell task starter: the data, and a space for your answer" },
    { file: "sh/sh08.sh", bytes: 475, use: "Shell task starter: the data, and a space for your answer" },
    { file: "sh/sh09.sh", bytes: 369, use: "Shell task starter: the data, and a space for your answer" },
    { file: "sh/sh10.sh", bytes: 304, use: "Shell task starter: the data, and a space for your answer" },
    { file: "sh/sh11.sh", bytes: 515, use: "Shell task starter: the data, and a space for your answer" },
    { file: "sh/sh12.sh", bytes: 287, use: "Shell task starter: the data, and a space for your answer" },
    { file: "sh/sh13.sh", bytes: 291, use: "Shell task starter: the data, and a space for your answer" },
    { file: "sh/sh14.sh", bytes: 280, use: "Shell task starter: the data, and a space for your answer" },
    { file: "sh/sh15.sh", bytes: 513, use: "Shell task starter: the data, and a space for your answer" },
  ],
  // Parts, each lighter than the homepage (page weight = Worker CPU).
  printParts: [
    { slug: "loop", title: "Part 1: Plan, doubts, the senior loop and how to speak", sections: ["one-hour-plan", "doubts", "senior-loop", "how-to-speak"] },
    { slug: "python", title: "Part 2: Python coding, tasks 1–15", sections: ["coding-python"] },
    { slug: "python-advanced", title: "Part 3: Python coding, tasks 16–30", sections: ["coding-python-advanced"] },
    { slug: "shell", title: "Part 4: Shell one-liners", sections: ["coding-bash"] },
    { slug: "review", title: "Part 5: Read this code", sections: ["read-code"] },
    { slug: "design", title: "Part 6: Design rounds", sections: ["design"] },
    { slug: "resume-behavioural", title: "Part 7: Resume deep dive and behavioural", sections: ["resume", "behavioural"] },
    { slug: "labs", title: "Part 8: OpenShift labs", sections: ["openshift-labs"] },
    { slug: "mapping-ai-search", title: "Part 9: Cloud mapping, AI-assisted ops, job search, Mock B and the plan", sections: ["cloud-mapping", "ai-ops", "job-search", "full-loop", "six-week-plan"] },
  ],
  sections: [
    oneHourPlan, doubts, seniorLoop, howToSpeak, codingPython, codingPythonAdvanced, codingBash, readCode, design, resume,
    openshiftLabs, cloudMapping, aiOps, behavioural, jobSearch, fullLoop, sixWeekPlan,
  ],
};
