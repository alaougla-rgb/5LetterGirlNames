import { siteConfig } from "@/config";
import { getAllNames } from "@/lib/getNames";

const SITEMAP_CHUNK_SIZE = 50000;

export async function GET() {
  const total = getAllNames().length;
  const chunks = Math.max(1, Math.ceil(total / SITEMAP_CHUNK_SIZE));

  const sitemaps = Array.from({ length: chunks }, (_, index) => {
    const page = index + 1;
    return `<sitemap><loc>${siteConfig.domain}/sitemap-names/${page}.xml</loc></sitemap>`;
  }).join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemaps}</sitemapindex>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate"
    }
  });
}
