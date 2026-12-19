import { auth, currentUser } from "@clerk/nextjs/server";
import { ensureUserRecord } from "@/lib/supabase/ensureUser";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSectionTotalsByAcademy } from "@/lib/content";
import DashboardScreen from "@/components/dashboard/DashboardScreen";
import { EMPTY_DASHBOARD_DATA, getDashboardData, loadDashboard } from "@/lib/progress/dashboard";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  // PERF4: one Clerk call, one upsert, 7 reads; the reads no longer wait
  // for Clerk or the upsert (lib/progress/dashboard.ts loadDashboard()).
  // currentUser() is a real network call to Clerk's backend API — called
  // once, guarded, and handed to ensureUserRecord() (Clerk's dev/test keys
  // rate-limit hard; two unguarded calls per load used to throw here).
  const { clerkUser, profile, syncError, data } = await loadDashboard({
    getClerkUser: () =>
      currentUser().catch((err) => {
        console.error("currentUser() failed — rendering dashboard in a degraded, signed-out-looking state instead of crashing:", err);
        return null;
      }),
    // Already verified by clerkMiddleware for this request: no network call.
    getSessionUserId: async () => (await auth()).userId,
    ensureUser: (user) => ensureUserRecord(user),
    // Page-level safety net: a client-construction failure (bad env var,
    // unexpected throw) must not crash the page — fall back to the empty
    // state exactly like "no data yet" would look.
    fetchData: async (uid) => {
      try {
        return await getDashboardData(createSupabaseServerClient(), uid);
      } catch (err) {
        console.error("Dashboard data fetch failed — rendering empty state instead of crashing:", err);
        return EMPTY_DASHBOARD_DATA;
      }
    },
  });
  return <DashboardScreen clerkUser={clerkUser} profile={profile} syncError={syncError} data={data} nowIso={new Date().toISOString()} sectionTotals={getSectionTotalsByAcademy()} />;
}
