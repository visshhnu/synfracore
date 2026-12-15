// E1 (portable hosting): the Supabase URL for SERVER-side clients.
//
// On Cloudflare (production) SUPABASE_INTERNAL_URL is never set, so this is
// exactly NEXT_PUBLIC_SUPABASE_URL, as before. In the Docker stack the app
// container cannot reach the browser-facing address (http://127.0.0.1:54321
// is the container itself), so the server talks to the gateway service
// directly (e.g. http://gateway:8000). Browser code keeps using
// NEXT_PUBLIC_SUPABASE_URL (lib/supabase/client.ts is unchanged).
export function serverSupabaseUrl(): string {
  return process.env.SUPABASE_INTERNAL_URL || process.env.NEXT_PUBLIC_SUPABASE_URL!;
}
