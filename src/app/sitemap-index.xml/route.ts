import { siteConfig } from "@/config";

export async function GET() {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${siteConfig.domain}/sitemap-pages.xml</loc></sitemap>
  <sitemap><loc>${siteConfig.domain}/sitemap-names.xml</loc></sitemap>
  <sitemap><loc>${siteConfig.domain}/sitemap-origins.xml</loc></sitemap>
  <sitemap><loc>${siteConfig.domain}/sitemap-letters.xml</loc></sitemap>
  <sitemap><loc>${siteConfig.domain}/sitemap-categories.xml</loc></sitemap>
  <sitemap><loc>${siteConfig.domain}/sitemap-combinations.xml</loc></sitemap>
</sitemapindex>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate"
    }
  });
}
