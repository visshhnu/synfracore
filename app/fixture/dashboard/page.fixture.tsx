// DASH2 (2026-12-19): the signed-in dashboard rendered from fictional
// fixture data (lib/progress/dashboardFixture.ts). This file is a route ONLY
// in a local build with SYNFRA_DASHBOARD_FIXTURE=1 (next.config.ts adds the
// "fixture.tsx" page extension); the Cloudflare build never contains it.
// Used for the /dashboard page-weight budget and the v2 screenshots.
// The empty state (new learner) is at /fixture/dashboard/new.
import DashboardScreen from "@/components/dashboard/DashboardScreen";
import { FIXTURE_NOW, fixtureActive, fixtureClerkUser, fixtureProfile } from "@/lib/progress/dashboardFixture";
import { getSectionTotalsByAcademy } from "@/lib/content";

export const metadata = { title: "Dashboard (fixture)", robots: { index: false, follow: false } };

export default function DashboardFixturePage() {
  return <DashboardScreen clerkUser={fixtureClerkUser} profile={fixtureProfile} syncError={null} data={fixtureActive} nowIso={FIXTURE_NOW} sectionTotals={getSectionTotalsByAcademy()} />;
}
