import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "What data SynfraCore collects, why, who processes it, and how to ask for access, correction or deletion.",
  path: "/privacy",
});

// CC-TASK-T1 Part 2 — rewritten to match what the code actually does.
// Every factual line below was checked against the code on 2026-12-07; the
// file each one comes from is noted next to it. If you change any of those
// files in a way that changes what data is collected, sent or stored,
// update this page in the same commit.
//
// NOT reviewed by a lawyer (the page says so, visibly). Do not remove that
// note until a real legal review has happened.

const LAST_UPDATED = "12 December 2026";
const CONTACT_EMAIL = "hello@synfracore.com";

const h2: CSSProperties = { fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "20px", color: "var(--text-1)", margin: "0 0 12px" };
const h3: CSSProperties = { fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "15.5px", color: "var(--text-1)", margin: "18px 0 6px" };
const p: CSSProperties = { color: "var(--text-2)", fontSize: "15px", lineHeight: 1.8, margin: "0 0 10px" };
const ul: CSSProperties = { color: "var(--text-2)", fontSize: "15px", lineHeight: 1.8, margin: "0 0 10px", paddingLeft: "22px" };
const a: CSSProperties = { color: "var(--accent)", textDecoration: "underline" };

function Ext({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" style={a}>{children}</a>;
}

function Section({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section style={{ marginBottom: "36px" }}>
      <h2 style={h2}>{n}. {title}</h2>
      {children}
    </section>
  );
}

export default function PrivacyPage() {
  const mail = <a href={`mailto:${CONTACT_EMAIL}`} style={a}>{CONTACT_EMAIL}</a>;

  return (
    <div style={{ maxWidth: "760px", margin: "0 auto", padding: "56px 24px" }}>
      <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(28px,4vw,44px)", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: "8px" }}>Privacy Policy</h1>
      <p style={{ color: "var(--text-3)", fontSize: "14px", marginBottom: "20px" }}>Last updated: {LAST_UPDATED} · Contact: {CONTACT_EMAIL}</p>

      {/* Item 10 — the visible not-legally-reviewed note. */}
      <p role="note" style={{ background: "var(--bg-1)", border: "1px solid var(--border)", borderLeft: "3px solid #F59E0B", borderRadius: "8px", padding: "12px 16px", color: "var(--text-2)", fontSize: "14px", lineHeight: 1.7, marginBottom: "40px" }}>
        <strong>Please note:</strong> This policy is written in plain English and has not yet been reviewed by a lawyer. It describes what our code does today. It is not legal advice.
      </p>

      <Section n={1} title="Who we are">
        <p style={p}>SynfraCore (synfracore.com) is a free learning website. It is built and run by Vishnu B in India, with help from a small team of contributors.</p>
        <ul style={ul}>
          <li>Contact for anything about your data: {mail}</li>
          <li>Grievance Officer: to be named. Until then, send grievances to {mail}.</li>
        </ul>
      </Section>

      <Section n={2} title="What we collect and why">
        <p style={p}>You can read almost every page without an account. We only collect more when you sign in or use a feature that needs it.</p>

        {/* app/api/webhooks/clerk/route.ts, lib/supabase/ensureUser.ts */}
        <h3 style={h3}>Account data (through Clerk)</h3>
        <p style={p}>Sign-in is handled by a company called Clerk. When you create an account, Clerk holds your email address, your name, your profile picture if you have one, and your sign-in details. We keep a copy of your user ID, email, name and picture link in our own database so we can show your dashboard. We use this to sign you in and to keep your progress attached to you.</p>

        {/* lib/supabase/queries.ts, lib/supabase/questionBank.ts, app/onboarding/actions.ts */}
        <h3 style={h3}>Learning data (in Supabase)</h3>
        <p style={p}>If you are signed in, we store these in our database, which is hosted by Supabase:</p>
        <ul style={ul}>
          <li>your answers in the welcome form: what kind of learner you are, your goal, your level, your timeline, and the subjects you picked</li>
          <li>lesson progress, bookmarks and recently opened pages</li>
          <li>quiz attempts and scores</li>
          <li>question-bank attempts: the paper, your answers, your score and the time taken</li>
          <li>practice scores from Practice EMR, Daily 5, interview practice and practice sets: the item, your score and sub-scores (for example coding and medication scores). Not the codes, notes or answers you typed.</li>
          <li>when you were last active</li>
        </ul>
        <p style={p}>When you are signed in, your learning progress and practice scores are saved to your account so they follow you across devices.</p>
        <p style={p}>We use this to show your progress and results. We do not sell it or use it for advertising.</p>

        {/* app/contact/page.tsx (mailto links only), app/api/subscribe/route.ts */}
        <h3 style={h3}>Contact and newsletter</h3>
        <ul style={ul}>
          <li><strong>Contact page:</strong> there is no form. The page opens your own email app. We receive whatever you choose to write in that email.</li>
          <li><strong>Weekly Digest sign-up:</strong> we collect your email address only. It is sent to Resend, our email service, which adds you to our mailing list and sends you a welcome email. To stop the emails, write to {mail} and we will remove you.</li>
        </ul>

        {/* app/api/blog/route.ts */}
        <h3 style={h3}>Blog likes and comments</h3>
        <p style={p}>If you post a comment on a blog article, the name you type and your comment are stored and shown publicly on that article. A like only adds one to a counter. Please do not put private details in a comment.</p>

        {/* app/api/ai/route.ts, app/ai-assistant/AIAssistantClient.tsx, components/tech/SectionContent.tsx */}
        <h3 style={h3}>AI Assistant</h3>
        <p style={p}>The AI Assistant only works when you are signed in. It runs on Cloudflare Workers AI, using an open model (Meta Llama 3.1).</p>
        <ul style={ul}>
          <li><strong>What is sent:</strong> on the AI Assistant page, the messages you type and the earlier messages in that same chat. On a lesson page, the &ldquo;generate with AI&rdquo; button sends only a ready-made request built from the topic name, not text typed by you.</li>
          <li><strong>What is not sent:</strong> your name, email and user ID are not included in what goes to the AI model.</li>
          <li><strong>What we store:</strong> we do not save your questions or the answers on our servers, and our code does not write them to our logs. We only keep one daily number: how many AI requests the whole site has made that day. A lesson&rsquo;s AI answer may be kept in your own browser tab until you close it.</li>
          <li>Cloudflare processes each request to produce the answer. How Cloudflare handles that data is covered by Cloudflare&rsquo;s own terms, linked below.</li>
        </ul>
        <p style={p}>AI answers can be wrong. Please do not type passwords, health details or other private information into the assistant.</p>

        {/* lib/errorLog.ts, app/api/log-error/route.ts, instrumentation.ts, docs/error-logs-schema.sql */}
        <h3 style={h3}>Error logs</h3>
        <p style={p}>When a page crashes, your browser sends us a short report so we can fix it. It contains the error message, technical details of the error, the page address, your browser type, and your user ID if you were signed in. These reports are stored in our database and only the site owner can read them.</p>

        {/* components/NotFoundDiagnosticsBeacon.tsx, app/api/diagnostics/not-found/route.ts */}
        <p style={p}>When you land on a &ldquo;page not found&rdquo; screen, your browser sends the page address, the page you came from and the time. This goes to our hosting logs only, to help us find broken links.</p>

        {/* lib/rateLimit.ts */}
        <h3 style={h3}>IP address</h3>
        <p style={p}>Your IP address reaches our host, Cloudflare, with every request, as it does on any website. We also use it for a short time (from 5 minutes to 1 hour) to count requests and stop abuse of the newsletter form, blog comments and error reports. We do not build a profile from it.</p>

        {/* lib/daily/storage.ts, lib/emr-practice/storage.ts, components/resume-builder/ResumeBuilderClient.tsx,
            components/interview/PracticeClient.tsx, components/tech/ProgressTracker.tsx, components/ThemeProvider.tsx,
            lib/progress/* (G0: signed-in copies of ticks and scores),
            components/blog/BlogReactions.tsx — and `npm run check:resume-offline` */}
        <h3 style={h3}>Data saved in your browser</h3>
        <p style={p}>Some features save data in your browser&rsquo;s own storage (called localStorage). If you are not signed in, this data is never sent to us. It stays on your device, and you can delete it by clearing your browser&rsquo;s site data. If you are signed in, your lesson ticks and practice scores from this list are also saved to your account (see &ldquo;Learning data&rdquo; above); the resume builder, your theme and blog likes never are.</p>
        <ul style={ul}>
          <li>Daily 5: your streak, your daily scores and your chosen track</li>
          <li>Practice EMR: your progress on each case</li>
          <li>Resume Builder: everything you type or upload. The resume builder works offline and makes no network calls. An automated check in our build confirms this.</li>
          <li>Interview practice: your best scores</li>
          <li>&ldquo;Mark as complete&rdquo; ticks on lessons, your light or dark theme, and which blog posts you liked</li>
        </ul>
        <p style={p}>When you are signed out, this data lives only in your browser: we cannot recover it for you, and it does not move to another device.</p>
      </Section>

      {/* app/layout.tsx — beacon renders only when NEXT_PUBLIC_CF_BEACON_TOKEN is set at build time. No GA code anywhere. */}
      <Section n={3} title="Analytics">
        <p style={p}>We use <strong>Cloudflare Web Analytics</strong> to count page visits. It does not use cookies and does not store a lasting identifier in your browser. It gives us totals, such as how many times a page was opened. It does not tell us who you are.</p>
        <p style={p}>We do not use Google Analytics, advertising trackers or tracking pixels.</p>
      </Section>

      {/* Clerk cookie names from @clerk/backend's own constants; googtrans from components/layout/Navbar.tsx. */}
      <Section n={4} title="Cookies">
        <p style={p}>We use only the cookies needed to make the site work. We set no advertising cookies and no analytics cookies.</p>
        <ul style={ul}>
          <li><strong>Sign-in cookies (Clerk):</strong> <code>__session</code> and <code>__client_uat</code> keep you signed in. Clerk may set a few more cookies of its own on its sign-in domain. These exist only if you sign in.</li>
          <li><strong>Translation cookie:</strong> <code>googtrans</code> remembers the language you picked in the translate menu. It is set only if you pick a language.</li>
        </ul>
        <p style={p}>Your light or dark theme is saved in browser storage, not in a cookie. If you block the sign-in cookies, you cannot sign in, but you can still read the site.</p>
      </Section>

      <Section n={5} title="Who processes your data">
        <p style={p}>We do not sell your personal data. We share it only with the companies that run parts of the site for us:</p>
        <ul style={ul}>
          <li><strong>Clerk</strong> — sign-in and account management. <Ext href="https://clerk.com/legal/privacy">Clerk privacy policy</Ext></li>
          <li><strong>Supabase</strong> — our database: your profile copy, learning data and error logs. <Ext href="https://supabase.com/privacy">Supabase privacy policy</Ext></li>
          <li><strong>Cloudflare</strong> — hosting, security, page-visit analytics, the AI Assistant, and storage for blog comments. <Ext href="https://www.cloudflare.com/privacypolicy/">Cloudflare privacy policy</Ext></li>
          <li><strong>Resend</strong> — sending the Weekly Digest and holding the mailing list. <Ext href="https://resend.com/legal/privacy-policy">Resend privacy policy</Ext></li>
          {/* components/layout/Navbar.tsx loads translate.google.com/translate_a/element.js only when the language menu is first opened, or at page load if the googtrans cookie is already set (CC-TASK-T1b Fix 6) */}
          <li><strong>Google Translate</strong> — the translate menu at the top of the site. To make that menu work, your browser loads a small script from Google only when you open the language menu (or if you chose a language earlier), so Google then receives your IP address and browser details. If you pick a language, the page text is sent to Google to be translated. <Ext href="https://policies.google.com/privacy">Google privacy policy</Ext></li>
        </ul>
        <p style={p}>These companies run servers in several countries. Your data may be processed outside India.</p>
        <p style={p}>We may also share data if the law requires it.</p>
      </Section>

      <Section n={6} title="Your rights">
        <p style={p}>India&rsquo;s Digital Personal Data Protection Act, 2023 (the DPDP Act) gives you these rights over your personal data:</p>
        <ul style={ul}>
          <li><strong>Access:</strong> ask what personal data we hold about you and what we do with it</li>
          <li><strong>Correction:</strong> ask us to fix or update data that is wrong or incomplete</li>
          <li><strong>Erasure:</strong> ask us to delete your data</li>
          <li><strong>Grievance:</strong> complain to us about how we handle your data, and expect an answer</li>
        </ul>
        <p style={p}>To use any of these rights, email {mail} from the email address on your account. Tell us what you need. We will reply as soon as we can.</p>
        <p style={p}>The DPDP Rules were notified in November 2025. Most of the duties in them apply from May 2027. We are preparing for them, and we will update this page as we do.</p>
      </Section>

      <Section n={7} title="Children">
        <p style={p}>Some of our content is for school students. Under India&rsquo;s DPDP Act, anyone under 18 is a child. Children should use SynfraCore with a parent&rsquo;s or guardian&rsquo;s permission. Signing up for an account is meant for users 18+ or with parental consent.</p>
        <p style={p}>You do not need an account to read lessons or to use Daily 5, the practice questions, the Practice EMR or the Resume Builder.</p>
        <p style={p}>If you are a parent or guardian and you think your child has made an account without your permission, email {mail} and we will delete it.</p>
      </Section>

      {/* app/api/webhooks/clerk/route.ts (user.deleted -> users row delete), docs/*-schema.sql (ON DELETE CASCADE),
          docs/error-logs-schema.sql (user_id has no foreign key, so it is not removed automatically). */}
      <Section n={8} title="How long we keep data, and deletion">
        <p style={p}>We keep your account and learning data for as long as you have an account.</p>
        <p style={p}>To delete your account and data, email {mail} from the email address on your account. We will delete it within 30 days. That covers:</p>
        <ul style={ul}>
          <li>your Clerk account</li>
          <li>your profile and all learning data in our database</li>
          <li>your email on the Weekly Digest list, if you subscribed</li>
          <li>your user ID on any saved error reports</li>
          <li>blog comments you posted, if you tell us which ones</li>
        </ul>
        <p style={p}>Today, part of this is done by hand. We are working on a self-service delete button.</p>
        <p style={p}>Error reports have no automatic delete date yet. Data saved only in your browser is under your control: clear your browser&rsquo;s site data to remove it.</p>
      </Section>

      <Section n={9} title="Changes to this policy">
        <p style={p}>We will update this page when what we do changes. The date at the top shows the latest update.</p>
        <p style={p}>Last updated: {LAST_UPDATED}</p>
      </Section>

      <p style={{ ...p, color: "var(--text-3)", fontSize: "14px", borderTop: "1px solid var(--border)", paddingTop: "20px" }}>
        This policy is written in plain English and has not yet been reviewed by a lawyer. See also our <Link href="/terms" style={a}>Terms of Service</Link>.
      </p>
    </div>
  );
}
