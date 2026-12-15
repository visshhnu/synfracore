// E1 (portable hosting): the Supabase URL for SERVER-side clients.
//
// In the Cloudflare (production) build this is always exactly
// NEXT_PUBLIC_SUPABASE_URL, as before. In the Docker stack the app
// container cannot reach the browser-facing address (http://127.0.0.1:54321
// is the container itself), so the server talks to the gateway service
// directly (e.g. http://gateway:8000). Browser code keeps using
// NEXT_PUBLIC_SUPABASE_URL (lib/supabase/client.ts is unchanged).
import { offCloudflare } from "@/lib/runtime/target";

export function serverSupabaseUrl(): string {
  // Cloudflare build: SUPABASE_INTERNAL_URL is ignored even if set.
  if (offCloudflare() && process.env.SUPABASE_INTERNAL_URL) return process.env.SUPABASE_INTERNAL_URL;
  return process.env.NEXT_PUBLIC_SUPABASE_URL!;
}
