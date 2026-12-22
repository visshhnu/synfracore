import Link from "next/link";
import Image from "next/image";
import { academies as allAcademies } from "@/lib/data/academies";
import { getRegisteredContentCount } from "@/lib/content";
export const metadata = {
  title: "About SynfraCore",
  description: "SynfraCore is founded by Vishnu B and run by the SynfraCore team. Free, practical learning for tech, exams and job skills, prepared by the team from hands-on work and checked against official sources.",
};

// TRUST2 (2026-12-22): Person JSON-LD for the founder. The name is exactly
// the one shown in the hero below. No `sameAs`: the site links no personal
// profile of the founder, and none is invented here.
const founderJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Vishnu B",
  jobTitle: "Founder",
  image: "https://synfracore.com/about/vishnu-founder.jpg",
  worksFor: { "@type": "Organization", name: "SynfraCore", url: "https://synfracore.com" },
};

// Derived from academies.ts, not hand-maintained — this page previously had
// its own separate hardcoded stats array (101/10) disagreeing with both the
// homepage's (890+/11) and the actual data (201/18) — see NF-6.
const totalTechnologies = allAcademies.reduce(
  (sum, a) => sum + a.domains.reduce((dSum, d) => dSum + d.technologies.length, 0),
  0
);

const stats = [
  { value: `${totalTechnologies}`, label: "Technologies" },
  { value: `${allAcademies.length}`, label: "Learning Academies" },
  { value: `${getRegisteredContentCount().toLocaleString()}+`, label: "Content Pages" },
  { value: "100%", label: "Free to Start" },
];

const values = [
  { icon: "🎯", title: "Practical First", desc: "Every concept is backed by labs you can run, projects you can build, and interview questions you can answer. Theory without practice is useless." },
  { icon: "📈", title: "Career-Focused", desc: "Content is structured around what gets you hired and promoted — not what's academically interesting. Real job requirements drive every topic we cover." },
  { icon: "🌍", title: "Built for India", desc: "Salaries, job market data, and career paths reflect the Indian tech industry. We include cloud certifications, GATE, NEET, and government exam prep alongside DevOps and AI." },
  { icon: "🚀", title: "From Zero to Architect", desc: "Each technology has a clear path: Installation → Fundamentals → Intermediate → Advanced → Projects → Certification. No prerequisite knowledge assumed without being stated." },
  { icon: "💡", title: "Open Access", desc: "Core content is free. We believe access to quality technical education should not depend on your ability to pay ₹50,000 for a bootcamp." },
  { icon: "🔄", title: "Always Current", desc: "Tech moves fast. We update content when tools release major versions, when job market demands shift, and when better explanations emerge." },
];

const academies = [
  { icon: "⚙️", name: "DevOps", techs: "Linux, Docker, Kubernetes, Terraform, Ansible, Jenkins, ArgoCD" },
  { icon: "☁️", name: "Cloud", techs: "AWS, Azure, GCP — 20 services with hands-on labs" },
  { icon: "🗄️", name: "Databases", techs: "PostgreSQL, Redis, MongoDB, MySQL, Cassandra, Elasticsearch" },
  { icon: "🤖", name: "AI Engineering", techs: "LLMs, RAG, LangChain, AI Agents, Prompt Engineering, LLMOps" },
  { icon: "📊", name: "Data Analytics", techs: "SQL, Pandas, Power BI, Tableau" },
  { icon: "🛡️", name: "Security", techs: "Network Security, Ethical Hacking, SOC, SIEM, Pen Testing" },
  { icon: "🏥", name: "Healthcare Coding", techs: "ICD-10-CM, CPT, HCPCS, OASIS, PDGM — CPC exam prep" },
  { icon: "💡", name: "Human Essentials", techs: "Nutrition, Mental Health, Personal Finance, First Aid" },
  { icon: "🎓", name: "CS Education", techs: "DSA, OS, DBMS, System Design, Java, C, C++" },
  { icon: "📝", name: "Competitive Exams", techs: "GATE CSE/ECE, JEE, NEET, UPSC, SSC CGL, RRB NTPC" },
];

// TRUST2 (2026-12-22): the founder speaks in the first person ONLY in the
// short intro below (name, photo, background). Every section after it is in
// the team's voice ("we / the SynfraCore team"). Never add a team size,
// team-member names or a department list here; `npm run check:trust-wording`
// guards the banned status wording sitewide.
const founderIntro = {
  heading: "Why SynfraCore started",
  paragraphs: [
    "I have an MCA degree and over 10 years as a DevOps engineer. In that time I kept noticing the same thing: the problem was never too little content. It was knowing where to start, and in what order to learn so it builds up instead of leaving gaps.",
    "SynfraCore was started to solve that: one place that shows you where to start and gives you a real path, one that ends with you able to do the thing, not just having watched a video about it.",
  ],
};

const teamSections = [
  {
    heading: "Learning that actually sticks",
    paragraphs: [
      "Short videos are fine for finding out that something exists. They are not how anyone learns to use it.",
      "Real learning happens when you read deep enough to understand the \"why\", when you run the command, break the config and see what happens, and when you build something with it, even something small. We build every technology on SynfraCore around that cycle.",
    ],
  },
  {
    heading: "Beyond just technology",
    paragraphs: [
      "Health and career aren't separate things. An engineer who doesn't look after their health can lose the career they spent ten years building.",
      "That's why SynfraCore also covers health and medical coding. It isn't an afterthought bolted onto a tech platform: people building demanding careers need it alongside the technical skills.",
    ],
  },
  {
    heading: "Education should be accessible",
    paragraphs: [
      "Core content on SynfraCore is free, and it's staying that way. Whether you can afford a ₹50,000 bootcamp shouldn't decide whether you get to learn DevOps, Cloud, or anything else here properly.",
      "Today everything on SynfraCore is free. Some practice papers are marked Premium. They're free for signed-in users during our launch period and may need a paid plan later. Core lessons will always stay free.",
    ],
  },
];

// TRUST2 — the three parts of the prep method, as they really work in the
// repo: `verification` on every prep item and `run` on every lab (check:prep,
// test:labs), `sources` + `checkedOn` dates (check:exam-dates, check:prep),
// and ExpertReview records with no names (lib/data/prep/types.ts).
const prepMethod = [
  { title: "Run-verified outputs", desc: "Where a command, script or lab can be run, we run it and record the tool versions and the date. Where it can't be run, the page says so." },
  { title: "Official sources with dates", desc: "Exam dates, medical codes, tool versions and rules name their official source and the day we last checked it." },
  { title: "Expert review records", desc: "When a subject expert reviews a page, the page shows the reviewer's role, credential and review date. Pages that are still waiting for review say so." },
];

// CC-TASK-T1 Part 3 — "How content is made and checked". Every guard named
// here is a real npm script wired into `predeploy` (see package.json); the
// script name is kept next to each line so this list can be re-checked. If
// a guard is removed or renamed, fix this list in the same commit.
const contentChecks = [
  // check:icd10-sitewide — scripts/check-icd10-codes-sitewide.mjs
  { title: "Medical codes", desc: "Every ICD-10-CM code in our healthcare lessons is checked against the official FY 2027 code list. A code that does not exist stops the build." },
  // test:stats-ml, test:exam-math — scripts/test-stats-ml.mjs, scripts/test-exam-math.mjs
  { title: "Worked numbers", desc: "Every worked example in the statistics, machine learning and exam-maths lessons is recomputed from its data. If the page and the maths disagree, the build stops." },
  // check:exam-dates — scripts/check-exam-dates.mjs
  { title: "Exam dates", desc: "Every exam date must name its official source and the day we last checked it. A date not re-checked for 90 days raises a warning. After 180 days it stops the build." },
  // check:facts — scripts/check-facts-unchanged.mjs
  { title: "Facts stay the same", desc: "When we rewrite a lesson in simpler words, a check confirms that no number, code or link changed by accident." },
  // check:hindi — scripts/check-hindi-pages.mjs
  { title: "Hindi pages", desc: "Every number on a Hindi page must match the English page." },
];

export default function AboutPage() {
  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "56px 24px" }}>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(founderJsonLd) }} />

      {/* ============================================================
          Founder intro, then the team's voice. Deliberately narrower
          (720px) and more spaced out than the factual sections below.
          ============================================================ */}
      <div style={{ maxWidth: "720px", margin: "0 auto 96px" }}>

        {/* Section 1 — Hero */}
        {/* justifyContent:"center" is the real fix here (added — was
            missing, defaulting to flex-start): on desktop this row never
            has leftover space to distribute (the text column's flex:1
            already fills whatever the photo doesn't use), so it's a no-op
            there. But once the row wraps below ~472px of available width
            (180px photo + 260px min text + 32px gap), each item lands on
            its own line — and without this, flex-start pinned the photo
            hard to the left edge while every other element on the page
            reads as a centered block, which is what actually looked
            "misaligned" on narrow/mobile viewports. The crop itself
            (object-fit:cover below) was already correct — verified against
            the real source photo, whose face already sits centered enough
            that the ~18%-per-side horizontal-only crop doesn't cut into it. */}
        <div style={{ display: "flex", gap: "32px", alignItems: "flex-start", justifyContent: "center", flexWrap: "wrap", marginBottom: "40px" }}>
          {/* Source photo is a 1280x1280 square; object-fit:cover on this
              4:5 box crops only ~18% off each side (centered, matching
              where the face already sits in the source), no vertical crop
              at all — full natural framing preserved, no re-processing of
              the source file itself. */}
          <div style={{ width: "180px", aspectRatio: "4 / 5", flexShrink: 0, borderRadius: "16px", overflow: "hidden", border: "1px solid var(--border)", position: "relative" }}>
            <Image
              src="/about/vishnu-founder.jpg"
              alt="Vishnu B, Founder of SynfraCore"
              fill
              sizes="180px"
              style={{ objectFit: "cover", objectPosition: "center" }}
              priority
            />
          </div>

          <div style={{ flex: 1, minWidth: "260px" }}>
            <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(28px,3.6vw,38px)", fontWeight: 800, letterSpacing: "-0.02em", color: "var(--text-1)", marginBottom: "6px" }}>
              Vishnu B
            </h1>
            <p style={{ fontSize: "15px", color: "var(--text-4)", marginBottom: "24px" }}>
              Founder, SynfraCore · DevOps Engineer, 10+ years
            </p>
            <p
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(20px,2.6vw,26px)", fontWeight: 700,
                lineHeight: 1.5, color: "var(--text-1)", borderLeft: "3px solid var(--accent)",
                paddingLeft: "20px", margin: 0,
              }}
            >
              &ldquo;I started SynfraCore because of one thing I kept noticing: the hard part of learning isn&apos;t finding content. It&apos;s knowing where to start.&rdquo;
            </p>
          </div>
        </div>

        {/* Founder intro (first person), then the team's voice */}
        {[founderIntro, ...teamSections].map((s) => (
          <div key={s.heading} style={{ marginTop: "72px" }}>
            <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "22px", color: "var(--text-1)", marginBottom: "20px" }}>
              {s.heading}
            </h2>
            {s.paragraphs.map((p, i) => (
              <p key={i} style={{ fontSize: "16.5px", lineHeight: 1.85, color: "var(--text-2)", marginTop: i === 0 ? 0 : "18px" }}>
                {p}
              </p>
            ))}
          </div>
        ))}

        {/* TRUST2 — the team and how we work */}
        <div id="team" style={{ marginTop: "72px" }}>
          <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "22px", color: "var(--text-1)", marginBottom: "20px" }}>
            The SynfraCore team and how we work
          </h2>
          <p style={{ fontSize: "16.5px", lineHeight: 1.85, color: "var(--text-2)", margin: 0 }}>
            SynfraCore is founded by Vishnu B and run by the SynfraCore team. All original material on the site (lessons, labs, practice questions and prep workbooks) is prepared by the team.
          </p>

          <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "18px", color: "var(--text-1)", margin: "32px 0 12px" }}>
            How we prepare and check content
          </h3>
          <p style={{ fontSize: "16.5px", lineHeight: 1.85, color: "var(--text-2)", margin: "0 0 12px" }}>
            Prepared by the SynfraCore team from hands-on work; AI tools help align, simplify and check the language; people review it.
          </p>
          <ul style={{ fontSize: "16px", lineHeight: 1.8, color: "var(--text-2)", margin: "0 0 12px", paddingLeft: "22px" }}>
            {prepMethod.map((m) => (
              <li key={m.title}><strong>{m.title}:</strong> {m.desc}</li>
            ))}
          </ul>
          <p style={{ fontSize: "16px", lineHeight: 1.8, color: "var(--text-2)", margin: 0 }}>
            You can see these records on our <Link href="/prep" style={{ color: "var(--accent)", textDecoration: "underline" }}>prep workbooks</Link> and DevOps labs. The automated checks are listed in{" "}
            <a href="#how-content-is-checked" style={{ color: "var(--accent)", textDecoration: "underline" }}>How content is made and checked</a>.
          </p>

          <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "18px", color: "var(--text-1)", margin: "32px 0 12px" }}>
            Our team is growing
          </h3>
          <p style={{ fontSize: "16.5px", lineHeight: 1.85, color: "var(--text-2)", margin: "0 0 16px" }}>
            Reviewers and contributors are welcome. If you know a subject well enough to teach it, spot a gap, or want to help with content, code or feedback, we want to hear from you.
          </p>
          <Link href="/contact" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "var(--bg-1)", border: "1px solid var(--border)", color: "var(--text-1)", padding: "12px 22px", borderRadius: "12px", textDecoration: "none", fontSize: "15px", fontWeight: 600 }}>
            Join us as a reviewer or contributor →
          </Link>
        </div>

        {/* Closing line */}
        <p
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: "clamp(22px,3vw,28px)",
            letterSpacing: "0.02em", textAlign: "center", marginTop: "80px",
            background: "linear-gradient(135deg, #3B82F6, #8B5CF6)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
          }}
        >
          Learn. Build. Share. Grow.
        </p>
      </div>

      {/* ============================================================
          Factual / marketing sections — unchanged in substance, just
          visually separated from the personal letter above.
          ============================================================ */}
      <div style={{ borderTop: "1px solid var(--border)", paddingTop: "64px" }}>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "64px" }}>
          {stats.map(s => (
            <div key={s.label} style={{ background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "14px", padding: "24px", textAlign: "center" }}>
              <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "28px", fontWeight: 800, color: "#3B82F6", marginBottom: "6px" }}>{s.value}</div>
              <div style={{ fontSize: "13px", color: "var(--text-4)" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* What we cover */}
        <div style={{ marginBottom: "64px" }}>
          <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "24px", marginBottom: "24px" }}>What We Cover</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "12px" }}>
            {academies.map(a => (
              <div key={a.name} style={{ background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "12px", padding: "18px" }}>
                <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "8px" }}>
                  <span style={{ fontSize: "20px" }}>{a.icon}</span>
                  <span style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "15px" }}>{a.name}</span>
                </div>
                <p style={{ color: "var(--text-4)", fontSize: "13px", lineHeight: 1.6, margin: 0 }}>{a.techs}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Values */}
        <div style={{ marginBottom: "64px" }}>
          <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "24px", marginBottom: "24px" }}>Our Approach</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
            {values.map(v => (
              <div key={v.title} style={{ display: "flex", gap: "16px" }}>
                <span style={{ fontSize: "24px", flexShrink: 0, marginTop: "2px" }}>{v.icon}</span>
                <div>
                  <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "15px", marginBottom: "6px" }}>{v.title}</h3>
                  <p style={{ color: "var(--text-4)", fontSize: "14px", lineHeight: 1.7, margin: 0 }}>{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* How content is made and checked — T1 Part 3 */}
        <div id="how-content-is-checked" style={{ marginBottom: "64px" }}>
          <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "24px", marginBottom: "16px" }}>How content is made and checked</h2>
          <div style={{ maxWidth: "760px" }}>
            <p style={{ color: "var(--text-2)", fontSize: "15px", lineHeight: 1.8, margin: "0 0 12px" }}>
              We want you to know exactly how far you can trust a page here.
            </p>
            <p style={{ color: "var(--text-2)", fontSize: "15px", lineHeight: 1.8, margin: "0 0 12px" }}>
              <strong>How it is written.</strong> Prepared by the SynfraCore team from hands-on work; AI tools help align, simplify and check the language; people review it. Every page is then checked against official sources, such as exam notifications, the official medical code lists and vendor documentation, and by the automated checks below. Not every page has yet been reviewed by an independent, credentialed subject expert, and we show that openly.
            </p>
            <p style={{ color: "var(--text-2)", fontSize: "15px", lineHeight: 1.8, margin: "0 0 8px" }}>
              <strong>What is checked automatically.</strong> Before the site is updated, automated checks run. If one fails, the update is blocked. Some of them:
            </p>
            <ul style={{ color: "var(--text-2)", fontSize: "15px", lineHeight: 1.8, margin: "0 0 12px", paddingLeft: "22px" }}>
              {contentChecks.map(c => (
                <li key={c.title}><strong>{c.title}:</strong> {c.desc}</li>
              ))}
            </ul>
            <p style={{ color: "var(--text-2)", fontSize: "15px", lineHeight: 1.8, margin: "0 0 12px" }}>
              These checks catch wrong numbers, invalid codes and stale dates. They cannot tell whether an explanation is the best one, or whether a rule was understood correctly. Only a person who knows the subject can do that.
            </p>
            <p style={{ color: "var(--text-2)", fontSize: "15px", lineHeight: 1.8, margin: "0 0 12px" }}>
              <strong>What is not expert-reviewed yet.</strong> Our main healthcare pages (home health coding and the Practice EMR) and our Hindi pages are awaiting expert review. No certified medical coder and no Hindi-medium teacher has signed them off yet. We show this openly: each of those pages has a line at the top with its sources, the date it was last checked, and &ldquo;Expert review: pending&rdquo;. When a real expert reviews a page, the reviewer&apos;s role, credential and review date will appear there.
            </p>
            <p style={{ color: "var(--text-2)", fontSize: "15px", lineHeight: 1.8, margin: "0 0 12px" }}>
              Content may contain mistakes. Always confirm exam dates, codes and rules with the official source.
            </p>
            <p style={{ color: "var(--text-2)", fontSize: "15px", lineHeight: 1.8, margin: 0 }}>
              Found something wrong?{" "}
              <Link href="/contact" style={{ color: "var(--accent)", textDecoration: "underline", fontWeight: 600 }}>Report a mistake</Link>
              .
            </p>
          </div>
        </div>

        {/* CTA */}
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
          <Link href="/academies" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "linear-gradient(135deg, #3B82F6, #8B5CF6)", color: "#fff", padding: "14px 28px", borderRadius: "12px", textDecoration: "none", fontSize: "15px", fontWeight: 700 }}>
            Browse Academies →
          </Link>
          <Link href="/contact" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "var(--bg-1)", border: "1px solid var(--border)", color: "var(--text-2)", padding: "14px 28px", borderRadius: "12px", textDecoration: "none", fontSize: "15px", fontWeight: 600 }}>
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
