import Link from "next/link";

// "Suggest a correction" link on prep workbook pages (launch follow-up,
// 2027-01-01). Points at the existing /contact page with this page's path
// prefilled as ?page=; components/contact/CorrectionRequest.tsx turns that
// into a prefilled email. Static: no client JS on the prep page itself.
export default function SuggestCorrection({ path }: { path: string }) {
  return (
    <div style={{ marginTop: "18px", fontSize: "12px", color: "var(--text-4)" }}>
      Spotted a mistake?{" "}
      <Link href={`/contact?page=${encodeURIComponent(path)}`} prefetch={false} style={{ color: "var(--text-3)", textDecoration: "underline" }}>Suggest a correction</Link>
    </div>
  );
}
