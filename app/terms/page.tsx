import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Terms of Service",
  description: "Terms and conditions for using SynfraCore learning platform.",
  path: "/terms",
});

export default function TermsPage() {
  const sections = [
    { title: "Acceptance of Terms", content: "By accessing or using SynfraCore, you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree to these terms, please do not use the platform. We reserve the right to modify these terms at any time with notice." },
    { title: "Use of the Platform", content: "You may use SynfraCore for lawful educational purposes only. You agree not to: share account credentials, scrape or copy content systematically, attempt to access unauthorized areas, use the platform to harass others, or reverse engineer any part of the service." },
    { title: "Intellectual Property", content: "All content on SynfraCore — including text, code examples, diagrams, and course materials — is owned by SynfraCore or its licensors. You may use content for personal learning only. Redistribution, republishing, or commercial use requires written permission." },
    { title: "User Content", content: "By submitting content (blog comments, feedback, emails to us), you grant SynfraCore a non-exclusive license to use, display, and improve the platform. You retain ownership of your content. You are responsible for content you submit and must not submit content that infringes rights or violates laws." },
    { title: "Pricing", content: "Today everything on SynfraCore is free. Some practice papers are marked Premium. They're free for signed-in users during our launch period and may need a paid plan later. Core lessons will always stay free. If paid plans are introduced in the future, this section will be updated with billing, cancellation, and refund terms before those features launch, and you will be notified in advance." },
    { title: "Disclaimers", content: "SynfraCore is provided 'as is' without warranties of any kind. We do not guarantee that certifications obtained after using the platform will result in employment. Technical content reflects best practices at time of writing and may become outdated. Content may contain mistakes. Always confirm exam dates, codes and rules with the official source. Most lessons were prepared by the founder and a small team. We use AI to align, simplify and add examples, and pages are checked against official sources. Not every page has yet been reviewed by an independent, credentialed subject expert. Healthcare and medical-coding content is for learning only and is not medical, billing or legal advice." },
    { title: "AI Assistant", content: "The AI Assistant gives answers written by an AI model. They can be wrong, out of date or incomplete. Do not rely on them for exams, medical coding, legal, financial or health decisions without checking an official source. Do not enter passwords or private personal information. The assistant has a daily usage limit for the whole site and may be unavailable at times." },
    { title: "Limitation of Liability", content: "SynfraCore shall not be liable for indirect, incidental, or consequential damages arising from use of the platform, to the maximum extent permitted by law." },
    { title: "Termination", content: "We may suspend or terminate accounts that violate these terms. You may ask us to delete your account at any time by emailing hello@synfracore.com (see the Privacy Policy). Upon termination, your right to access the platform ceases, but provisions regarding intellectual property, disclaimers, and limitations of liability survive." },
  ];
  return (
    <div style={{ maxWidth: "760px", margin: "0 auto", padding: "56px 24px" }}>
      <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(28px,4vw,44px)", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: "8px" }}>Terms of Service</h1>
      <p style={{ color: "var(--text-3)", fontSize: "14px", marginBottom: "20px" }}>Last updated: 8 December 2026 · Questions: hello@synfracore.com</p>
      <p role="note" style={{ background: "var(--bg-1)", border: "1px solid var(--border)", borderLeft: "3px solid #F59E0B", borderRadius: "8px", padding: "12px 16px", color: "var(--text-2)", fontSize: "14px", lineHeight: 1.7, marginBottom: "40px" }}>
        <strong>Please note:</strong> These terms are written in plain English and have not yet been reviewed by a lawyer.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
        {sections.map(s => (
          <div key={s.title}>
            <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "18px", marginBottom: "10px" }}>{s.title}</h2>
            <p style={{ color: "var(--text-3)", fontSize: "15px", lineHeight: 1.8 }}>{s.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
