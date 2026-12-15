// E1 (portable hosting): the Telegram scheduled-post job, callable over HTTP.
//
// On Cloudflare this job runs from custom-worker.ts's scheduled() Cron
// Trigger and this route stays inert: it answers 404 unless CRON_SECRET is
// set, and CRON_SECRET is not set on Cloudflare. On a VPS or in Docker, a
// system cron (or the container scheduler) calls it every 2 minutes:
//
//   curl -fsS -X POST -H "x-cron-secret: $CRON_SECRET" http://127.0.0.1:3000/api/cron/telegram-dispatch
//
// See docs/DISASTER-RECOVERY.md, chapter B ("Cron").

import { createServiceRoleClient } from "@/lib/supabase/serviceRole";
import { dispatchDueTelegramPosts } from "@/lib/social/telegramDispatch";
import { isOfflineMode, offCloudflare } from "@/lib/runtime/target";

export const dynamic = "force-dynamic";

const MIN_SECRET_LENGTH = 32;

function sameSecret(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function POST(request: Request) {
  // Cloudflare build: always 404 (the Cron Trigger in custom-worker.ts does
  // this job there), even if a CRON_SECRET variable is added.
  if (!offCloudflare()) return new Response(null, { status: 404 });
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    return new Response(null, { status: 404 });
  }
  if (!sameSecret(request.headers.get("x-cron-secret") ?? "", secret)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }
  if (isOfflineMode()) {
    return Response.json({ skipped: "Offline mode — local only: Telegram needs the internet." });
  }
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) return Response.json({ skipped: "TELEGRAM_BOT_TOKEN not set" });

  const start = Date.now();
  const result = await dispatchDueTelegramPosts(createServiceRoleClient(), botToken);
  return Response.json({ ...result, elapsedMs: Date.now() - start });
}
