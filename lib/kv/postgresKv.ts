// E1 (portable hosting): BLOG_KV stand-in backed by a Postgres table,
// selected with KV_BACKEND=postgres. Cloudflare KV stays the default —
// lib/rateLimit.ts only calls this when that variable is set.
//
// Why Postgres and not Redis: the database is already there on every
// target (Supabase cloud, or the self-hosted Postgres + PostgREST stack),
// KV traffic here is tiny (blog likes/comments, rate-limit counters, the
// AI daily quota), and one fewer service means one fewer thing to back up
// and restore. The table is created by supabase/sql/2026-12-e1-kv-store.sql
// and is service_role only (RLS on, no policies).
//
// Same semantics the callers rely on: get → string | null, put with an
// optional expirationTtl in seconds. Expired rows read as missing.

import { createServiceRoleClient } from "@/lib/supabase/serviceRole";

export type KvLike = {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
};

export function createPostgresKv(): KvLike {
  const db = createServiceRoleClient();
  return {
    async get(key) {
      const { data, error } = await db.from("kv_store").select("value, expires_at").eq("key", key).maybeSingle();
      if (error || !data) return null;
      if (data.expires_at && new Date(data.expires_at).getTime() <= Date.now()) return null;
      return data.value as string;
    },
    async put(key, value, options) {
      const expires_at = options?.expirationTtl
        ? new Date(Date.now() + options.expirationTtl * 1000).toISOString()
        : null;
      const { error } = await db.from("kv_store").upsert({ key, value, expires_at }, { onConflict: "key" });
      if (error) throw new Error(`kv_store put failed: ${error.message}`);
    },
  };
}
