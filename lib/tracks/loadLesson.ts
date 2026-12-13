// SEC1 Stage 2: loads a track module's markdown lesson. Same two-path
// pattern as fetchContentEdge() in lib/content/index.ts (generated — not
// edited here): during `next build` the file is read straight from
// public/content, and a read failure fails the build rather than shipping
// an empty lesson; at runtime (only if a page is ever rendered outside the
// prerender) it is fetched from the Worker's static assets.
export async function loadTrackLesson(contentPath: string): Promise<string | null> {
  const inStaticGeneration =
    process.env.NEXT_PHASE === "phase-production-build" ||
    (globalThis as { __NEXT_DATA__?: { nextExport?: boolean } }).__NEXT_DATA__?.nextExport === true;
  if (inStaticGeneration || process.env.NODE_ENV === "development") {
    try {
      const { readFile } = await import(/* webpackIgnore: true */ "node:fs/promises");
      const { join } = await import(/* webpackIgnore: true */ "node:path");
      return await readFile(join(process.cwd(), "public", "content", `${contentPath}.md`), "utf8");
    } catch (err) {
      if (inStaticGeneration) throw new Error(`loadTrackLesson (build) failed for public/content/${contentPath}.md: ${String(err)}`);
      return null;
    }
  }
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = getCloudflareContext();
    const res = await env.ASSETS.fetch(new Request(`https://assets.local/content/${contentPath}.md`));
    if (!res.ok) return null;
    return await res.text();
  } catch (err) {
    console.error(`loadTrackLesson failed for ${contentPath}:`, err);
    return null;
  }
}
