"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Send, Bot, User, Loader2, Sparkles, Zap } from "lucide-react";
import { AssistantMessageBubble } from "@/components/ai/AssistantMessageBubble";

type Message = {
  role: "user" | "assistant";
  content: string;
  id: string;
};

const suggestions = [
  "Explain Kubernetes pod lifecycle",
  "How does Terraform state locking work?",
  "Compare EKS vs AKS vs GKE",
  "Write a Jenkins declarative pipeline for Node.js",
  "What is GitOps and how does ArgoCD implement it?",
  "Explain AWS VPC CIDR design",
  "How to troubleshoot CrashLoopBackOff?",
  "Explain RAG architecture for LLMs",
  "Set up Prometheus monitoring for Kubernetes",
  "What is FinOps and how to implement it?",
];

function formatInline(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#E8EDF5;font-weight:600">$1</strong>')
    .replace(/`(.+?)`/g, '<code style="background:rgba(59,130,246,0.12);border:1px solid rgba(59,130,246,0.2);padding:1px 5px;border-radius:4px;font-size:12px;color:#93C5FD;font-family:monospace">$1</code>')
    .replace(/\*(.+?)\*/g, '<em style="color:#A78BFA">$1</em>');
}

function renderMarkdown(content: string) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      elements.push(
        <div key={`code-${i}`} style={{ margin: "12px 0", borderRadius: "10px", overflow: "hidden", border: "1px solid var(--border)" }}>
          {lang && <div style={{ background: "#1a2540", padding: "4px 14px", fontSize: "11px", color: "#60A5FA", fontFamily: "monospace", fontWeight: 600 }}>{lang}</div>}
          <pre style={{ background: "#070E1A", padding: "16px", margin: 0, overflowX: "auto" }}>
            <code style={{ color: "#CBD5E1", fontSize: "13px", fontFamily: "monospace", lineHeight: 1.7 }}>{codeLines.join("\n")}</code>
          </pre>
        </div>
      );
      i++;
      continue;
    }
    if (line.startsWith("# ")) elements.push(<h1 key={i} style={{ fontSize: "20px", fontWeight: 700, margin: "16px 0 8px", color: "var(--text-1)" }}>{line.slice(2)}</h1>);
    else if (line.startsWith("## ")) elements.push(<h2 key={i} style={{ fontSize: "17px", fontWeight: 700, margin: "14px 0 6px", color: "var(--text-1)" }}>{line.slice(3)}</h2>);
    else if (line.startsWith("### ")) elements.push(<h3 key={i} style={{ fontSize: "15px", fontWeight: 700, margin: "12px 0 4px", color: "var(--text-1)" }}>{line.slice(4)}</h3>);
    else if (line.match(/^[-*] /)) elements.push(
      <div key={i} style={{ display: "flex", gap: "8px", margin: "4px 0" }}>
        <span style={{ color: "#60A5FA", flexShrink: 0 }}>•</span>
        <span style={{ color: "var(--text-3)", fontSize: "14px", lineHeight: 1.6 }} dangerouslySetInnerHTML={{ __html: formatInline(line.slice(2)) }} />
      </div>
    );
    else if (line.match(/^\d+\. /)) {
      const num = line.match(/^(\d+)\. /)?.[1];
      elements.push(
        <div key={i} style={{ display: "flex", gap: "10px", margin: "4px 0" }}>
          <span style={{ color: "#60A5FA", flexShrink: 0, fontSize: "13px", fontWeight: 600, minWidth: "20px" }}>{num}.</span>
          <span style={{ color: "var(--text-3)", fontSize: "14px", lineHeight: 1.6 }} dangerouslySetInnerHTML={{ __html: formatInline(line.replace(/^\d+\. /, "")) }} />
        </div>
      );
    }
    else if (line.startsWith("> ")) elements.push(<div key={i} style={{ borderLeft: "3px solid #3B82F6", background: "rgba(59,130,246,0.05)", padding: "8px 14px", margin: "8px 0", borderRadius: "0 6px 6px 0" }}><p style={{ color: "var(--text-3)", fontSize: "13px", margin: 0 }}>{line.slice(2)}</p></div>);
    else if (line === "---") elements.push(<hr key={i} style={{ border: "none", borderTop: "1px solid var(--border)", margin: "16px 0" }} />);
    else if (line.trim() === "") elements.push(<div key={i} style={{ height: "6px" }} />);
    else elements.push(<p key={i} style={{ color: "var(--text-3)", fontSize: "14px", lineHeight: 1.75, margin: "3px 0" }} dangerouslySetInnerHTML={{ __html: formatInline(line) }} />);
    i++;
  }
  return elements;
}

export default function AIAssistantClient() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Scroll only this container's own scrollTop, not scrollIntoView() on a
  // child — scrollIntoView walks up every scrollable ancestor to bring the
  // target into view, and on this page that included the document itself
  // (this container's fixed calc(100vh - 65px) height doesn't stop the
  // Footer rendered below it in the root layout from still being part of
  // the document's normal flow), so it was dragging the whole page down to
  // the footer on every new message instead of just scrolling the chat pane.
  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading]);

  // DASH2: the dashboard's "Ask AI about my progress" button links here
  // with #ask=<prompt> (counts and topic names only; a URL hash is never
  // sent to a server). Prefill the box once and clear the hash: nothing is
  // sent until the learner presses Send.
  useEffect(() => {
    const m = window.location.hash.match(/^#ask=(.+)$/);
    if (!m) return;
    let text = "";
    try { text = decodeURIComponent(m[1]).slice(0, 1500); } catch { return; }
    history.replaceState(null, "", window.location.pathname + window.location.search);
    const t = setTimeout(() => {
      setInput(text);
      const el = textareaRef.current;
      if (el) { el.focus(); el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 160) + "px"; }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const sendMessage = async (text?: string) => {
    const content = text || input.trim();
    if (!content || loading) return;
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    const userMsg: Message = { role: "user", content, id: Date.now().toString() };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const history = [...messages, userMsg].map((m) => ({ role: m.role, content: m.content }));
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-haiku-4-5-20251001",
          max_tokens: 1000,
          system: `You are SynfraAI — an expert DevOps, Cloud, Platform Engineering, and AI Engineering assistant. 
Specialties: Linux, Docker, Kubernetes, Helm, ArgoCD, Terraform, Ansible, Jenkins, GitHub Actions, AWS, Azure, GCP, Prometheus, Grafana, ELK, Python, LangChain, RAG, LLMOps, Cybersecurity, Data Analytics, Medical Coding.
Always provide: accurate technical answers, working code examples in fenced blocks with language tags, best practices, and clear structure using markdown.`,
          messages: history,
        }),
      });
      const data = await res.json();
      // /api/ai (app/api/ai/route.ts) returns several distinct shapes, not
      // just "success or throw" — collapsing all of them into the generic
      // fallback string was the exact bug being fixed here (see page.tsx
      // history): it made a real, intentional "not enabled yet" state
      // indistinguishable from a genuine failure.
      let reply: string;
      if (data.status === "coming_soon") {
        // AI_ASSISTANT_ENABLED=false state — a real, controlled response,
        // not an error. Show it as-is rather than the generic fallback.
        reply = data.message || "The SynfraCore AI Assistant is switched off right now.";
      } else if (data.status === "quota_exceeded") {
        // Sitewide daily Neuron-quota gate — also a real, controlled
        // response, not an error.
        reply = data.message || "Daily free usage cap reached — try again tomorrow.";
      } else if (data.error) {
        // 401 (signed out) returns { error: "Sign in required..." } as a
        // plain string; the proxy's own catch block returns
        // { error: { message: "..." } }. Handle both shapes explicitly.
        reply = typeof data.error === "string" ? data.error : (data.error.message || "Something went wrong. Please try again.");
      } else if (data.response) {
        // Workers AI's native shape is { response: string } — not
        // Anthropic's { content: [{ type: "text", text }] }, which this
        // route stopped returning when the backend moved off Anthropic
        // (see app/api/ai/route.ts).
        reply = data.response;
      } else {
        reply = "Sorry, I couldn't generate a response.";
      }
      setMessages((prev) => [...prev, { role: "assistant", content: reply, id: (Date.now() + 1).toString() }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "I encountered an error. Please try again.", id: (Date.now() + 1).toString() }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ height: "calc(100vh - 65px)", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ borderBottom: "1px solid var(--border)", padding: "14px 24px", display: "flex", alignItems: "center", gap: "14px", background: "var(--bg-1)", flexShrink: 0 }}>
        <div style={{ width: "38px", height: "38px", borderRadius: "11px", background: "linear-gradient(135deg, #3B82F6, #8B5CF6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Bot size={19} style={{ color: "#fff" }} />
        </div>
        <div>
          <h1 style={{ fontSize: "15px", fontWeight: 700 }}>SynfraAI Assistant</h1>
          <p style={{ color: "var(--text-4)", fontSize: "12px" }}>Expert in DevOps · Cloud · AI · Kubernetes · Terraform</p>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "12px" }}>
          <Link href="/ai-assistant/features" style={{ color: "var(--text-4)", fontSize: "12px", textDecoration: "none" }}>
            How it works
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", color: "#34D399", padding: "3px 11px", borderRadius: "100px", fontSize: "11px", fontWeight: 600 }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#34D399", display: "inline-block" }} />
            Online
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={messagesContainerRef} style={{ flexGrow: 1, overflowY: "auto", padding: "24px" }}>
        {messages.length === 0 ? (
          <div style={{ maxWidth: "740px", margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: "40px", paddingTop: "24px" }}>
              <div style={{ width: "68px", height: "68px", borderRadius: "20px", background: "linear-gradient(135deg, #3B82F6, #8B5CF6)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px" }}>
                <Sparkles size={30} style={{ color: "#fff" }} />
              </div>
              <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "24px", fontWeight: 700, marginBottom: "10px" }}>SynfraAI</h2>
              <p style={{ color: "var(--text-4)", fontSize: "15px", maxWidth: "400px", margin: "0 auto" }}>
                Ask anything about DevOps, Cloud, Kubernetes, Terraform, AWS, Azure, AI Engineering, Cybersecurity, and more.
              </p>
            </div>
            <p style={{ color: "var(--text-4)", fontSize: "11px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "12px" }}>Suggested questions</p>
            <div style={{ display: "grid", gap: "8px", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
              {suggestions.map((s) => (
                <button key={s} onClick={() => sendMessage(s)} style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "11px", padding: "11px 15px", textAlign: "left", color: "var(--text-3)", fontSize: "13px", cursor: "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", gap: "10px" }}
                  className="hover:border-blue-500/40 hover:bg-blue-500/5">
                  <Zap size={13} style={{ color: "#60A5FA", flexShrink: 0 }} />
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ maxWidth: "740px", margin: "0 auto" }}>
            {messages.map((msg) => (
              <div key={msg.id} style={{ display: "flex", gap: "12px", marginBottom: "22px", flexDirection: msg.role === "user" ? "row-reverse" : "row" }}>
                <div style={{ width: "33px", height: "33px", borderRadius: "10px", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: msg.role === "user" ? "rgba(139,92,246,0.15)" : "linear-gradient(135deg,#3B82F6,#8B5CF6)", border: msg.role === "user" ? "1px solid rgba(139,92,246,0.3)" : "none" }}>
                  {msg.role === "user" ? <User size={15} style={{ color: "#A78BFA" }} /> : <Bot size={15} style={{ color: "#fff" }} />}
                </div>
                {msg.role === "user" ? (
                  <div style={{ maxWidth: "87%", padding: "13px 17px", borderRadius: "16px 4px 16px 16px", background: "rgba(139,92,246,0.12)", border: "1px solid rgba(139,92,246,0.2)" }}>
                    <p style={{ color: "var(--text-1)", fontSize: "14px", lineHeight: 1.6, margin: 0 }}>{msg.content}</p>
                  </div>
                ) : (
                  <AssistantMessageBubble>
                    <div>{renderMarkdown(msg.content)}</div>
                  </AssistantMessageBubble>
                )}
              </div>
            ))}
            {loading && (
              <div style={{ display: "flex", gap: "12px", marginBottom: "22px" }}>
                <div style={{ width: "33px", height: "33px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#3B82F6,#8B5CF6)", flexShrink: 0 }}>
                  <Bot size={15} style={{ color: "#fff" }} />
                </div>
                <div style={{ padding: "13px 17px", borderRadius: "4px 16px 16px 16px", background: "var(--bg-2)", border: "1px solid var(--border)", display: "flex", alignItems: "center", gap: "8px" }}>
                  <Loader2 size={15} style={{ color: "var(--text-4)", animation: "spin 1s linear infinite" }} />
                  <span style={{ color: "var(--text-4)", fontSize: "13px" }}>Thinking...</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{ borderTop: "1px solid var(--border)", padding: "14px 24px", background: "var(--bg-1)", flexShrink: 0 }}>
        <div style={{ maxWidth: "740px", margin: "0 auto" }}>
          <div style={{ display: "flex", gap: "10px", background: "var(--bg-2)", border: "1px solid #2A3F5E", borderRadius: "14px", padding: "8px 8px 8px 16px", alignItems: "flex-end" }}>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder="Ask anything about DevOps, Cloud, Kubernetes, AI Engineering..."
              rows={1}
              style={{ flexGrow: 1, background: "none", border: "none", outline: "none", color: "var(--text-1)", fontSize: "14px", resize: "none", fontFamily: "'Space Grotesk', sans-serif", lineHeight: 1.5, paddingTop: "6px", paddingBottom: "6px", maxHeight: "160px", overflowY: "auto" }}
              onInput={(e) => { const t = e.target as HTMLTextAreaElement; t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 160) + "px"; }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              style={{ width: "37px", height: "37px", borderRadius: "10px", background: input.trim() && !loading ? "linear-gradient(135deg,#3B82F6,#8B5CF6)" : "#1E2D47", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: input.trim() && !loading ? "pointer" : "not-allowed", flexShrink: 0, transition: "all 0.2s" }}
            >
              <Send size={15} style={{ color: "#fff" }} />
            </button>
          </div>
          <p style={{ color: "var(--text-4)", fontSize: "11px", textAlign: "center", marginTop: "7px" }}>Enter to send · Shift+Enter for new line</p>
        </div>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
