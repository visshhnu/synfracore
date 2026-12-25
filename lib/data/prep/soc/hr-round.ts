// SOC workbook: the HR round.
import type { PrepSection } from "../types";
import { qa } from "./sources";

export const hrRound: PrepSection = {
  slug: "hr-round",
  title: "HR round",
  intro: "Eight questions from the HR or hiring-manager round, with answers shaped for a SOC role. Make each one yours: replace the example with something you really did.",
  items: [
    qa("h01", { level: "Basic", title: "Tell me about yourself.", tags: ["introduction"],
      answer: "Ninety seconds, in three parts. **Now:** \"I'm a <current role or graduate> moving into security operations.\" **Proof:** two concrete things: \"I've practised triage and investigation on log data: I traced an SSH brute force to a successful login and a new account, and built a UTC timeline from four log sources; I'm studying for <certification>.\" **Why this job:** \"I like finding the one event that matters in a lot of noise, and your SOC covers <their sector>.\" Stop there and let them ask." }),
    qa("h02", { level: "Basic", title: "Why security operations?", tags: ["motivation"],
      answer: "Give a real reason and a sign of commitment: \"I enjoy investigation: forming a theory from evidence and checking it. Defending is concrete: you see the alert, you act, and something bad doesn't happen. I've spent the last months on <labs, a certification, a home lab> because I wanted to be sure before applying.\" Avoid \"I want to be a hacker\": this is a defending role." }),
    qa("h03", { level: "Intermediate", title: "Tell me about a time you found a problem others missed.", tags: ["behavioural", "star"],
      answer: "Use STAR (situation, task, action, result) and keep the action part longest. Example shape: \"While reviewing <logs or data> I noticed <a small detail: a time-zone offset, a duplicated record, an account used at odd hours>. I checked it against <a second source>, confirmed it, told <owner> with the evidence, and <result with a number>.\" A non-security example is fine if the method is good: noticing, checking, communicating." }),
    qa("h04", { level: "Intermediate", title: "How do you handle pressure, for example a major incident at 3 a.m.?", tags: ["pressure"],
      answer: "Show a method, not bravado: \"I slow down to go fast: write down what I know and don't know, follow the playbook, and tell the incident lead early instead of trying to solve it alone. I keep notes with UTC times as I go, so the handover is clean.\" Add that you know your limits: escalating when unsure is part of the job." }),
    qa("h05", { level: "Basic", title: "Are you comfortable with shifts and on-call?", tags: ["shifts"],
      answer: "Answer honestly. If yes: \"Yes; I understand a SOC runs around the clock and I've thought about how I'd manage sleep and handovers.\" If you have limits, say them clearly now and ask what flexibility exists. Then ask about their pattern: rotation length, night allowance, handover process. Agreeing now and struggling later helps nobody." }),
    qa("h06", { level: "Intermediate", title: "Tell me about a mistake you made.", tags: ["behavioural"],
      answer: "Pick a real, moderate mistake, own it in one sentence, and spend most of the answer on what you did next and what changed: \"I closed a ticket on an assumption without checking the second source; it came back. I reopened it, told my lead, and now I never close without the evidence in the note.\" Security teams value people who report their mistakes fast: that is the culture behind blameless reviews." }),
    qa("h07", { level: "Basic", title: "Where do you see yourself in three years?", tags: ["career"],
      answer: "A believable path within the field: \"Solid in triage and investigation within the first year, then moving towards incident response or detection engineering: writing and tuning the rules I triage today. I'd like to earn <an analyst certification> on the way.\" Shows ambition that fits their team, not a plan to leave." }),
    qa("h08", { level: "Basic", title: "Do you have questions for us?", tags: ["questions"],
      answer: "Always ask two or three that show you understand the job: \"What does a typical shift look like, and how does handover work?\" \"Which SIEM and EDR do you use, and who writes and tunes the detections?\" \"How are new analysts trained in their first three months?\" \"What happened in your last post-incident review that changed how you work?\" Avoid salary in the first technical round unless they raise it." }),
  ],
};
