// PERF5 (2026-12-19): shown the moment /dashboard is clicked, while the
// signed-in page renders on the Worker. Same frame as the real layout
// (header, 4 stat tiles, card rows), no data, no client JS.
const BOX = { background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "16px" } as const;
const BAR = { background: "var(--border)", borderRadius: "6px" } as const;

function CardSkeleton({ h }: { h: number }) {
  return (
    <div style={{ ...BOX, padding: "20px", height: `${h}px` }}>
      <div className="dash-pulse" style={{ ...BAR, width: "40%", height: "14px", marginBottom: "16px" }} />
      <div className="dash-pulse" style={{ ...BAR, width: "100%", height: `${h - 74}px` }} />
    </div>
  );
}

export default function DashboardLoading() {
  const row = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: "16px", marginBottom: "16px" } as const;
  return (
    <div role="status" aria-label="Loading your dashboard" style={{ maxWidth: "1100px", margin: "0 auto", padding: "32px 20px 64px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "20px" }}>
        <div className="dash-pulse" style={{ ...BAR, width: "52px", height: "52px", borderRadius: "50%" }} />
        <div style={{ flex: 1 }}>
          <div className="dash-pulse" style={{ ...BAR, width: "min(260px, 70%)", height: "22px", marginBottom: "8px" }} />
          <div className="dash-pulse" style={{ ...BAR, width: "min(180px, 50%)", height: "12px" }} />
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 150px), 1fr))", gap: "12px", marginBottom: "16px" }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ ...BOX, borderRadius: "14px", padding: "14px 16px", height: "92px" }}>
            <div className="dash-pulse" style={{ ...BAR, width: "60%", height: "10px", marginBottom: "12px" }} />
            <div className="dash-pulse" style={{ ...BAR, width: "40%", height: "24px" }} />
          </div>
        ))}
      </div>
      <div style={row}><CardSkeleton h={170} /><CardSkeleton h={170} /></div>
      <div style={row}><CardSkeleton h={220} /><CardSkeleton h={220} /></div>
      <style>{`.dash-pulse{animation:dash-pulse 1.4s ease-in-out infinite}@keyframes dash-pulse{50%{opacity:.45}}@media (prefers-reduced-motion:reduce){.dash-pulse{animation:none}}`}</style>
    </div>
  );
}
