"use client";
// SEC1 Stage 3 — the course completion certificate. Client-only, so the
// page stays static. Signed in: asks GET /api/certificate/<track> whether
// it is earned (every module ticked AND best mock score at or above the
// pass mark — checked on the server from the account's own rows). The
// learner's name comes from their Clerk profile, in the browser; the API
// returns no name or email, and nothing personal is ever put in a URL.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { SignInButton, useAuth, useClerk, useUser } from "@clerk/nextjs";
import { CERTIFICATE_DISCLAIMER } from "@/lib/tracks/mockExam";
import PrintException from "@/components/print/PrintException";

type Props = { trackSlug: string; trackTitle: string; modulesTotal: number; passPct: number; color: string };

type Status = {
  ok: true;
  modulesDone: number;
  modulesTotal: number;
  bestMockPct: number | null;
  passPct: number;
  eligible: boolean;
  certificate: { id: string; issuedOn: string; mockPct: number } | null;
};

const longDate = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
};

export default function CertificateView({ trackSlug, trackTitle, modulesTotal, passPct, color }: Props) {
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  const clerk = useClerk();
  const [status, setStatus] = useState<Status | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch(`/api/certificate/${trackSlug}`, { cache: "no-store" });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.ok) throw new Error(body?.error ?? "could not check right now");
      setStatus(body as Status);
    } catch (e) {
      setError(e instanceof Error ? e.message : "could not check right now");
    }
  }, [trackSlug]);

  useEffect(() => {
    if (isLoaded && isSignedIn) void load();
  }, [isLoaded, isSignedIn, load]);

  const card = { background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "14px", padding: "20px 22px" } as const;

  if (!isLoaded) return <div style={card}>Loading…</div>;

  if (!isSignedIn) {
    return (
      <div style={card}>
        <p style={{ fontSize: "14px", color: "var(--text-2)", margin: "0 0 12px" }}>
          Sign in (free) to see your certificate. It uses the name on your account and the progress saved to it.
        </p>
        <SignInButton mode="modal">
          <button type="button" style={{ padding: "9px 18px", borderRadius: "10px", border: "none", background: color, color: "#fff", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
            Sign in
          </button>
        </SignInButton>
      </div>
    );
  }

  if (error) {
    return (
      <div style={card}>
        <p style={{ fontSize: "14px", color: "var(--text-2)", margin: "0 0 10px" }}>We couldn&apos;t check your progress ({error}).</p>
        <button type="button" onClick={() => void load()} style={{ padding: "8px 16px", borderRadius: "10px", border: `1px solid ${color}`, background: "transparent", color, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
          Try again
        </button>
      </div>
    );
  }

  if (!status) return <div style={card}>Checking your progress…</div>;

  if (!status.eligible || !status.certificate) {
    const modulesOk = status.modulesDone >= status.modulesTotal;
    const mockOk = status.bestMockPct !== null && status.bestMockPct >= status.passPct;
    const row = (ok: boolean, text: React.ReactNode) => (
      <li style={{ display: "flex", gap: "8px", alignItems: "baseline", margin: "6px 0" }}>
        <span aria-hidden style={{ color: ok ? "#10B981" : "var(--text-4)", fontWeight: 700 }}>{ok ? "✓" : "○"}</span>
        <span>{text}</span>
      </li>
    );
    return (
      <div style={card}>
        <p style={{ fontSize: "14px", color: "var(--text-2)", margin: "0 0 8px" }}>Your certificate unlocks when both of these are done:</p>
        <ul style={{ listStyle: "none", padding: 0, margin: "0 0 12px", fontSize: "14px", color: "var(--text-2)" }}>
          {row(modulesOk, <>All {status.modulesTotal} modules ticked as complete — you have {status.modulesDone}. <Link href={`/roadmaps/${trackSlug}`} style={{ color }}>Go to the track</Link></>)}
          {row(mockOk, <>A mock exam score of {status.passPct}% or more — your best is {status.bestMockPct === null ? "not taken yet" : `${status.bestMockPct}%`}. <Link href={`/roadmaps/${trackSlug}/mock-exam`} style={{ color }}>Take the mock exam</Link></>)}
        </ul>
        <p style={{ fontSize: "12px", color: "var(--text-4)", margin: 0 }}>
          Only progress saved to your account counts. Module ticks made while signed out are copied to your account the next time you sign in on that browser; a mock exam taken while signed out is not.
        </p>
      </div>
    );
  }

  const name = user?.fullName?.trim() || [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim();
  const cert = status.certificate;

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(cert.id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      {/* Print: only the certificate itself goes on the page. */}
      <style>{`@media print {
        body * { visibility: hidden !important; }
        .sc-certificate, .sc-certificate * { visibility: visible !important; }
        .sc-certificate { position: absolute; left: 0; top: 0; width: 100%; border: 2px solid #111 !important; box-shadow: none !important; background: #fff !important; color: #111 !important; }
        .sc-certificate * { color: #111 !important; }
        @page { size: A4 landscape; margin: 14mm; }
      }`}</style>
      {/* Lifts the site-wide print block for the certificate only. */}
      <PrintException scope=".sc-certificate" />

      {!name && (
        <div style={{ ...card, marginBottom: "16px", fontSize: "14px", color: "var(--text-2)" }}>
          Your account has no name yet, so the certificate can&apos;t show one.{" "}
          <button type="button" onClick={() => clerk.openUserProfile()} style={{ background: "none", border: "none", padding: 0, color, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", fontSize: "14px" }}>
            Add your name to your profile
          </button>
          , then reload this page.
        </div>
      )}

      <div
        className="sc-certificate"
        style={{ background: "var(--bg-2)", border: `2px solid ${color}`, borderRadius: "16px", padding: "44px 36px", textAlign: "center", marginBottom: "18px" }}
      >
        <div style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color }}>{CERTIFICATE_DISCLAIMER}</div>
        <div style={{ fontSize: "14px", color: "var(--text-3)", margin: "26px 0 6px" }}>This is to record that</div>
        <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(26px,4vw,38px)", fontWeight: 800, color: "var(--text-1)" }}>
          {name || "—"}
        </div>
        <div style={{ fontSize: "14px", color: "var(--text-3)", margin: "14px auto 6px", maxWidth: "560px", lineHeight: 1.7 }}>
          completed all {modulesTotal} modules of the SynfraCore career track
        </div>
        <div style={{ fontSize: "20px", fontWeight: 700, color: "var(--text-1)" }}>{trackTitle}</div>
        <div style={{ fontSize: "14px", color: "var(--text-3)", margin: "10px 0 0" }}>
          and scored {cert.mockPct}% on the track&apos;s mock exam (pass mark {passPct}%).
        </div>
        <div className="print-flex" style={{ display: "flex", justifyContent: "center", gap: "40px", flexWrap: "wrap", marginTop: "34px", fontSize: "13px", color: "var(--text-2)" }}>
          <div><div style={{ color: "var(--text-4)", fontSize: "11px", textTransform: "uppercase" }}>Issued</div>{longDate(cert.issuedOn)}</div>
          <div><div style={{ color: "var(--text-4)", fontSize: "11px", textTransform: "uppercase" }}>Certificate ID</div><span style={{ fontFamily: "monospace" }}>{cert.id}</span></div>
        </div>
        <p style={{ fontSize: "11px", color: "var(--text-4)", margin: "28px auto 0", maxWidth: "560px", lineHeight: 1.6 }}>
          {CERTIFICATE_DISCLAIMER}. It shows that the learner finished a free SynfraCore course; it is not a professional credential and is not issued by or affiliated with any certification body.
        </p>
      </div>

      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
        <button type="button" onClick={() => window.print()} disabled={!name} style={{ padding: "10px 20px", borderRadius: "10px", border: "none", background: name ? color : "var(--border)", color: "#fff", fontWeight: 700, cursor: name ? "pointer" : "not-allowed", fontFamily: "inherit" }}>
          Print or save as PDF
        </button>
        <button type="button" onClick={() => void copyId()} style={{ padding: "10px 20px", borderRadius: "10px", border: `1px solid ${color}`, background: "transparent", color, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
          {copied ? "Copied" : "Copy certificate ID"}
        </button>
      </div>
      <p style={{ fontSize: "12px", color: "var(--text-4)", marginTop: "10px", lineHeight: 1.6 }}>
        The certificate ID is the same every time you open this page. It is made from your account and this track, but contains no name, email or other personal detail, so it is safe to share.
      </p>
    </div>
  );
}
