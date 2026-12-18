"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, FileText, FileUp, Sparkles, Upload, XCircle } from "lucide-react";
import { emptyResumeData, type ResumeData, type ResumeExperience, type ResumeEducation, type ResumeProject, type TemplateId } from "@/lib/resume-builder/types";
import { resumeSamples } from "@/lib/resume-builder/samples";
import { resumeToText, resumeToJson } from "@/lib/resume-builder/exportText";
import { buildPageHint } from "@/lib/resume-builder/pageEstimate";
import { TEMPLATE_LABELS } from "@/lib/resume-builder/templateConfig";
import type { ParseResult } from "@/lib/resume-builder/parsePaste";
import type { JdMatchReport } from "@/lib/resume-builder/jdMatch";
import ResumeTemplate from "./ResumeTemplate";
import PrintException from "@/components/print/PrintException";

type MoveTarget = "header-title" | "header-location" | "summary" | "skills" | "experience" | "education" | "certifications" | "languages" | "discard";

const MOVE_TARGET_LABELS: Record<MoveTarget, string> = {
  "header-title": "Header: Title",
  "header-location": "Header: Location",
  summary: "Summary",
  skills: "Skills",
  experience: "Experience",
  education: "Education",
  certifications: "Certifications",
  languages: "Languages",
  discard: "Discard",
};

const STORAGE_KEY = "synfracore-resume-builder-v1";

function safeLoad(): ResumeData | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ResumeData;
  } catch {
    return null;
  }
}

function safeSave(data: ResumeData) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Private-mode/storage-disabled browsers — autosave just silently
    // doesn't persist; the builder still works for the current session.
  }
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const inputStyle: React.CSSProperties = {
  width: "100%", background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "8px",
  padding: "8px 10px", fontSize: "13px", color: "var(--text-1)", fontFamily: "inherit",
};
const labelStyle: React.CSSProperties = { fontSize: "11px", fontWeight: 700, color: "var(--text-4)", textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: "4px", display: "block" };
const cardStyle: React.CSSProperties = { background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "14px", padding: "18px 20px", marginBottom: "16px" };
const btnPrimary: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: "6px", background: "linear-gradient(135deg, #3B82F6, #8B5CF6)", color: "#fff", padding: "9px 16px", borderRadius: "8px", fontSize: "13px", fontWeight: 700, border: "none", cursor: "pointer" };
const btnSecondary: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: "6px", background: "var(--bg-2)", border: "1px solid var(--border)", color: "var(--text-1)", padding: "9px 16px", borderRadius: "8px", fontSize: "13px", fontWeight: 700, cursor: "pointer" };

// One Unsorted line, with its own pending target (and, for "Experience",
// which entry to attach it to as a new bullet) — a single click only
// moves a LAST-CHOSEN target, so a two-step choice (target, then entry)
// needs its own local state per row rather than firing on the first
// select's onChange.
function UnsortedRow({ line, experience, onResolve }: { line: string; experience: ResumeExperience[]; onResolve: (target: MoveTarget, experienceEntryId?: string) => void }) {
  const [target, setTarget] = useState<MoveTarget>("discard");
  const [entryId, setEntryId] = useState(experience[0]?.id ?? "");

  return (
    <div style={{ background: "var(--bg-2)", borderRadius: "8px", padding: "8px 10px" }}>
      <div style={{ fontSize: "13px", marginBottom: "6px" }}>{line}</div>
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
        <select value={target} onChange={(e) => setTarget(e.target.value as MoveTarget)} style={{ ...inputStyle, width: "auto", padding: "4px 8px", fontSize: "11px" }}>
          {(Object.keys(MOVE_TARGET_LABELS) as MoveTarget[]).map((t) => (
            <option key={t} value={t}>{MOVE_TARGET_LABELS[t]}</option>
          ))}
        </select>
        {target === "experience" && experience.length > 0 && (
          <select value={entryId} onChange={(e) => setEntryId(e.target.value)} style={{ ...inputStyle, width: "auto", padding: "4px 8px", fontSize: "11px" }}>
            {experience.map((e) => (
              <option key={e.id} value={e.id}>{e.role || "(untitled entry)"}</option>
            ))}
          </select>
        )}
        <button
          type="button"
          onClick={() => onResolve(target, target === "experience" ? entryId : undefined)}
          disabled={target === "experience" && experience.length === 0}
          style={{ ...btnSecondary, padding: "4px 10px", fontSize: "11px", color: target === "discard" ? "#EF4444" : undefined }}
        >
          Move
        </button>
      </div>
    </div>
  );
}

export default function ResumeBuilderClient() {
  const [data, setData] = useState<ResumeData>(emptyResumeData());
  const [template, setTemplate] = useState<TemplateId>("experienced");
  const [pasteText, setPasteText] = useState("");
  const [parseSummary, setParseSummary] = useState<ParseResult["sectionCounts"] | null>(null);
  const [declarationDropped, setDeclarationDropped] = useState(false);
  const [yearsConflict, setYearsConflict] = useState<ParseResult["experienceYearsConflict"]>(null);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [jdText, setJdText] = useState("");
  const [jdReport, setJdReport] = useState<JdMatchReport | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmingClear, setConfirmingClear] = useState(false);
  const loaded = useRef(false);

  // Restore autosaved state once on mount, then persist on every change
  // after that — both wrapped in try/catch since localStorage can throw or
  // be unavailable (private mode, storage disabled).
  useEffect(() => {
    const restored = safeLoad();
    if (restored) setData(restored);
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    const id = window.setTimeout(() => safeSave(data), 400);
    return () => window.clearTimeout(id);
  }, [data]);

  function loadSample(sampleId: string) {
    const s = resumeSamples.find((x) => x.id === sampleId);
    if (s) setData(structuredClone(s.data));
  }

  async function applyParsedText(text: string) {
    const { parsePaste } = await import("@/lib/resume-builder/parsePaste");
    const result = parsePaste(text);
    // A re-upload or re-paste REPLACES the import state wholesale — it
    // does NOT merge with whatever was there before, including Unsorted.
    // Accumulating across imports was the previous bug: re-uploading the
    // same (or a lightly edited) file kept piling the same unsorted lines
    // up again on top of the old ones. Lines are also de-duplicated,
    // since the same stray line can legitimately reappear verbatim across
    // re-imports of a resume that didn't change much.
    const unsorted = [...new Set(result.data.unsorted)];
    setData({ ...result.data, unsorted });
    setParseSummary(result.sectionCounts);
    setDeclarationDropped(result.declarationDropped);
    setYearsConflict(result.experienceYearsConflict);
  }

  async function handleParsePaste() {
    if (!pasteText.trim()) return;
    setBusy("parsing");
    try {
      await applyParsedText(pasteText);
    } finally {
      setBusy(null);
    }
  }

  async function handleUploadFile(file: File) {
    setUploadMessage(null);
    setBusy("uploading");
    try {
      const { parseUploadedResume } = await import("@/lib/resume-builder/uploadParse");
      const result = await parseUploadedResume(file);
      if (result.kind === "text") {
        await applyParsedText(result.text);
        setPasteText(result.text);
      } else {
        setUploadMessage(result.message);
      }
    } finally {
      setBusy(null);
    }
  }

  function resolveUnsorted(index: number, target: MoveTarget, experienceEntryId?: string) {
    setData((prev) => {
      const line = prev.unsorted[index];
      const unsorted = prev.unsorted.filter((_, i) => i !== index);
      switch (target) {
        case "discard":
          return { ...prev, unsorted };
        case "header-title":
          return { ...prev, unsorted, title: line };
        case "header-location":
          return { ...prev, unsorted, location: line };
        case "summary":
          return { ...prev, unsorted, summary: prev.summary ? `${prev.summary} ${line}` : line };
        case "skills":
          return { ...prev, unsorted, skills: [...prev.skills, line] };
        case "certifications":
          return { ...prev, unsorted, certifications: [...prev.certifications, line] };
        case "languages": {
          const existing = prev.otherSections.find((s) => s.heading === "Languages");
          const otherSections = existing
            ? prev.otherSections.map((s) => (s.heading === "Languages" ? { ...s, items: [...s.items, line] } : s))
            : [...prev.otherSections, { heading: "Languages", items: [line] }];
          return { ...prev, unsorted, otherSections };
        }
        case "education": {
          if (prev.education.length === 0) {
            return { ...prev, unsorted, education: [{ id: `edu-${Date.now()}`, degree: line, institution: "", year: "", details: "" }] };
          }
          const [first, ...rest] = prev.education;
          return { ...prev, unsorted, education: [{ ...first, details: first.details ? `${first.details} ${line}` : line }, ...rest] };
        }
        case "experience": {
          if (!experienceEntryId || prev.experience.length === 0) return prev;
          return {
            ...prev,
            unsorted,
            experience: prev.experience.map((e) => (e.id === experienceEntryId ? { ...e, bullets: [...e.bullets, line] } : e)),
          };
        }
        default:
          return prev;
      }
    });
  }

  async function handleCheckJd() {
    if (!jdText.trim()) return;
    setBusy("jd");
    try {
      const { checkJdMatch } = await import("@/lib/resume-builder/jdMatch");
      setJdReport(checkJdMatch(jdText, resumeToText(data)));
    } finally {
      setBusy(null);
    }
  }

  function handleExportTxt() {
    downloadBlob(new Blob([resumeToText(data)], { type: "text/plain" }), "resume.txt");
  }

  function handleExportJson() {
    downloadBlob(new Blob([resumeToJson(data)], { type: "application/json" }), "resume.json");
  }

  async function handleExportDocx() {
    setBusy("docx");
    try {
      const { buildResumeDocxBlob } = await import("@/lib/resume-builder/exportDocx");
      const blob = await buildResumeDocxBlob(data, template);
      downloadBlob(blob, "resume.docx");
    } finally {
      setBusy(null);
    }
  }

  function handleExportPdf() {
    window.print();
  }

  function updateExperience(id: string, patch: Partial<ResumeExperience>) {
    setData((prev) => ({ ...prev, experience: prev.experience.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  }
  function updateEducation(id: string, patch: Partial<ResumeEducation>) {
    setData((prev) => ({ ...prev, education: prev.education.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  }
  function updateProject(id: string, patch: Partial<ResumeProject>) {
    setData((prev) => ({ ...prev, projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  }

  function handleClearAll() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Private-mode/storage-disabled browsers — nothing was persisted
      // anyway, so there's nothing to remove.
    }
    setData(emptyResumeData());
    setPasteText("");
    setParseSummary(null);
    setDeclarationDropped(false);
    setYearsConflict(null);
    setJdText("");
    setJdReport(null);
    setConfirmingClear(false);
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,480px)", gap: "24px", alignItems: "start" }}>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .resume-print-area, .resume-print-area * { visibility: visible; }
          .resume-print-area { position: absolute; left: 0; top: 0; width: 100%; }
        }
        @media (max-width: 900px) {
          .resume-builder-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
      {/* Lifts the site-wide print block for the resume only ("PDF (print)"). */}
      <PrintException scope=".resume-print-area" />

      <div className="resume-builder-grid" style={{ display: "contents" }}>
        <div>
          {/* Sample picker */}
          <div style={cardStyle}>
            <div style={labelStyle}>Start from a sample</div>
            <select onChange={(e) => e.target.value && loadSample(e.target.value)} defaultValue="" style={inputStyle}>
              <option value="" disabled>Choose a role sample…</option>
              {resumeSamples.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>

          {/* Upload old resume */}
          <div style={cardStyle}>
            <div style={labelStyle}>Upload old resume</div>
            <p style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "10px" }}>
              .docx or .pdf, up to 5 MB. Nothing is uploaded to a server — the file is read and parsed entirely in your browser.
            </p>
            <label style={{ ...btnSecondary, cursor: busy === "uploading" ? "default" : "pointer", opacity: busy === "uploading" ? 0.7 : 1 }}>
              <FileUp size={14} /> {busy === "uploading" ? "Reading file…" : "Choose file"}
              <input
                type="file"
                accept=".docx,.pdf,.doc"
                style={{ display: "none" }}
                disabled={busy === "uploading"}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUploadFile(file);
                  e.target.value = "";
                }}
              />
            </label>
            {uploadMessage && (
              <p style={{ fontSize: "12px", color: "#F59E0B", marginTop: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
                <AlertTriangle size={13} /> {uploadMessage}
              </p>
            )}
          </div>

          {/* Paste import */}
          <div style={cardStyle}>
            <div style={labelStyle}>Paste an existing resume</div>
            <textarea
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Paste your resume text here — sections like Experience, Education, and Skills are detected automatically."
              rows={6}
              style={{ ...inputStyle, resize: "vertical", marginBottom: "10px" }}
            />
            <button type="button" onClick={handleParsePaste} disabled={busy === "parsing"} style={btnPrimary}>
              <Upload size={14} /> {busy === "parsing" ? "Parsing…" : "Import & sort"}
            </button>
            {parseSummary && (
              <p style={{ fontSize: "12px", color: "var(--text-4)", marginTop: "10px" }}>
                Found: {parseSummary.experience} experience entr{parseSummary.experience === 1 ? "y" : "ies"}, {parseSummary.education} education entr{parseSummary.education === 1 ? "y" : "ies"}, {parseSummary.projects} project(s), {parseSummary.skills} skill(s), {parseSummary.certifications} certification(s).
                {data.unsorted.length > 0 && ` ${data.unsorted.length} line(s) need manual sorting below.`}
              </p>
            )}
            {declarationDropped && (
              <p style={{ fontSize: "12px", color: "#3B82F6", marginTop: "8px", display: "flex", alignItems: "flex-start", gap: "6px" }}>
                <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: "1px" }} />
                A Declaration section was found and left out — it&rsquo;s not needed for private-sector jobs.
              </p>
            )}
            {yearsConflict && (
              <p style={{ fontSize: "12px", color: "#F59E0B", marginTop: "8px", display: "flex", alignItems: "flex-start", gap: "6px" }}>
                <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: "1px" }} />
                Found a &ldquo;{yearsConflict.headerYears}+ Years Experience&rdquo; tag (dropped), but the summary says {yearsConflict.summaryYears} years — worth checking which is current.
              </p>
            )}
          </div>

          {/* Unsorted box */}
          {data.unsorted.length > 0 && (
            <div style={{ ...cardStyle, borderColor: "#F59E0B" }}>
              <div style={{ ...labelStyle, color: "#F59E0B", display: "flex", alignItems: "center", gap: "6px" }}>
                <AlertTriangle size={13} /> Unsorted ({data.unsorted.length})
              </div>
              <p style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "10px" }}>
                These lines couldn&rsquo;t be confidently placed into a section. Choose where each one belongs, or discard it.
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {data.unsorted.map((line, i) => (
                  <UnsortedRow key={`${i}-${line}`} line={line} experience={data.experience} onResolve={(target, experienceEntryId) => resolveUnsorted(i, target, experienceEntryId)} />
                ))}
              </div>
            </div>
          )}

          {/* Contact & summary */}
          <div style={cardStyle}>
            <div style={labelStyle}>Contact</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "8px" }}>
              <input style={inputStyle} placeholder="Full name" value={data.fullName} onChange={(e) => setData({ ...data, fullName: e.target.value })} />
              <input style={inputStyle} placeholder="Target title" value={data.title} onChange={(e) => setData({ ...data, title: e.target.value })} />
              <input style={inputStyle} placeholder="Phone" value={data.phone} onChange={(e) => setData({ ...data, phone: e.target.value })} />
              <input style={inputStyle} placeholder="Email" value={data.email} onChange={(e) => setData({ ...data, email: e.target.value })} />
              <input style={inputStyle} placeholder="LinkedIn" value={data.linkedin} onChange={(e) => setData({ ...data, linkedin: e.target.value })} />
              <input style={inputStyle} placeholder="GitHub" value={data.github} onChange={(e) => setData({ ...data, github: e.target.value })} />
              <input style={inputStyle} placeholder="Location" value={data.location} onChange={(e) => setData({ ...data, location: e.target.value })} />
            </div>
            <div style={labelStyle}>Summary</div>
            <textarea style={{ ...inputStyle, resize: "vertical" }} rows={3} value={data.summary} onChange={(e) => setData({ ...data, summary: e.target.value })} />
          </div>

          <div style={cardStyle}>
            <div style={labelStyle}>Skills (comma-separated)</div>
            <textarea
              style={{ ...inputStyle, resize: "vertical" }}
              rows={2}
              value={data.skills.join(", ")}
              onChange={(e) => setData({ ...data, skills: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
            />
          </div>

          <div style={cardStyle}>
            <div style={labelStyle}>Certifications (comma-separated)</div>
            <textarea
              style={{ ...inputStyle, resize: "vertical" }}
              rows={2}
              value={data.certifications.join(", ")}
              onChange={(e) => setData({ ...data, certifications: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
            />
          </div>

          {/* Experience */}
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <div style={labelStyle}>Experience</div>
              <button type="button" onClick={() => setData({ ...data, experience: [...data.experience, { id: `exp-${Date.now()}`, company: "", role: "", duration: "", bullets: [""] }] })} style={{ ...btnSecondary, padding: "4px 10px", fontSize: "12px" }}>+ Add</button>
            </div>
            {data.experience.map((e) => (
              <div key={e.id} style={{ background: "var(--bg-2)", borderRadius: "10px", padding: "10px", marginBottom: "10px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px", marginBottom: "6px" }}>
                  <input style={inputStyle} placeholder="Role" value={e.role} onChange={(ev) => updateExperience(e.id, { role: ev.target.value })} />
                  <input style={inputStyle} placeholder="Company" value={e.company} onChange={(ev) => updateExperience(e.id, { company: ev.target.value })} />
                  <input style={inputStyle} placeholder="Duration" value={e.duration} onChange={(ev) => updateExperience(e.id, { duration: ev.target.value })} />
                </div>
                <textarea
                  style={{ ...inputStyle, resize: "vertical" }}
                  rows={3}
                  placeholder="One bullet per line"
                  value={e.bullets.join("\n")}
                  onChange={(ev) => updateExperience(e.id, { bullets: ev.target.value.split("\n") })}
                />
                <button type="button" onClick={() => setData({ ...data, experience: data.experience.filter((x) => x.id !== e.id) })} style={{ ...btnSecondary, padding: "4px 8px", fontSize: "11px", marginTop: "6px", color: "#EF4444" }}>Remove</button>
              </div>
            ))}
          </div>

          {/* Projects */}
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <div style={labelStyle}>Projects</div>
              <button type="button" onClick={() => setData({ ...data, projects: [...data.projects, { id: `proj-${Date.now()}`, name: "", stack: "", bullets: [""] }] })} style={{ ...btnSecondary, padding: "4px 10px", fontSize: "12px" }}>+ Add</button>
            </div>
            {data.projects.map((p) => (
              <div key={p.id} style={{ background: "var(--bg-2)", borderRadius: "10px", padding: "10px", marginBottom: "10px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", marginBottom: "6px" }}>
                  <input style={inputStyle} placeholder="Project name" value={p.name} onChange={(ev) => updateProject(p.id, { name: ev.target.value })} />
                  <input style={inputStyle} placeholder="Tech stack" value={p.stack} onChange={(ev) => updateProject(p.id, { stack: ev.target.value })} />
                </div>
                <textarea
                  style={{ ...inputStyle, resize: "vertical" }}
                  rows={3}
                  placeholder="One bullet per line"
                  value={p.bullets.join("\n")}
                  onChange={(ev) => updateProject(p.id, { bullets: ev.target.value.split("\n") })}
                />
                <button type="button" onClick={() => setData({ ...data, projects: data.projects.filter((x) => x.id !== p.id) })} style={{ ...btnSecondary, padding: "4px 8px", fontSize: "11px", marginTop: "6px", color: "#EF4444" }}>Remove</button>
              </div>
            ))}
          </div>

          {/* Education */}
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <div style={labelStyle}>Education</div>
              <button type="button" onClick={() => setData({ ...data, education: [...data.education, { id: `edu-${Date.now()}`, degree: "", institution: "", year: "", details: "" }] })} style={{ ...btnSecondary, padding: "4px 10px", fontSize: "12px" }}>+ Add</button>
            </div>
            {data.education.map((e) => (
              <div key={e.id} style={{ background: "var(--bg-2)", borderRadius: "10px", padding: "10px", marginBottom: "10px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px", marginBottom: "6px" }}>
                  <input style={inputStyle} placeholder="Degree" value={e.degree} onChange={(ev) => updateEducation(e.id, { degree: ev.target.value })} />
                  <input style={inputStyle} placeholder="Institution" value={e.institution} onChange={(ev) => updateEducation(e.id, { institution: ev.target.value })} />
                  <input style={inputStyle} placeholder="Year" value={e.year} onChange={(ev) => updateEducation(e.id, { year: ev.target.value })} />
                </div>
                <button type="button" onClick={() => setData({ ...data, education: data.education.filter((x) => x.id !== e.id) })} style={{ ...btnSecondary, padding: "4px 8px", fontSize: "11px", color: "#EF4444" }}>Remove</button>
              </div>
            ))}
          </div>

          {/* JD keyword check */}
          <div style={cardStyle}>
            <div style={labelStyle}>JD keyword check</div>
            <textarea
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Paste a job description to check your resume's keyword coverage."
              rows={4}
              style={{ ...inputStyle, resize: "vertical", marginBottom: "10px" }}
            />
            <button type="button" onClick={handleCheckJd} disabled={busy === "jd"} style={btnPrimary}>
              <Sparkles size={14} /> {busy === "jd" ? "Checking…" : "Check keyword match"}
            </button>
            {jdReport && (
              <div style={{ marginTop: "14px", fontSize: "13px" }}>
                <div style={{ marginBottom: "10px" }}>
                  <strong>Exact-match scan:</strong> {jdReport.exact.length - jdReport.exactMissing.length}/{jdReport.exact.length} phrases found verbatim.
                  {jdReport.exactMissing.length > 0 && (
                    <ul style={{ margin: "6px 0 0", paddingLeft: "20px", color: "var(--text-3)" }}>
                      {jdReport.exactMissing.slice(0, 15).map((p) => (
                        <li key={p} style={{ display: "flex", alignItems: "center", gap: "6px" }}><XCircle size={12} color="#EF4444" /> {p}</li>
                      ))}
                    </ul>
                  )}
                </div>
                {jdReport.aliasOnlyMatches.length > 0 && (
                  <div style={{ marginBottom: "10px" }}>
                    <strong>Found via a related term, not the JD&rsquo;s exact wording:</strong>
                    <ul style={{ margin: "6px 0 0", paddingLeft: "20px", color: "var(--text-3)" }}>
                      {jdReport.aliasOnlyMatches.map((p) => (
                        <li key={p} style={{ display: "flex", alignItems: "center", gap: "6px" }}><CheckCircle2 size={12} color="#10B981" /> {p} — consider adding the JD&rsquo;s own wording too</li>
                      ))}
                    </ul>
                  </div>
                )}
                {jdReport.aliasMissing.length > 0 && (
                  <div style={{ marginBottom: "10px" }}>
                    <strong>Skills the JD wants that your resume doesn&rsquo;t mention at all:</strong>
                    <ul style={{ margin: "6px 0 0", paddingLeft: "20px", color: "var(--text-3)" }}>
                      {jdReport.aliasMissing.map((p) => <li key={p}>{p}</li>)}
                    </ul>
                  </div>
                )}
                {jdReport.generalMissing.length > 0 && (
                  <div>
                    <strong>Other important words in this job description:</strong>
                    <ul style={{ margin: "6px 0 0", paddingLeft: "20px", color: "var(--text-3)" }}>
                      {jdReport.generalMissing.map((p) => <li key={p}>{p}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right column: template picker, preview, export */}
        <div style={{ position: "sticky", top: "20px" }}>
          <div style={cardStyle}>
            <div style={labelStyle}>Template</div>
            <p style={{ fontSize: "11px", color: "var(--text-4)", marginBottom: "8px" }}>
              Same ATS-safe style for both — only the section order differs.
            </p>
            <div style={{ display: "flex", gap: "8px", marginBottom: "4px" }}>
              {(Object.keys(TEMPLATE_LABELS) as TemplateId[]).map((t) => (
                <button key={t} type="button" onClick={() => setTemplate(t)} style={template === t ? btnPrimary : btnSecondary}>{TEMPLATE_LABELS[t]}</button>
              ))}
            </div>
          </div>

          <div style={{ ...cardStyle, maxHeight: "60vh", overflowY: "auto" }}>
            <ResumeTemplate data={data} template={template} />
          </div>

          <p style={{ fontSize: "12px", color: "var(--text-4)", margin: "-8px 0 16px", textAlign: "center" }}>
            {buildPageHint(data)}
          </p>

          <div style={cardStyle}>
            <div style={labelStyle}>Export</div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button type="button" onClick={handleExportPdf} style={btnSecondary}><FileText size={14} /> PDF (print)</button>
              <button type="button" onClick={handleExportDocx} disabled={busy === "docx"} style={btnSecondary}><Download size={14} /> {busy === "docx" ? "Building…" : "DOCX"}</button>
              <button type="button" onClick={handleExportTxt} style={btnSecondary}><Download size={14} /> TXT</button>
              <button type="button" onClick={handleExportJson} style={btnSecondary}><Download size={14} /> JSON</button>
            </div>
            <p style={{ fontSize: "11px", color: "var(--text-4)", marginTop: "10px" }}>
              Everything above runs in your browser only — nothing is uploaded, and your draft autosaves to this browser&rsquo;s local storage.
            </p>
          </div>

          <div style={cardStyle}>
            {!confirmingClear ? (
              <button type="button" onClick={() => setConfirmingClear(true)} style={{ ...btnSecondary, color: "#EF4444", width: "100%", justifyContent: "center" }}>
                Clear all data
              </button>
            ) : (
              <div>
                <p style={{ fontSize: "13px", color: "var(--text-2)", marginBottom: "10px" }}>
                  This erases everything in the form and your autosaved draft. This can&rsquo;t be undone — continue?
                </p>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button type="button" onClick={handleClearAll} style={{ ...btnSecondary, background: "#EF4444", color: "#fff", border: "none" }}>
                    Yes, clear everything
                  </button>
                  <button type="button" onClick={() => setConfirmingClear(false)} style={btnSecondary}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
