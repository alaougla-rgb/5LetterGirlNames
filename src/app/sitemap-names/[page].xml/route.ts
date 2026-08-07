import { siteConfig } from "@/config";
import { getAllNames } from "@/lib/getNames";

const SITEMAP_CHUNK_SIZE = 50000;

type Params = {
  params: Promise<Record<string, string | string[] | undefined>>;
};

export async function GET(_: Request, { params }: Params) {
  const resolvedParams = await params;
  const rawPage = resolvedParams.page;
  const page = Array.isArray(rawPage) ? rawPage[0] : rawPage;
  const pageNumber = Number(page);

  if (Number.isNaN(pageNumber) || pageNumber < 1) {
    return new Response("", { status: 404 });
  }

  const names = getAllNames();
  const start = (pageNumber - 1) * SITEMAP_CHUNK_SIZE;
  const chunk = names.slice(start, start + SITEMAP_CHUNK_SIZE);

  if (!chunk.length) {
    return new Response("", { status: 404 });
  }

  const urls = chunk
    .map((name) => `<url><loc>${siteConfig.domain}/name/${name.slug}</loc><lastmod>${name.createdAt}</lastmod></url>`)
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate"
    }
  });
}
