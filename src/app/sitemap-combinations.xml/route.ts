import { siteConfig } from "@/config";
import { getCombinationParams } from "@/lib/programmatic-seo";

export async function GET() {
  const combos = getCombinationParams();

  const urls = [
    ...combos.letterOrigin.map((i) => `${siteConfig.domain}/letter/${i.letter}/origin/${i.origin}`),
    ...combos.letterCategory.map((i) => `${siteConfig.domain}/letter/${i.letter}/${i.category}`),
    ...combos.originCategory.map((i) => `${siteConfig.domain}/origin/${i.origin}/${i.category}`),
    ...combos.meaningCategory.map((i) => `${siteConfig.domain}/meaning/${i.meaning}/${i.category}`),
    ...combos.meaningLetter.map((i) => `${siteConfig.domain}/meaning/${i.meaning}/letter/${i.letter}`)
  ]
    .slice(0, 50000)
    .map((url) => `<url><loc>${url}</loc></url>`)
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
