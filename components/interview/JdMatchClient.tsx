"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Settings2, Sparkles } from "lucide-react";
import type { InterviewQuestion, Level } from "@/lib/data/interview-bank/types";
import type { SkillMatch } from "@/lib/interview/jdMatch";
import SessionRunner from "./SessionRunner";

type Step = "input" | "analysis" | "session";

const LEVEL_LABELS: Record<Level, string> = { fresher: "Fresher", mid: "Mid-Level", senior: "Senior" };
const LEVEL_ORDER: Level[] = ["fresher", "mid", "senior"];
const MAX_JD_LENGTH = 20000;

// An original sample — no real company name, no copied job posting text.
// Deliberately a mid-level DevOps role so the "3-6 years" branch of
// inferLevel has something realistic to detect in the default sample.
const SAMPLE_JD = `DevOps Engineer

We're looking for a DevOps Engineer with 4+ years of experience to join our platform team.

Responsibilities:
- Manage and scale our Kubernetes clusters running production workloads
- Build and maintain CI/CD pipelines for over a dozen services
- Write and review Terraform modules for our AWS infrastructure
- Own monitoring and alerting using Prometheus and Grafana
- Participate in an on-call rotation and lead incident response for production issues
- Collaborate with the platform engineering team on GitOps workflows using ArgoCD

Requirements:
- Strong Linux fundamentals and shell scripting
- Hands-on experience with Docker and container orchestration
- Comfortable writing Ansible playbooks for configuration management
- Solid Git workflow experience, including code review
- Experience with at least one major cloud provider (AWS, Azure, or GCP)
- Clear written communication for documenting runbooks and incident postmortems

Nice to have:
- Experience with SLOs and error budgets
- Exposure to using AI coding assistants responsibly in a production codebase`;

// A fresh seed generated only here, inside an event handler, never at
// render time — keeps the component's render output deterministic for a
// given state, with randomness confined to the moment a button is
// actually clicked (see CLAUDE.md-equivalent discipline in
// PracticeClient.tsx's shuffle()).
function freshSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}

function skillQuestionCount(skill: SkillMatch["skill"], allQuestions: InterviewQuestion[]): number {
  return allQuestions.filter((q) => skill.targets.some((t) => t.role === q.role && t.topic === q.topic)).length;
}

export default function JdMatchClient() {
  const [jd, setJd] = useState("");
  const [step, setStep] = useState<Step>("input");
  const [loading, setLoading] = useState(false);
  const [allQuestions, setAllQuestions] = useState<InterviewQuestion[] | null>(null);
  const [jdMatchMod, setJdMatchMod] = useState<typeof import("@/lib/interview/jdMatch") | null>(null);
  const [detected, setDetected] = useState<SkillMatch[]>([]);
  const [inferredLevel, setInferredLevel] = useState<{ level: Level; reason: string }>({ level: "mid", reason: "" });
  const [levelOverride, setLevelOverride] = useState<Level | null>(null);
  const [includeHr, setIncludeHr] = useState(true);
  const [session, setSession] = useState<InterviewQuestion[]>([]);

  const effectiveLevel = levelOverride ?? inferredLevel.level;

  // Dynamic import() only, and only from inside this click handler — the
  // 500-question bank and the skills dictionary never load as part of the
  // page's own first-load JS, matching CLAUDE.md's edge-hosting posture
  // and this task's explicit "no network calls, nothing at page load" bar.
  async function handleAnalyze() {
    if (jd.trim().length === 0) return;
    setLoading(true);
    try {
      const [{ interviewRoles }, matchMod] = await Promise.all([
        import("@/lib/data/interview-bank"),
        import("@/lib/interview/jdMatch"),
      ]);
      const questions = Object.values(interviewRoles).flatMap((r) => r.questions);
      setAllQuestions(questions);
      setJdMatchMod(matchMod);
      setDetected(matchMod.detectSkills(jd));
      setInferredLevel(matchMod.inferLevel(jd));
      setLevelOverride(null);
      setStep("analysis");
    } finally {
      setLoading(false);
    }
  }

  function buildRun(seed: number): InterviewQuestion[] {
    if (!jdMatchMod || !allQuestions) return [];
    return jdMatchMod.buildSession(jd, allQuestions, { level: effectiveLevel, includeHr, seed });
  }

  function handleStartSession() {
    setSession(buildRun(freshSeed()));
    setStep("session");
  }

  const detectedCovered = detected.filter((d) => d.skill.targets.length > 0);
  const detectedUncovered = detected.filter((d) => d.skill.targets.length === 0);
  const tooFewSkills = detectedCovered.length < 2;

  // A fixed-seed preview, not a real run — buildSession is fully
  // deterministic given a seed, so calling it here during render just to
  // show "how many" before the user commits is safe; the real session
  // (built with a fresh, click-time-only seed) is what actually gets
  // played in handleStartSession.
  const previewCount =
    jdMatchMod && allQuestions && !tooFewSkills
      ? jdMatchMod.buildSession(jd, allQuestions, { level: effectiveLevel, includeHr, seed: 0 }).length
      : 0;

  const cardStyle: CSSProperties = { background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "14px", padding: "20px" };
  const btnPrimary: CSSProperties = { display: "inline-flex", alignItems: "center", gap: "8px", background: "linear-gradient(135deg, #3B82F6, #8B5CF6)", color: "#fff", padding: "12px 22px", borderRadius: "10px", fontSize: "14px", fontWeight: 700, border: "none", cursor: "pointer" };
  const btnSecondary: CSSProperties = { display: "inline-flex", alignItems: "center", gap: "8px", background: "var(--bg-2)", color: "var(--text-2)", padding: "12px 22px", borderRadius: "10px", fontSize: "14px", fontWeight: 700, border: "1px solid var(--border)", cursor: "pointer" };
  const chipStyle = (muted: boolean): CSSProperties => ({
    display: "inline-flex", alignItems: "center", gap: "6px", padding: "6px 12px", borderRadius: "20px", fontSize: "13px", fontWeight: 600,
    background: muted ? "var(--bg-2)" : "rgba(59,130,246,0.1)",
    color: muted ? "var(--text-4)" : "#3B82F6",
    border: muted ? "1px solid var(--border)" : "1px solid rgba(59,130,246,0.25)",
  });

  if (step === "session") {
    return (
      <SessionRunner
        session={session}
        breadcrumb={
          <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "24px", display: "flex", gap: "6px" }}>
            <Link href="/" style={{ color: "var(--text-4)", textDecoration: "none" }}>Home</Link>›
            <Link href="/interview" style={{ color: "var(--text-4)", textDecoration: "none" }}>Interview</Link>›
            <span style={{ color: "var(--text-2)" }}>JD Match</span>
          </nav>
        }
        heading="Mock Interview: Matched to Your JD"
        scoreMeta={() => <>{session.length} questions · {LEVEL_LABELS[effectiveLevel]} · matched to your job description</>}
        shareText={(pct) => `I scored ${pct}% on a SynfraCore mock interview matched to a real job description. Try it: https://synfracore.com/interview/jd-match`}
        onRestart={() => buildRun(freshSeed())}
        secondaryAction={{ label: "Back to analysis", icon: <Settings2 size={14} />, onClick: () => setStep("analysis") }}
      />
    );
  }

  return (
    <div style={{ maxWidth: "720px", margin: "0 auto", padding: "56px 24px" }}>
      <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "24px", display: "flex", gap: "6px" }}>
        <Link href="/" style={{ color: "var(--text-4)", textDecoration: "none" }}>Home</Link>›
        <Link href="/interview" style={{ color: "var(--text-4)", textDecoration: "none" }}>Interview</Link>›
        <span style={{ color: "var(--text-2)" }}>JD Match</span>
      </nav>

      <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(26px,4vw,38px)", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: "12px" }}>
        Match a Mock Interview to a Job Description
      </h1>
      <p style={{ color: "var(--text-4)", fontSize: "15px", lineHeight: 1.7, marginBottom: "24px" }}>
        Paste a real job description below. We detect the skills it&apos;s asking for, infer the level, and build a 10-question mock interview from them.
      </p>

      {step === "input" && (
        <div>
          <textarea
            value={jd}
            onChange={(e) => setJd(e.target.value.slice(0, MAX_JD_LENGTH))}
            maxLength={MAX_JD_LENGTH}
            placeholder="Paste a job description here…"
            rows={14}
            style={{
              width: "100%", resize: "vertical", background: "var(--bg-1)", border: "1px solid var(--border)",
              borderRadius: "12px", padding: "16px", fontSize: "14px", lineHeight: 1.6, color: "var(--text-1)",
              fontFamily: "inherit", marginBottom: "10px",
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <span style={{ fontSize: "12px", color: "var(--text-4)" }}>{jd.length.toLocaleString()} / {MAX_JD_LENGTH.toLocaleString()} characters</span>
            <button type="button" style={btnSecondary} onClick={() => setJd(SAMPLE_JD)}>
              Try a sample JD
            </button>
          </div>

          <div style={{ ...cardStyle, marginBottom: "24px", fontSize: "13px", color: "var(--text-3)", lineHeight: 1.6 }}>
            Your job description stays in your browser — it is never uploaded or stored. Nothing here makes a network request.
          </div>

          <button type="button" style={btnPrimary} onClick={handleAnalyze} disabled={jd.trim().length === 0 || loading}>
            {loading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
            {loading ? "Analyzing…" : "Analyze"}
          </button>
        </div>
      )}

      {step === "analysis" && (
        <div>
          <div style={{ ...cardStyle, marginBottom: "20px" }}>
            <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--text-1)", marginBottom: "12px" }}>Detected skills</div>
            {detectedCovered.length === 0 ? (
              <p style={{ color: "var(--text-4)", fontSize: "13px" }}>No recognizable technical skills were detected in this text.</p>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {detectedCovered.map((d) => (
                  <span key={d.skill.id} style={chipStyle(false)}>
                    {d.skill.label} · {skillQuestionCount(d.skill, allQuestions ?? [])} questions
                  </span>
                ))}
              </div>
            )}
            {detectedUncovered.length > 0 && (
              <div style={{ marginTop: "14px" }}>
                <div style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "8px" }}>Recognized, but not covered yet:</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {detectedUncovered.map((d) => (
                    <span key={d.skill.id} style={chipStyle(true)}>{d.skill.label}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {tooFewSkills ? (
            <div style={{ ...cardStyle, marginBottom: "24px" }}>
              <p style={{ color: "var(--text-3)", fontSize: "14px", lineHeight: 1.7, marginBottom: "16px" }}>
                We only recognized {detectedCovered.length} {detectedCovered.length === 1 ? "skill" : "skills"} with real questions behind {detectedCovered.length === 1 ? "it" : "them"} in this text — not enough to build a well-matched 10-question session. This can happen with a very short or very generic job description.
              </p>
              <Link href="/interview" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "#3B82F6", fontSize: "14px", fontWeight: 700, textDecoration: "none" }}>
                Browse roles directly instead <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <>
              <div style={{ ...cardStyle, marginBottom: "20px" }}>
                <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--text-1)", marginBottom: "8px" }}>Inferred level</div>
                <p style={{ color: "var(--text-4)", fontSize: "13px", marginBottom: "12px" }}>{inferredLevel.reason}</p>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {LEVEL_ORDER.map((level) => {
                    const selected = effectiveLevel === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setLevelOverride(level)}
                        aria-pressed={selected}
                        style={{
                          padding: "8px 16px", borderRadius: "8px", fontSize: "13px", fontWeight: 700, cursor: "pointer",
                          border: selected ? "1px solid #3B82F6" : "1px solid var(--border)",
                          background: selected ? "rgba(59,130,246,0.08)" : "var(--bg-2)",
                          color: selected ? "#3B82F6" : "var(--text-3)",
                        }}
                      >
                        {LEVEL_LABELS[level]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ ...cardStyle, marginBottom: "24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--text-1)" }}>Include an HR question</div>
                  <div style={{ fontSize: "12px", color: "var(--text-4)" }}>One behavioral question, same as a real interview loop</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={includeHr}
                  onClick={() => setIncludeHr((v) => !v)}
                  style={{
                    width: "44px", height: "26px", borderRadius: "13px", border: "none", cursor: "pointer", position: "relative",
                    background: includeHr ? "#3B82F6" : "var(--bg-2)", flexShrink: 0,
                  }}
                >
                  <span style={{ position: "absolute", top: "3px", left: includeHr ? "22px" : "3px", width: "20px", height: "20px", borderRadius: "50%", background: "#fff", transition: "left 0.15s" }} />
                </button>
              </div>

              <button type="button" style={btnPrimary} onClick={handleStartSession} disabled={previewCount === 0}>
                <Sparkles size={15} /> Start {previewCount} matched question{previewCount === 1 ? "" : "s"} <ArrowRight size={14} />
              </button>
              {previewCount > 0 && previewCount < 10 && (
                <p style={{ color: "var(--text-4)", fontSize: "12px", marginTop: "10px" }}>
                  Only {previewCount} real question{previewCount === 1 ? "" : "s"} matched the skills detected at this level — shorter than the usual 10, never padded with anything unrelated.
                </p>
              )}
            </>
          )}

          <div style={{ marginTop: "20px" }}>
            <button type="button" style={{ ...btnSecondary, background: "transparent", border: "none", padding: "0" }} onClick={() => setStep("input")}>
              ← Edit job description
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
