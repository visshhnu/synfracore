"use client";
export default function PrintButton({ color }: { color: string }) {
  return (
    <button type="button" className="prep-no-print" onClick={() => window.print()} style={{ padding: "8px 16px", borderRadius: "8px", fontSize: "13px", fontWeight: 600, border: `1px solid ${color}`, background: color, color: "#fff", cursor: "pointer", fontFamily: "inherit", marginBottom: "20px" }}>
      Print or save as PDF
    </button>
  );
}
