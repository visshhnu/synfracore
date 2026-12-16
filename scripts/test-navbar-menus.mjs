// SynfraCore — navbar menus are rendered on open, not in server HTML (PERF2).
//
//   node scripts/test-navbar-menus.mjs            source checks + built-HTML checks (if a build exists)
//   node scripts/test-navbar-menus.mjs --browser  also open the menus in Chromium against
//                                                 BASE_URL (default http://localhost:3000), signed out
//
// Server HTML: the Academies mega-menu (data-nav-menu="academies") and the
// phone drawer (data-nav-menu="drawer") must be empty shells in every
// prerendered page. Browser: after hover, click, keyboard (Enter) or the
// hamburger, the lists must appear; Escape must close them.
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
let fail = 0, pass = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log(`  FAIL: ${m}`); } };

// ---- source ----
const nav = readFileSync(join(ROOT, "components/layout/Navbar.tsx"), "utf8");
ok(/data-nav-menu="academies"/.test(nav) && /data-nav-menu="drawer"/.test(nav), "menu containers are marked data-nav-menu");
ok(/aria-expanded=\{dropOpen\}/.test(nav) && /aria-controls="nav-academies-menu"/.test(nav) && /aria-haspopup="true"/.test(nav), "Academies trigger has aria-expanded / aria-controls / aria-haspopup");
ok(/aria-expanded=\{mobileOpen\}/.test(nav) && /aria-controls="nav-drawer"/.test(nav), "hamburger has aria-expanded / aria-controls");
ok(/\{dropMounted && \(/.test(nav) && /\{drawerMounted && \(/.test(nav), "menu contents mount only after first open");
ok(/inert=\{!mobileOpen\}/.test(nav), "closed drawer is inert (not tabbable off-screen)");
ok(!/Date\.now\(\)|Math\.random\(\)|new Date\(/.test(nav), "no time/random values in the navbar render");

// ---- built HTML ----
const APP = join(ROOT, ".next", "server", "app");
const pages = ["index", "privacy", "academies", "roadmaps/cybersecurity-ethical-hacking", "academies/devops/linux/fundamentals"];
if (existsSync(APP)) {
  for (const p of pages) {
    const f = join(APP, `${p}.html`);
    if (!existsSync(f)) { ok(false, `${p}.html missing from the build`); continue; }
    const html = readFileSync(f, "utf8");
    for (const which of ["academies", "drawer"]) {
      const m = new RegExp(`<div[^>]*data-nav-menu="${which}"[^>]*>([\\s\\S]*?)</div>`).exec(html);
      ok(!!m, `${p}: ${which} menu shell present`);
      if (m) ok(!/href="\/academies\//.test(m[1]) && !/<a\b/.test(m[1]) && !/<button\b/.test(m[1]), `${p}: ${which} menu has no items in server HTML`);
    }
  }
} else {
  console.log("  (no build output: built-HTML checks skipped; run after a build)");
}

// ---- browser ----
if (process.argv.includes("--browser")) {
  const require = createRequire(join(ROOT, "package.json"));
  const { chromium } = require("playwright");
  const BASE = process.env.BASE_URL || "http://localhost:3000";
  const browser = await chromium.launch();
  const errors = [];
  try {
    // desktop
    const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
    page.on("pageerror", (e) => errors.push(String(e.message)));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.goto(`${BASE}/privacy`, { waitUntil: "networkidle" });
    const menu = page.locator('[data-nav-menu="academies"]');
    ok(await menu.locator('a[href^="/academies/"]').count() === 0, "desktop: no academy links before open");
    const trigger = page.locator('button[aria-controls="nav-academies-menu"]');
    await trigger.hover();
    await page.waitForTimeout(300);
    ok(await menu.locator('a[href^="/academies/"]').count() >= 20, "desktop: hover opens the menu with every academy");
    ok(await trigger.getAttribute("aria-expanded") === "true", "desktop: aria-expanded=true when open");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);
    ok(await trigger.getAttribute("aria-expanded") === "false", "desktop: Escape closes");
    await page.mouse.move(5, 600);
    await trigger.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(300);
    ok(await trigger.getAttribute("aria-expanded") === "true", "desktop: Enter on the trigger opens");
    const focused = await page.evaluate(() => document.activeElement?.closest('[data-nav-menu="academies"]') !== null);
    ok(focused, "desktop: keyboard open moves focus into the menu");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);
    ok(await page.evaluate(() => document.activeElement?.getAttribute("aria-controls")) === "nav-academies-menu", "desktop: Escape returns focus to the trigger");
    await trigger.click();
    await page.waitForTimeout(300);
    ok(await trigger.getAttribute("aria-expanded") === "true", "desktop: hover then click keeps the menu open");
    const blocked = await page.evaluate(() => [...document.querySelectorAll('[data-nav-menu="academies"] a[href]')].filter((a) => {
      const r = a.getBoundingClientRect(); const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return !(el === a || a.contains(el));
    }).map((a) => a.getAttribute("href")));
    ok(blocked.length === 0, `desktop: every open-menu link receives clicks (${blocked.slice(0, 3).join(", ") || "all"})`);
    const link = menu.locator('a[href="/academies/devops"]');
    await link.click();
    await page.waitForURL("**/academies/devops", { timeout: 20000 });
    ok(true, "desktop: a menu item is clickable and navigates");
    // top-menu items are clickable (not covered by another layer)
    const covered = await page.evaluate(() => [...document.querySelectorAll("header nav a, header nav button")].filter((a) => {
      const r = a.getBoundingClientRect(); if (!r.width) return false;
      const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return !(el === a || a.contains(el));
    }).map((a) => a.textContent.trim()));
    ok(covered.length === 0, `desktop: top-menu items not covered (${covered.join(", ") || "none"})`);
    await page.close();
    // phone
    const ph = await browser.newPage({ viewport: { width: 390, height: 844 } });
    ph.on("pageerror", (e) => errors.push(String(e.message)));
    await ph.goto(`${BASE}/privacy`, { waitUntil: "networkidle" });
    const drawer = ph.locator('[data-nav-menu="drawer"]');
    ok(await drawer.locator("button, a").count() === 0, "phone: drawer empty before open");
    await ph.locator('button[aria-controls="nav-drawer"]').click();
    await ph.waitForTimeout(400);
    ok(await drawer.locator("button").count() >= 20, "phone: hamburger opens the drawer with the academy list");
    await drawer.locator("button", { hasText: "DevOps" }).first().click();
    await ph.waitForTimeout(200);
    ok(await drawer.locator('a[href^="/academies/devops/"]').count() > 0, "phone: an academy expands to its technologies");
    await ph.keyboard.press("Escape");
    await ph.waitForTimeout(400);
    ok(await ph.locator('button[aria-controls="nav-drawer"]').getAttribute("aria-expanded") === "false", "phone: Escape closes the drawer");
    await ph.close();
    const hyd = errors.filter((e) => /418|hydrat/i.test(e));
    ok(hyd.length === 0, `no hydration errors (${hyd.slice(0, 2).join(" | ")})`);
  } finally {
    await browser.close();
  }
}

console.log(fail ? `test:navbar-menus — ${pass} passed, ${fail} failed` : `test:navbar-menus — ${pass} passed, 0 failed`);
process.exit(fail ? 1 : 0);
