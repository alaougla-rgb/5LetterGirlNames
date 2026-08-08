import { siteConfig } from "@/config";
import { getFilters } from "@/lib/getNames";
import { letterPageHref } from "@/lib/programmatic-seo";

export async function GET() {
  const urls = getFilters()
    .startsWith.map((letter) => `<url><loc>${siteConfig.domain}${letterPageHref(letter)}</loc></url>`)
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate"
    }
  });
}
