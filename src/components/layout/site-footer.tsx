import Link from "next/link";
import { getDatasetMeta } from "@/lib/getNames";

export function SiteFooter() {
  const meta = getDatasetMeta();
  const updatedLabel = new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(
    new Date(meta.lastUpdated)
  );

  return (
    <footer className="site-footer" aria-label="Site footer">
      <div>
        <p>5LetterGirlNames.com</p>
        <p className="query-chip">Last updated: {updatedLabel}</p>
      </div>
      <ul>
        <li><Link href="/about">About</Link></li>
        <li><Link href="/contact">Contact</Link></li>
        <li><Link href="/privacy">Privacy</Link></li>
        <li><Link href="/terms">Terms</Link></li>
        <li><Link href="/data-source">Data Source</Link></li>
      </ul>
    </footer>
  );
}
