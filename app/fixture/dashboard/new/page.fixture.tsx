// DASH2: the empty state (a brand-new learner), same rules as ../page.fixture.tsx.
import DashboardScreen from "@/components/dashboard/DashboardScreen";
import { FIXTURE_NOW, fixtureClerkUser, fixtureNew, fixtureNewProfile } from "@/lib/progress/dashboardFixture";
import { getSectionTotalsByAcademy } from "@/lib/content";

export const metadata = { title: "Dashboard (fixture, new learner)", robots: { index: false, follow: false } };

export default function DashboardFixtureNewPage() {
  return <DashboardScreen clerkUser={fixtureClerkUser} profile={fixtureNewProfile} syncError={null} data={fixtureNew} nowIso={FIXTURE_NOW} sectionTotals={getSectionTotalsByAcademy()} />;
}
