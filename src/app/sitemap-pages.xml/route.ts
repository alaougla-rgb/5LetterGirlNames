import { siteConfig } from "@/config";

const CORE_PAGES = [
  "",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/data-source",
  "/name",
  "/popular",
  "/search",
  "/alphabetical",
  "/recent",
  "/random"
];

export async function GET() {
  const urls = CORE_PAGES.map((path) => `<url><loc>${siteConfig.domain}${path}</loc></url>`).join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate"
    }
  });
}
