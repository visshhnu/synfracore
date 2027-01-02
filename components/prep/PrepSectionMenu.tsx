"use client";
// NAV1: the "All sections" menu on a section page. A plain <details> (opens
// without JS; the links are prerendered) of numbered plain links, the
// current section marked with aria-current. No ticks and no item ids go to
// the browser (owner decision 2027-01-02, option a). A client component on
// purpose: its props are just [slug, title] pairs, which is lighter in the
// page's RSC payload than a server-rendered list of <Link> elements.
import Link from "next/link";

export default function PrepSectionMenu({ workbook, current, sections }: { workbook: string; current: string; sections: [string, string][] }) {
  return (
    <details className="pn-menu no-print">
      <summary>All sections</summary>
      <ol>
        {sections.map(([slug, title]) => (
          <li key={slug}>
            <Link href={`/prep/${workbook}/${slug}`} prefetch={false} aria-current={slug === current ? "page" : undefined}>{title}</Link>
          </li>
        ))}
      </ol>
    </details>
  );
}
