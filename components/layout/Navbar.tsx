"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef, useMemo, Fragment } from "react";
import { Menu, X, ChevronDown, ChevronRight, Search, Globe, LayoutDashboard, LogIn, Wrench, GraduationCap, Leaf, Landmark, Map } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useTheme } from "@/components/ThemeProvider";
import { academies } from "@/lib/data/academies";
import Image from "next/image";
import { useAuth, SignInButton, UserButton } from "@clerk/nextjs";
import TechIcon from "@/components/icons/TechIcon";
import { TOP_UTILITY_BAR_HEIGHT } from "@/components/layout/TopUtilityBar";

// Minimal shape for the untyped third-party Google Translate widget global —
// only the members this component actually touches.
type GoogleTranslateWindow = Window & {
  __gtLoaded?: boolean;
  googleTranslateElementInit?: () => void;
  google?: { translate: { TranslateElement: new (opts: Record<string, unknown>, id: string) => unknown } };
};

// CC-TASK-T1b Fix 6: Google's translate script is loaded on demand, not on
// every page. Loading it makes the visitor's browser contact Google, so it
// now happens only (a) the first time the visitor opens the language menu,
// or (b) at page load when a "googtrans" cookie shows they already picked a
// language on an earlier visit — otherwise their translation would stop.
// Safe to call more than once: __gtLoaded makes every later call a no-op.
// app/privacy/page.tsx section 5 describes exactly this — keep them in step.
function loadGoogleTranslate() {
  if (typeof window === "undefined") return;
  const w = window as GoogleTranslateWindow;
  if (w.__gtLoaded) return;
  w.__gtLoaded = true;
  w.googleTranslateElementInit = function () {
    try { new w.google!.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, "google_translate_element"); } catch {}
  };
  const s = document.createElement("script");
  s.src = "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  s.async = true; s.defer = true;
  document.head.appendChild(s);
}

// True when the visitor chose a language earlier (translate() below sets
// "googtrans=/en/<code>"; choosing English clears it).
function hasChosenLanguage() {
  return typeof document !== "undefined" && /(?:^|;\s*)googtrans=\/[^;]+/.test(document.cookie);
}

// ── Language Switcher ─────────────────────────────────────
function LanguageSwitcher() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const langs = [
    { code: "", label: "English" }, { code: "te", label: "తెలుగు" },
    { code: "hi", label: "हिंदी" }, { code: "kn", label: "ಕನ್ನಡ" },
    { code: "ta", label: "தமிழ்" }, { code: "ml", label: "മലയാളം" },
    { code: "ar", label: "العربية" }, { code: "es", label: "Español" },
    { code: "fr", label: "Français" }, { code: "de", label: "Deutsch" },
  ];
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const translate = (code: string) => {
    setOpen(false);
    if (!code) {
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname}`;
    } else {
      document.cookie = `googtrans=/en/${code}`;
      document.cookie = `googtrans=/en/${code}; domain=${window.location.hostname}`;
    }
    window.location.reload();
  };
  return (
    <div ref={ref} style={{ position: "relative", flexShrink: 0 }}>
      <div id="google_translate_element" style={{ display: "none" }} />
      <button onClick={() => { loadGoogleTranslate(); setOpen(o => !o); }} title="Translate" style={{ display: "flex", alignItems: "center", gap: "4px", background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "7px", padding: "5px 8px", cursor: "pointer", color: "var(--text-3)", fontFamily: "inherit" }}>
        <Globe size={14} /><ChevronDown size={10} />
      </button>
      {open && (
        <div className="notranslate" style={{ position: "absolute", top: "calc(100% + 6px)", right: 0, background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "10px", boxShadow: "0 12px 32px rgba(0,0,0,0.25)", zIndex: 600, minWidth: "150px", maxHeight: "280px", overflowY: "auto" }}>
          {langs.map(l => (
            <button key={l.code} onClick={() => translate(l.code)} translate="no"
              style={{ display: "block", width: "100%", padding: "8px 14px", background: "none", border: "none", borderBottom: "1px solid var(--border)", cursor: "pointer", color: "var(--text-2)", fontSize: "13px", fontFamily: "inherit", textAlign: "left" }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "var(--bg-1)"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "none"}
            >{l.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Desktop Search ────────────────────────────────────────
function SearchBox() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<{ name: string; href: string; color: string; domain: string; tags: string[] }[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const searchIndex = useMemo(() => {
    const idx: { name: string; tags: string[]; description: string; href: string; color: string; domain: string; academy: string }[] = [];
    for (const a of academies) {
      for (const d of (a.domains || [])) {
        for (const t of (d.technologies || [])) {
          idx.push({ name: t.name, tags: t.tags || [], description: t.description || "", href: `/academies/${a.slug}/${t.slug}`, color: a.color, domain: d.name, academy: a.title });
        }
      }
    }
    return idx;
  }, []);
  useEffect(() => {
    if (!q.trim()) { setResults([]); setOpen(false); return; }
    const lq = q.toLowerCase();
    const hits = searchIndex.filter(t => t.name.toLowerCase().includes(lq) || t.tags.some(tg => tg.toLowerCase().includes(lq)) || t.description.toLowerCase().includes(lq) || t.academy.toLowerCase().includes(lq) || t.domain.toLowerCase().includes(lq)).slice(0, 7).map(t => ({ name: t.name, href: t.href, color: t.color, domain: t.domain, tags: t.tags }));
    setResults(hits);
    setOpen(hits.length > 0);
  }, [q, searchIndex]);
  return (
    <div ref={ref} style={{ position: "relative" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "7px", background: "var(--bg-2)", border: `1px solid ${open ? "#3B82F6" : "var(--border)"}`, borderRadius: "8px", padding: "5px 10px", width: "210px", transition: "border-color 0.15s" }}>
        <Search size={13} color="var(--text-4)" />
        <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} onFocus={() => results.length > 0 && setOpen(true)} placeholder="Search topics, exams, tools..." style={{ background: "none", border: "none", outline: "none", fontSize: "13px", color: "var(--text-1)", width: "100%", fontFamily: "inherit" }} />
        {q && <button onClick={() => { setQ(""); setResults([]); setOpen(false); inputRef.current?.focus(); }} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-4)", padding: "0", display: "flex" }}><X size={12} /></button>}
      </div>
      {open && results.length > 0 && (
        <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, width: "300px", background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "12px", boxShadow: "0 16px 40px rgba(0,0,0,0.2)", zIndex: 500, overflow: "hidden" }}>
          <div style={{ padding: "6px 12px 4px", fontSize: "10px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-4)" }}>{results.length} result{results.length !== 1 ? "s" : ""}</div>
          {results.map((r, i) => (
            <Link key={i} href={r.href} prefetch={false} onClick={() => { setOpen(false); setQ(""); }} style={{ display: "flex", alignItems: "flex-start", gap: "10px", padding: "9px 12px", textDecoration: "none", borderTop: "1px solid var(--border)" }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "var(--bg-1)"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: r.color, flexShrink: 0, marginTop: "5px" }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-1)" }}>{r.name}</div>
                <div style={{ fontSize: "11px", color: "var(--text-4)", marginTop: "1px" }}>{r.domain}</div>
                <div style={{ display: "flex", gap: "3px", flexWrap: "wrap", marginTop: "3px" }}>{r.tags.slice(0, 3).map((tag, ti) => <span key={ti} style={{ fontSize: "10px", padding: "1px 5px", borderRadius: "4px", background: `${r.color}18`, color: r.color, fontWeight: 600 }}>{tag}</span>)}</div>
              </div>
              <span style={{ fontSize: "11px", color: r.color, fontWeight: 700, flexShrink: 0, marginTop: "2px" }}>→</span>
            </Link>
          ))}
          <Link href="/academies" prefetch={false} onClick={() => { setOpen(false); setQ(""); }} style={{ display: "block", padding: "8px 12px", textAlign: "center", borderTop: "1px solid var(--border)", fontSize: "12px", color: "#3B82F6", fontWeight: 600, textDecoration: "none" }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "var(--bg-1)"}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
            Browse all academies →
          </Link>
        </div>
      )}
    </div>
  );
}

// ── Mobile Search Overlay ─────────────────────────────────
function MobileSearchOverlay({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<{ name: string; href: string; color: string; domain: string }[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchIndex = useMemo(() => {
    const idx: { name: string; tags: string[]; description: string; href: string; color: string; domain: string; academy: string }[] = [];
    for (const a of academies) {
      for (const d of (a.domains || [])) {
        for (const t of (d.technologies || [])) {
          idx.push({ name: t.name, tags: t.tags || [], description: t.description || "", href: `/academies/${a.slug}/${t.slug}`, color: a.color, domain: d.name, academy: a.title });
        }
      }
    }
    return idx;
  }, []);
  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);
  useEffect(() => {
    if (!q.trim()) { setResults([]); return; }
    const lq = q.toLowerCase();
    setResults(searchIndex.filter(t => t.name.toLowerCase().includes(lq) || t.tags.some(tg => tg.toLowerCase().includes(lq)) || t.academy.toLowerCase().includes(lq) || t.domain.toLowerCase().includes(lq)).slice(0, 8).map(t => ({ name: t.name, href: t.href, color: t.color, domain: t.domain })));
  }, [q, searchIndex]);
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 10000, display: "flex", flexDirection: "column", padding: "60px 16px 24px", backdropFilter: "blur(4px)" }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ background: "var(--bg-1)", borderRadius: "14px", overflow: "hidden", maxHeight: "70vh", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", gap: "10px", padding: "12px 14px", alignItems: "center", borderBottom: "1px solid var(--border)" }}>
          <Search size={16} color="var(--text-4)" />
          <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} placeholder="Search topics, exams, tools..." style={{ background: "none", border: "none", outline: "none", fontSize: "15px", color: "var(--text-1)", flex: 1, fontFamily: "inherit" }} />
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-3)", padding: "4px", display: "flex" }}><X size={18} /></button>
        </div>
        <div style={{ overflowY: "auto" }}>
          {results.length > 0 ? results.map((r, i) => (
            <Link key={i} href={r.href} prefetch={false} onClick={onClose} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px 14px", textDecoration: "none", borderBottom: "1px solid var(--border)" }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "var(--bg-2)"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: r.color, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-1)" }}>{r.name}</div>
                <div style={{ fontSize: "11px", color: "var(--text-4)" }}>{r.domain}</div>
              </div>
              <span style={{ marginLeft: "auto", fontSize: "12px", color: r.color, fontWeight: 700 }}>→</span>
            </Link>
          )) : q ? (
            <div style={{ padding: "24px", textAlign: "center", color: "var(--text-4)", fontSize: "14px" }}>No results for &quot;{q}&quot;</div>
          ) : (
            <div style={{ padding: "24px", textAlign: "center", color: "var(--text-4)", fontSize: "14px" }}>Start typing to search…</div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Constants ─────────────────────────────────────────────
// `sub`: a small menu under the link (desktop: on hover/focus; phone
// drawer: indented links). Rendered only once opened, like the Academies
// menu (PERF2), so it adds nothing to every page's server HTML.
type NavLink = { n: string; h: string; sub?: { n: string; h: string }[] };
const NAV_LINKS: NavLink[] = [
  { n: "Roadmaps", h: "/roadmaps" }, { n: "Daily 5", h: "/daily" }, { n: "Labs", h: "/labs" },
  { n: "Certifications", h: "/certifications" },
  { n: "Interview", h: "/interview", sub: [{ n: "Interview Hub", h: "/interview" }, { n: "Prep workbooks", h: "/prep" }] },
  { n: "PYQs", h: "/pyqs" },
  { n: "AI Assistant", h: "/ai-assistant" }, { n: "Career", h: "/career" },
];

// Dropdown groups — 4 semantically correct columns
const GROUPS = [
  {
    label: "Tech & Engineering", color: "#3B82F6", icon: Wrench,
    slugs: ["devops", "cloud", "databases", "ai", "data", "security", "telecom", "aerospace", "vlsi", "web-dev"],
  },
  {
    label: "Education & Exams", color: "#F59E0B", icon: GraduationCap,
    slugs: ["education", "exams", "state-psc", "central-exams", "professional-certs"],
  },
  {
    label: "Health & Life Skills", color: "#F43F5E", icon: Leaf,
    slugs: ["healthcare", "essentials", "agriculture"],
  },
  {
    label: "Professional & Law", color: "#8B5CF6", icon: Landmark,
    slugs: ["law", "finance", "economics", "entrepreneurship"],
  },
];

// GROUPS is a hand-curated categorization, deliberately separate from
// academies.ts (the 4-column layout needs a fixed grouping, not just "all
// academies in array order") — but that means a new academy added to
// academies.ts does NOT automatically appear in this dropdown; its slug
// has to be added to one of the groups above by hand. This already
// happened once silently: Aerospace shipped without a GROUPS entry and
// was missing from this dropdown (though still present in the mobile
// drawer below, which does read academies.ts directly) until caught and
// fixed alongside VLSI's launch. This dev-only check catches the next
// occurrence immediately instead of relying on someone noticing a
// hover-menu gap.
if (process.env.NODE_ENV !== "production") {
  const groupedSlugs = new Set(GROUPS.flatMap((g) => g.slugs));
  const missing = academies.map((a) => a.slug).filter((slug) => !groupedSlugs.has(slug));
  if (missing.length > 0) {
    console.warn(
      `[Navbar] ${missing.length} academy slug(s) exist in academies.ts but are missing from GROUPS in components/layout/Navbar.tsx, so they won't appear in the desktop dropdown: ${missing.join(", ")}`
    );
  }
}

// ── Main Navbar ───────────────────────────────────────────
export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [expandedAcademy, setExpandedAcademy] = useState<string | null>(null);
  const [dropOpen, setDropOpen] = useState(false);
  // PERF2 (2026-12-16): the Academies mega-menu and the phone drawer render
  // their contents only from the first time they are opened. Before, both
  // were in every page's server HTML (~50-60 KB per page, every cache hit
  // parses it — docs/perf/slow-pages-2026-12.md). Once mounted they stay
  // mounted, so the open/close transitions still run.
  const [dropMounted, setDropMounted] = useState(false);
  const [drawerMounted, setDrawerMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const dropWrapRef = useRef<HTMLDivElement>(null);
  const dropTriggerRef = useRef<HTMLButtonElement>(null);
  const dropMenuRef = useRef<HTMLDivElement>(null);
  const focusFirstItem = useRef(false);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  // Phase 5: the Interview link's small menu (desktop). Null = closed.
  // No wrapper element around the link (that would add bytes to every
  // page): the menu is placed under the link, against the header (the
  // nearest positioned ancestor), from the link's position when it opens.
  const [subOpen, setSubOpen] = useState<{ n: string; left: number } | null>(null);
  const subTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const headerRef = useRef<HTMLElement>(null);
  const subMenuRef = useRef<HTMLDivElement>(null);
  const openSub = (n: string, el: HTMLElement) => {
    clearTimeout(subTimer.current);
    const left = el.getBoundingClientRect().left - (headerRef.current?.getBoundingClientRect().left ?? 0);
    setSubOpen({ n, left });
  };
  const closeSubSoon = () => { subTimer.current = setTimeout(() => setSubOpen(null), 200); };
  // Focus moving into the menu keeps it open; anywhere else closes it (the
  // link's own onFocus reopens it on Shift+Tab back).
  const closeSubOnBlur = (e: React.FocusEvent) => { if (!subMenuRef.current?.contains(e.relatedTarget as Node | null)) setSubOpen(null); };
  const openDrop = () => { clearTimeout(dropTimer.current); setDropMounted(true); setDropOpen(true); };
  const closeDropSoon = () => { dropTimer.current = setTimeout(() => setDropOpen(false), 200); };
  const { isLoaded, isSignedIn } = useAuth();
  const { theme } = useTheme();
  const pathname = usePathname();
  // Phase D4 Part 2: hide Google Translate on /hi/** only — those pages are
  // hand-written Hindi, and letting the widget "translate" them into some
  // other language (or re-translate them into English) risks mangling
  // intentionally simple, verified wording. It stays on every other page.
  const isHindiPilotRoute = pathname?.startsWith("/hi");
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  // Google Translate: at page load, only for a visitor who already picked a
  // language (see loadGoogleTranslate above). Everyone else gets the script
  // only if they open the language menu.
  useEffect(() => {
    if (hasChosenLanguage()) loadGoogleTranslate();
  }, []);

  useEffect(() => {
    document.body.style.overflow = (mobileOpen || searchOpen) ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen, searchOpen]);

  // Close drawer on Escape
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // Keyboard users: Escape from inside the open menu returns focus to its trigger.
        if (dropMenuRef.current?.contains(document.activeElement)) dropTriggerRef.current?.focus();
        setMobileOpen(false); setSearchOpen(false); setExpandedAcademy(null); setDropOpen(false);
      }
    };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, []);

  // A click outside the trigger and the menu closes the menu (it can now be
  // opened by click/keyboard, not only by hover).
  useEffect(() => {
    if (!dropOpen) return;
    const fn = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!dropWrapRef.current?.contains(t) && !dropMenuRef.current?.contains(t)) setDropOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [dropOpen]);

  // Opened from the keyboard: move focus to the first menu item.
  useEffect(() => {
    if (dropOpen && focusFirstItem.current) {
      focusFirstItem.current = false;
      dropMenuRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    }
  }, [dropOpen, dropMounted]);

  // Drawer: focus its close button when it opens; back to the hamburger when it closes.
  const drawerWasOpen = useRef(false);
  useEffect(() => {
    if (mobileOpen) { drawerWasOpen.current = true; drawerCloseRef.current?.focus(); }
    else if (drawerWasOpen.current) { drawerWasOpen.current = false; hamburgerRef.current?.focus(); }
  }, [mobileOpen, drawerMounted]);

  const academyMap = useMemo(() => Object.fromEntries(academies.map(a => [a.slug, a])), []);
  const closeDrawer = () => { setMobileOpen(false); setExpandedAcademy(null); };
  const openDrawer = () => { setDrawerMounted(true); setMobileOpen(true); };

  return (
    <>
      <header ref={headerRef} style={{ position: "fixed", top: `${TOP_UTILITY_BAR_HEIGHT}px`, left: 0, right: 0, zIndex: 9999, background: "var(--bg-1)", backdropFilter: "blur(16px)", borderBottom: "1px solid var(--border)", boxShadow: scrolled ? "0 2px 20px rgba(0,0,0,0.12)" : "none", transition: "box-shadow 0.2s" }}>
        <div style={{ maxWidth: "1300px", margin: "0 auto", padding: "0 16px", height: scrolled ? "48px" : "60px", transition: "height 0.2s ease", display: "flex", alignItems: "center", gap: "6px" }}>
          <Link href="/" prefetch={false} style={{ textDecoration: "none", flexShrink: 0, lineHeight: 0, marginRight: "4px" }}>
            <div className="logo-wrapper">
              {/* Full lockup (mark + "Synfracore" wordmark on a rounded card).
                  Two theme-specific source files — each already has its 4
                  outer corners keyed to transparent, so only the rounded
                  card itself shows against the navbar, no square artifact. */}
              {/* width/height match the real files (378x300 / 377x300) —
                  both were 2339x1857/2329x1851 source PNGs, resized
                  2026-09-13 (perf audit: this component's `priority` prop
                  meant this image was preloaded, competing with the LCP
                  font for bandwidth, while only ever rendering at 42px
                  tall — 355KB/249KB down to ~11KB/10KB, same visual
                  output, verified directly). */}
              <Image src={theme === "light" ? "/logo-light-full.png" : "/logo-dark-full.png"} alt="SynfraCore" width={378} height={300} priority
                className={`logo-pill${scrolled ? " is-hidden" : ""}`}
                style={{ height: "42px", width: "auto" }} />
              <div className={`logo-mark${scrolled ? " is-visible" : ""}`}>
                {/* Transparent, card-free mark — gradient-filled glyph, no
                    bounding box, reads on both light and dark themes since
                    it's colored rather than a plain white cutout. */}
                <Image src="/logo-ac-mark-transparent.png" alt="" width={128} height={128} priority style={{ height: "26px", width: "26px" }} />
                <span>Synfracore</span>
              </div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="desktop-nav" style={{ display: "flex", alignItems: "center", flex: 1, gap: "1px" }}>
            <div ref={dropWrapRef} onMouseEnter={openDrop} onMouseLeave={closeDropSoon} style={{ position: "relative" }}>
              <button ref={dropTriggerRef} type="button" aria-haspopup="true" aria-expanded={dropOpen} aria-controls="nav-academies-menu"
                onClick={(e) => {
                  // e.detail === 0: activated by keyboard (Enter/Space) — toggles.
                  // A pointer click only ever opens: hover has already opened the
                  // menu by the time the click lands (and a tap fires mouseenter
                  // first), so toggling would close it under the cursor. Pointer
                  // users close it by leaving, clicking outside, or Escape.
                  if (e.detail === 0) {
                    if (dropOpen) { setDropOpen(false); return; }
                    focusFirstItem.current = true;
                  }
                  openDrop();
                }}
                onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); focusFirstItem.current = true; openDrop(); } }}
                style={{ display: "flex", alignItems: "center", gap: "3px", color: dropOpen ? "var(--text-1)" : "var(--text-3)", fontSize: "13px", fontWeight: 500, padding: "5px 9px", borderRadius: "7px", background: dropOpen ? "var(--bg-2)" : "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
                Academies <ChevronDown size={11} style={{ transform: dropOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
              </button>
            </div>
            {NAV_LINKS.map(item => (
              <Fragment key={item.n}>
                <Link href={item.h} prefetch={false} style={{ color: "var(--text-3)", fontSize: "13px", fontWeight: 500, padding: "5px 9px", borderRadius: "7px", textDecoration: "none", whiteSpace: "nowrap" }}
                  onMouseEnter={e => { (e.target as HTMLElement).style.color = "var(--text-1)"; (e.target as HTMLElement).style.background = "var(--bg-2)"; if (item.sub) openSub(item.n, e.currentTarget); }}
                  onMouseLeave={e => { (e.target as HTMLElement).style.color = "var(--text-3)"; (e.target as HTMLElement).style.background = "transparent"; if (item.sub) closeSubSoon(); }}
                  onFocus={item.sub ? (e => openSub(item.n, e.currentTarget)) : undefined}
                  onBlur={item.sub ? closeSubOnBlur : undefined}
                  onKeyDown={item.sub ? (e => { if (e.key === "Escape") setSubOpen(null); }) : undefined}
                >{item.n}</Link>
                {/* The menu exists only while open: no server HTML on any page.
                    Tab from the link moves into it; Escape or leaving closes it. */}
                {item.sub && subOpen?.n === item.n && (
                  <div ref={subMenuRef} data-nav-menu="interview"
                    onMouseEnter={() => clearTimeout(subTimer.current)} onMouseLeave={closeSubSoon}
                    onBlur={closeSubOnBlur} onKeyDown={e => { if (e.key === "Escape") setSubOpen(null); }}
                    style={{ position: "absolute", top: "100%", left: `${subOpen.left}px`, minWidth: "180px", background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "10px", boxShadow: "0 12px 30px rgba(0,0,0,0.16)", padding: "6px", zIndex: 300 }}>
                    {item.sub.map(s => (
                      <Link key={s.h} href={s.h} prefetch={false} onClick={() => setSubOpen(null)}
                        style={{ display: "block", padding: "7px 10px", borderRadius: "7px", fontSize: "13px", fontWeight: 500, color: "var(--text-2)", textDecoration: "none", whiteSpace: "nowrap" }}
                        onMouseEnter={e => { e.currentTarget.style.background = "var(--bg-1)"; }}
                        onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
                        {s.n}
                      </Link>
                    ))}
                  </div>
                )}
              </Fragment>
            ))}
          </nav>

          {/* Right controls */}
          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0, marginLeft: "auto" }}>
            <div className="desktop-nav"><SearchBox /></div>
            {!isHindiPilotRoute && <LanguageSwitcher />}
            <ThemeToggle />
            {!isLoaded ? (
              // Perf audit finding (2026-09-13): this whole block used to
              // render nothing at all until Clerk's isLoaded flag resolved,
              // then pop in a Sign In button (or Dashboard link + UserButton)
              // — a real, measured layout shift every cold load, since
              // "Start Learning" right after this slot in the DOM has
              // nothing to hold its position steady until then. Reserving
              // the signed-out button's exact box (same style object, just
              // invisible) instead of rendering nothing means the space is
              // already claimed before Clerk resolves, so the real content
              // swap causes no reflow. Signed-out is the right shape to
              // reserve for, not just the common case: a synthetic
              // Lighthouse/CWV run is always a fresh, signed-out session.
              <>
                <button className="desktop-nav" aria-hidden="true" tabIndex={-1} style={{ background: "none", border: "1px solid var(--border)", borderRadius: "7px", padding: "5px 12px", fontSize: "13px", fontWeight: 600, fontFamily: "inherit", visibility: "hidden", whiteSpace: "nowrap" }}>
                  Sign In
                </button>
                <button className="mobile-only" aria-hidden="true" tabIndex={-1} style={{ background: "none", border: "1px solid var(--border)", padding: "6px 8px", borderRadius: "8px", visibility: "hidden" }}>
                  <LogIn size={18} />
                </button>
              </>
            ) : (isSignedIn ? (
              <>
                <Link prefetch={false} href="/dashboard" className="desktop-nav" style={{ display: "flex", alignItems: "center", gap: "5px", color: "var(--text-2)", fontSize: "13px", fontWeight: 600, padding: "5px 10px", borderRadius: "7px", textDecoration: "none", whiteSpace: "nowrap" }}>
                  <LayoutDashboard size={14} /> Dashboard
                </Link>
                {/* Mobile: dashboard icon — same auth-state visibility as the desktop link, not buried in the drawer */}
                <Link prefetch={false} href="/dashboard" className="mobile-only" aria-label="Dashboard" style={{ background: "none", border: "1px solid var(--border)", color: "var(--text-2)", padding: "6px 8px", borderRadius: "8px" }}>
                  <LayoutDashboard size={18} />
                </Link>
                <UserButton />
              </>
            ) : (
              <>
                <SignInButton mode="modal">
                  <button className="desktop-nav" style={{ background: "none", border: "1px solid var(--border)", borderRadius: "7px", padding: "5px 12px", fontSize: "13px", fontWeight: 600, color: "var(--text-2)", cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" }}>
                    Sign In
                  </button>
                </SignInButton>
                {/* Mobile: sign-in icon — was only reachable via the hamburger drawer before, one tap away now like everything else in this bar */}
                <SignInButton mode="modal">
                  <button className="mobile-only" aria-label="Sign In" style={{ background: "none", border: "1px solid var(--border)", cursor: "pointer", color: "var(--text-2)", padding: "6px 8px", borderRadius: "8px", fontFamily: "inherit" }}>
                    <LogIn size={18} />
                  </button>
                </SignInButton>
              </>
            ))}
            <Link href="/academies" className="desktop-nav btn-primary" style={{ padding: "6px 14px", fontSize: "13px", borderRadius: "7px", whiteSpace: "nowrap" }}>Start Learning</Link>
            {/* Mobile: search icon */}
            <button className="mobile-only" onClick={() => setSearchOpen(true)} aria-label="Search" style={{ background: "none", border: "1px solid var(--border)", cursor: "pointer", color: "var(--text-2)", padding: "6px 8px", borderRadius: "8px" }}>
              <Search size={18} />
            </button>
            {/* Mobile: hamburger — toggles on/off */}
            <button className="mobile-only" ref={hamburgerRef} type="button"
              onClick={() => { if (mobileOpen) { closeDrawer(); } else { openDrawer(); } }}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen} aria-controls="nav-drawer"
              style={{ background: "none", border: "1px solid var(--border)", cursor: "pointer", color: "var(--text-2)", padding: "6px 8px", borderRadius: "8px" }}>
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Desktop mega dropdown — single unified grid. Always mounted (not
            {dropOpen && (...)}) so opacity/transform can transition —
            a hard conditional mount/unmount, which is what this had before,
            has no way to animate an entrance; Stripe's and Squarespace's
            hover-reveal menus both rely on exactly this "mounted but
            invisible, then faded/slid in" mechanic. pointerEvents:"none"
            while closed keeps it from intercepting hover/click when hidden.

            MOBILE REGRESSION FIX (2026-09-17): this always-mounted panel is
            only ever opened via desktop-only mouse hover on the (mobile-
            hidden) "Academies" trigger, so dropOpen can never become true on
            mobile through normal interaction -- but unlike .desktop-nav
            (which gets a real `display:none` below 1024px), this div had NO
            mobile-hide rule at all, relying purely on opacity:0 +
            pointerEvents:"none" to stay invisible. A real-device screenshot
            showed exactly the failure mode that combination invites on
            mobile WebKit: this panel's content -- including its new tinted
            icon badges from the same commit -- visually ghosting/overlapping
            the header, a known Safari/WebKit stacking-context quirk with
            opacity+transform elements sitting inside a position:fixed
            ancestor that also has backdrop-filter (this header does). Adding
            the `.mega-dropdown` class below and a real `display:none` media
            rule (matching .desktop-nav's existing, proven pattern) removes
            it from rendering entirely on mobile, not just visually. */}
        <div className="mega-dropdown" id="nav-academies-menu" data-nav-menu="academies" ref={dropMenuRef}
          onMouseEnter={openDrop} onMouseLeave={closeDropSoon}
          aria-hidden={!dropOpen}
          // T1 Part 4 (a11y): the closed dropdown is only faded out (opacity 0),
          // so its links were still reachable by Tab while invisible and hidden
          // from screen readers (axe: aria-hidden-focus). inert takes them out
          // of the tab order and click targets until it opens.
          inert={!dropOpen}
          style={{
            position: "absolute", left: 0, right: 0, top: "100%", background: "var(--bg-2)",
            borderBottom: "2px solid var(--border)", boxShadow: "0 20px 50px rgba(0,0,0,0.18)", zIndex: 300,
            padding: "16px 32px 12px",
            opacity: dropOpen ? 1 : 0,
            transform: dropOpen ? "translateY(0)" : "translateY(-6px)",
            pointerEvents: dropOpen ? "auto" : "none",
            transition: "opacity 0.18s ease, transform 0.18s ease",
          }}>
          {dropMounted && (
          <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
            {/* 4 independent columns — each group owns its header + items.
                gap widened 20->28 and each column gets a persistent tinted
                left border (not just a header-only color cue) — both purely
                about giving 4 categories more visual separation, same
                information as before. */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0 28px" }}>
              {GROUPS.map(group => (
                <div key={group.label} style={{ borderLeft: `2px solid ${group.color}40`, paddingLeft: "12px" }}>
                  {/* Column header — icon now sits in a tinted rounded badge
                      instead of a bare 12px line icon, which had no visual
                      weight of its own next to the label. */}
                  <div style={{ display: "flex", alignItems: "center", gap: "7px", marginBottom: "10px", paddingBottom: "8px", borderBottom: `1px solid ${group.color}30` }}>
                    <div style={{ width: "22px", height: "22px", borderRadius: "7px", background: `${group.color}18`, border: `1px solid ${group.color}35`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <group.icon size={13} color={group.color} />
                    </div>
                    <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", color: group.color }}>
                      {group.label}
                    </span>
                  </div>
                  {/* Items in this column */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "1px" }}>
                    {group.slugs.map(slug => {
                      const a = academyMap[slug];
                      if (!a) return null;
                      return (
                        <Link key={a.slug} href={`/academies/${a.slug}`} prefetch={false} onClick={() => setDropOpen(false)}
                          style={{ textDecoration: "none", padding: "7px 9px", borderRadius: "7px", display: "flex", alignItems: "center", gap: "7px" }}
                          onMouseEnter={e => { e.currentTarget.style.background = `${a.color}14`; }}
                          onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
                          <span style={{ fontSize: "13px", flexShrink: 0 }}>{a.icon}</span>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--text-1)", lineHeight: 1.2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.title}</div>
                            <div style={{ fontSize: "9px", color: "var(--text-4)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.subtitle}</div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: "10px", paddingTop: "8px", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "center" }}>
              <Link href="/academies" prefetch={false} onClick={() => setDropOpen(false)} style={{ fontSize: "12px", fontWeight: 600, color: "#3B82F6", textDecoration: "none", padding: "5px 18px", background: "rgba(59,130,246,0.08)", borderRadius: "8px", border: "1px solid rgba(59,130,246,0.2)" }}>
                View all {academies.length} academies →
              </Link>
            </div>
          </div>
          )}
        </div>
      </header>

      {/* Mobile search overlay */}
      {searchOpen && <MobileSearchOverlay onClose={() => setSearchOpen(false)} />}

      {/* Mobile backdrop and drawer -- z-index MUST exceed header's 9999.
          Real regression (2026-09-17, found via re-investigation after the
          .mega-dropdown fix didn't help -- that fix targeted the desktop
          hover panel, which was never actually reachable via the mobile
          hamburger at all): the header sits at zIndex 9999, but this
          backdrop/drawer pair was at 9997/9998 -- LOWER than the header,
          not higher. The header is a full-width, opaque, fixed-position bar
          that occupies the same top-right corner of the screen as the
          drawer's own sticky header row (its "Navigation" label, its own
          ThemeToggle, its own close button). With the header painting on
          top, opening the drawer showed the header's controls (search icon,
          hamburger/X, theme toggle) visually colliding with the drawer's
          own duplicate row of controls in that same corner -- exactly the
          "overlapping elements / stray shape when tapping the menu icon"
          symptom reported, and exactly why the DIFFERENT .mega-dropdown fix
          (a panel never reachable via this trigger) didn't resolve it. A
          slide-in drawer should render above its own trigger's chrome, not
          underneath it -- raising both above the header (and above
          MobileSearchOverlay's 10000, so the drawer can't be shadowed by
          that either) fixes the actual paint order. */}
      {mobileOpen && (
        <div onClick={closeDrawer} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 10010, backdropFilter: "blur(2px)" }} />
      )}

      {/* Mobile slide-in drawer */}
      {/* Closed: off-screen, inert (no Tab stops) and hidden from screen
          readers; contents mount on first open (PERF2). */}
      <div id="nav-drawer" data-nav-menu="drawer" role="dialog" aria-modal={mobileOpen ? true : undefined} aria-label="Navigation"
        aria-hidden={!mobileOpen} inert={!mobileOpen}
        style={{ position: "fixed", top: 0, right: 0, bottom: 0, width: "min(300px, 88vw)", background: "var(--bg-1)", zIndex: 10011, transform: mobileOpen ? "translateX(0)" : "translateX(100%)", transition: "transform 0.28s cubic-bezier(0.4,0,0.2,1)", boxShadow: mobileOpen ? "-8px 0 40px rgba(0,0,0,0.2)" : "none", display: "flex", flexDirection: "column", overflowY: "auto", overflowX: "hidden" }}>
        {drawerMounted && (<>
        <div style={{ position: "sticky", top: 0, zIndex: 2, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 14px", borderBottom: "1px solid var(--border)", background: "var(--bg-1)", flexShrink: 0 }}>
          <span style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-1)" }}>Navigation</span>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <ThemeToggle />
            <button ref={drawerCloseRef} type="button" onClick={closeDrawer} aria-label="Close menu" style={{ background: "none", border: "1px solid var(--border)", cursor: "pointer", color: "var(--text-2)", padding: "5px", display: "flex", borderRadius: "7px" }}>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Mobile search — only visible inside drawer */}
        <div style={{ padding: "10px 12px", borderBottom: "1px solid var(--border)" }}>
          <SearchBox />
        </div>

        <div style={{ padding: "8px 12px 3px" }}>
          <p style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-4)", margin: 0 }}>Academies</p>
        </div>

        {academies.map(a => {
          const isExpanded = expandedAcademy === a.slug;
          const techs = a.domains.flatMap(d => d.technologies || []);
          return (
            <div key={a.slug} style={{ borderBottom: "1px solid var(--border)" }}>
              <button type="button" aria-expanded={techs.length > 0 ? isExpanded : undefined} onClick={() => setExpandedAcademy(isExpanded ? null : a.slug)}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
                <span style={{ fontSize: "16px", width: "22px", textAlign: "center", flexShrink: 0 }}>{a.icon}</span>
                <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
                  <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-1)", lineHeight: 1.2 }}>{a.title}</div>
                  <div style={{ fontSize: "10px", color: a.color, marginTop: "1px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.subtitle}</div>
                </div>
                {techs.length > 0 && <ChevronRight size={14} color="var(--text-4)" style={{ transform: isExpanded ? "rotate(90deg)" : "none", transition: "transform 0.18s", flexShrink: 0 }} />}
              </button>
              {isExpanded && techs.length > 0 && (
                <div style={{ background: "var(--bg-2)", paddingBottom: "4px" }}>
                  <Link href={`/academies/${a.slug}`} prefetch={false} onClick={closeDrawer} style={{ display: "block", padding: "7px 12px 7px 44px", textDecoration: "none" }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "var(--bg-1)"}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
                    <span style={{ fontSize: "11px", fontWeight: 600, color: a.color }}>View all {a.title} →</span>
                  </Link>
                  {techs.slice(0, 10).map(tech => (
                    <Link key={tech.slug} href={`/academies/${a.slug}/${tech.slug}`} prefetch={false} onClick={closeDrawer}
                      style={{ display: "flex", alignItems: "center", gap: "7px", padding: "6px 12px 6px 44px", textDecoration: "none" }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "var(--bg-1)"}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
                      <TechIcon slug={tech.slug} fallback={tech.icon || "·"} size={14} />
                      <span style={{ fontSize: "12px", color: "var(--text-2)", fontWeight: 500 }}>{tech.name}</span>
                    </Link>
                  ))}
                  {techs.length > 10 && (
                    <Link href={`/academies/${a.slug}`} prefetch={false} onClick={closeDrawer} style={{ display: "block", padding: "4px 12px 4px 44px", fontSize: "11px", color: "var(--text-4)", textDecoration: "none" }}>
                      + {techs.length - 10} more
                    </Link>
                  )}
                </div>
              )}
            </div>
          );
        })}

        <div style={{ padding: "8px 12px 3px", marginTop: "2px" }}>
          <p style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-4)", margin: 0 }}>Platform</p>
        </div>
        {NAV_LINKS.map(item => (
          <div key={item.n}>
            <Link href={item.h} prefetch={false} onClick={closeDrawer} style={{ display: "block", color: "var(--text-2)", fontSize: "13px", fontWeight: 500, padding: "10px 12px", borderBottom: "1px solid var(--border)", textDecoration: "none" }}>
              {item.n}
            </Link>
            {item.sub?.filter(s => s.h !== item.h).map(s => (
              <Link key={s.h} href={s.h} prefetch={false} onClick={closeDrawer} style={{ display: "block", color: "var(--text-2)", fontSize: "13px", fontWeight: 500, padding: "10px 12px 10px 28px", borderBottom: "1px solid var(--border)", textDecoration: "none" }}>
                {s.n}
              </Link>
            ))}
          </div>
        ))}
        <div style={{ padding: "14px 12px 8px", flexShrink: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
          {isLoaded && (isSignedIn ? (
            <Link prefetch={false} href="/dashboard" onClick={closeDrawer} style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "6px", padding: "10px", fontSize: "13px", borderRadius: "8px", background: "var(--bg-2)", color: "var(--text-2)", border: "1px solid var(--border)", fontWeight: 600, textDecoration: "none" }}>
              <LayoutDashboard size={14} /> Dashboard
            </Link>
          ) : (
            <SignInButton mode="modal">
              <button onClick={closeDrawer} style={{ display: "flex", justifyContent: "center", padding: "10px", fontSize: "13px", borderRadius: "8px", background: "var(--bg-2)", color: "var(--text-2)", border: "1px solid var(--border)", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                Sign In
              </button>
            </SignInButton>
          ))}
          <Link href="/academies" onClick={closeDrawer} className="btn-primary" style={{ display: "flex", justifyContent: "center", padding: "11px", fontSize: "13px", borderRadius: "8px" }}>
            Start Learning Free
          </Link>
          <Link href="/roadmaps" prefetch={false} onClick={closeDrawer} style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "6px", padding: "10px", fontSize: "13px", borderRadius: "8px", textDecoration: "none", background: "var(--bg-2)", color: "var(--text-2)", border: "1px solid var(--border)", fontWeight: 600 }}>
            <Map size={14} /> Learning Roadmaps
          </Link>
        </div>
        </>)}
      </div>

      {/* ≤1024px: only the compact mark shows (the full lockup is
          display:none), so nothing crossfades — the mark is kept visible
          and in flow from the first paint. Before (TRUST2 review fix,
          2026-12-22) it sat at opacity 0, absolutely positioned in a 0-wide
          wrapper (16x26) until the first scroll added .is-visible. */}
      <style>{`
        .desktop-nav { display: flex; align-items: center; gap: 1px; }
        .mobile-only { display: none; }
        .logo-wrapper { display: inline-flex; align-items: center; }
        /* .logo-pill/.logo-mark's actual show/hide is driven entirely by
           app/globals.css's opacity+position rules (the real crossfade fix,
           2026-08-12) -- this block used to also define a competing
           display:none/flex toggle for the same classes, which silently won
           at equal specificity (this style tag renders after globals.css's
           link tag in source order) and canceled the opacity transition before
           it could ever animate, since a transition cannot run across a
           display:none boundary. Only the non-conflicting layout details
           globals.css doesn't already set (the compact mark's vertical
           stacking and tight icon-to-text gap) are kept here. See
           docs/audit/07-roadmap-final.md's "Navbar logo crossfade" entry for
           the original diagnosis this fix resolves. */
        .logo-mark { flex-direction: column; align-items: center; gap: 1px; line-height: 1; }
        .logo-mark span { font-size: 8px; font-weight: 700; letter-spacing: 0.03em; color: var(--text-1); white-space: nowrap; }
        @media (max-width: 1024px) {
          .desktop-nav { display: none !important; }
          .mobile-only { display: flex !important; }
          .logo-pill { display: none !important; }
          .logo-mark { display: flex !important; opacity: 1 !important; position: static !important; transform: none !important; pointer-events: auto !important; }
          .mega-dropdown { display: none !important; }
        }
      `}</style>
    </>
  );
}
