// Senior platform workbook: how senior loops usually run. Every description
// is "a common pattern"; no company's process is named (owner rule: only
// from an official careers page or a named, dated source).
import type { PrepSection } from "../types";
import { L, note, qa } from "./sources";

const T = ["interview-loop"];

export const seniorLoop: PrepSection = {
  slug: "senior-loop",
  title: "The senior loop, decoded",
  intro: "What a senior platform loop usually looks like, how it is scored, how to read a job description against the questions you will really get, and the red flags on both sides of the table. These are common patterns seen across many companies; any one company can differ, so ask the recruiter for your rounds in writing.",
  items: [
    note("lp01", { level: "Basic", title: "The rounds, as a common pattern", tags: [...T, "rounds"],
      body: [
        { table: { columns: ["Round", "What it tests", "Where to practise"], rows: [
          ["Recruiter screen", "Fit, notice period, pay range, location", L("job-search", "Job search")],
          ["Technical screen", "A short coding or shell task, or rapid tool questions", `${L("coding-python", "Python")}, ${L("coding-bash", "Bash")}`],
          ["Coding (live)", "Writing working code under a timer, talking as you go", L("coding-python", "Python coding")],
          ["Design", "A platform or reliability design in the time given", L("design", "Design rounds")],
          ["Deep dive on your past work", "Whether your resume is true and whether you understood what you did", L("resume", "Resume deep dive")],
          ["Hiring manager / behavioural", "Ownership, conflict, influence, judgment", L("behavioural", "Behavioural")],
        ] } },
        { md: "Some loops merge rounds (coding inside the deep dive) or add a review round (\"read this code\"). Fewer rounds does not mean easier: each one weighs more." },
      ] }),
    note("lp02", { level: "Intermediate", title: "How senior rounds are usually scored", tags: [...T, "scoring"],
      body: [
        { md: "Interviewers at senior level usually write down signals, not a single score: did the candidate ask before solving, reach a working result, handle push-back, show ownership, and stay honest about limits? A panel then compares notes." },
        { md: "Three practical effects: (1) a correct answer reached silently scores lower than a slightly rougher one explained well; (2) \"I don't know, here is how I would find out\" is scored as a positive signal, while bluffing is a strong negative; (3) one strong round rarely rescues a clear miss in coding or honesty." },
      ] }),
    note("lp03", { level: "Intermediate", title: "The decoder: \"JD says X, they ask Y\"", tags: [...T, "job-description"],
      body: [
        { md: "Job descriptions list tools; interviews test judgment behind them. Use this table to turn each line into the question you should prepare." },
        { table: { columns: ["The JD says", "They often ask", "Prepare"], rows: [
          ["\"Expert in Kubernetes/OpenShift\"", "A pod will not start: talk me through it", L("openshift-labs", "Labs ol02–ol15")],
          ["\"Strong scripting (Python/Bash)\"", "Live: parse this log, call this API with retries", L("coding-python", "py01, py11")],
          ["\"Design scalable platforms\"", "Design an internal platform for many teams", L("design", "ds08")],
          ["\"CI/CD at scale\"", "Builds are slow: how do you find out why?", L("design", "ds09")],
          ["\"GitOps (Argo CD)\"", "What happens when Argo CD is down? How do you promote?", L("design", "ds10, ds25")],
          ["\"Terraform, IaC\"", "State layout for many accounts; a plan wants to delete the database", `${L("design", "ds11")}, ${L("coding-python-advanced", "py30")}`],
          ["\"Observability\"", "What pages a human, and what does it cost?", L("design", "ds13")],
          ["\"Security-minded\"", "Where do secrets live? What may a pod run as?", `${L("design", "ds12")}, ${L("openshift-labs", "ol08")}`],
          ["\"Cost optimisation\"", "Requested versus used CPU: what do you change first?", L("design", "ds19")],
          ["\"Leadership\"", "Tell me about a time you disagreed with a senior decision", L("behavioural", "bh04")],
          ["\"AI/automation\"", "What would you let an AI agent do in production?", L("ai-ops", "ai05")],
        ] } },
      ] }),
    qa("lp04", { level: "Intermediate", title: "Red flags interviewers note about senior candidates", tags: [...T, "red-flags"],
      answer: "- Cannot name what *they* did, only \"we\".\n- Numbers they cannot explain (\"99.99%\": measured how, over what?).\n- Silent coding, then a finished answer with no reasoning.\n- Design that starts with a tool list and never asks a question.\n- Blames a previous team or employer.\n- Claims every tool in the job description.\n- Cannot say what they would do differently on their own best project.\n\nEach one is fixed by a habit in this workbook: sp05, rs01, the six design steps, and bh10." }),
    qa("lp05", { level: "Intermediate", title: "Red flags on the company side", tags: [...T, "red-flags"],
      answer: "- No one can describe the rounds or who the role reports to.\n- The on-call load, team size or budget is vague after you ask twice.\n- A take-home that is really unpaid production work (their own system, no time limit).\n- Pressure to accept within hours.\n- Any request for money: for training, a \"placement fee\", equipment, or to be put through to the interview. Legitimate employers do not charge candidates; treat it as fraud and stop (js07).\n\nAsking about on-call and team size is normal at senior level; a good company answers." }),
    qa("lp06", { level: "Basic", title: "The recruiter screen: what to have ready", tags: [...T, "screen"],
      answer: "Five things, in one or two sentences each: your current scope (team size, systems, on-call), why you are looking, your notice period, your location and visa position, and your expected range (see js06). Ask for the rounds, their length and the interviewers' roles, and whether coding is in a shared editor or on your machine. Write it down: you will prepare for each round separately." }),
    qa("lp07", { level: "Intermediate", title: "The hiring-manager round: what they are really checking", tags: [...T, "hiring-manager"],
      answer: "Whether you will own problems without being told, work well with the team they already have, and fit the role's real shape (more building or more operating, more people or more code). Prepare: two ownership stories (bh01, bh02), a clear answer to \"what do you want to do more of, and less of\", and questions about the first 90 days. A common mistake is treating it as a friendly chat: it often carries the most weight." }),
    qa("lp08", { level: "Advanced", title: "The cross-team or bar-raiser round", tags: [...T, "bar-raiser"],
      answer: "Some companies add an interviewer from outside the hiring team whose job is to keep the hiring bar consistent. Expect broader questions: how you decide, how you influence people you do not manage, how you learn. They probe for depth on one or two stories rather than covering many. Answer with fewer stories, told in more detail, including what went wrong." }),
    qa("lp09", { level: "Intermediate", title: "Take-home assignments: how to handle them", tags: [...T, "take-home"],
      answer: "Ask for the time budget and stick to it. Deliver something small that works, with tests, a README that says how to run it, what you chose not to do and what you would do next. Reviewers read the README first. If the task looks like real work on their production system, or has no time limit, ask about it politely: that is a fair question at senior level." }),
    qa("lp10", { level: "Basic", title: "After the loop: follow-up, feedback and silence", tags: [...T, "follow-up"],
      answer: "Send one short thank-you to the recruiter the same day, with one line on something you enjoyed discussing. If you hear nothing after the date they gave, one polite follow-up is fine. Ask for feedback; many companies will not give it, so do not take silence personally. Record every round in your tracker (js01) with what went well and the one question that surprised you: that list is your study plan for the next loop." }),
  ],
};
