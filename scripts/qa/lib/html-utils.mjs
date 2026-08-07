export function extractTitle(html) {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match ? cleanText(match[1]) : "";
}

export function extractMetaContent(html, name) {
  const regex = new RegExp(`<meta[^>]+name=["']${escapeRegex(name)}["'][^>]*content=["']([^"']*)["'][^>]*>`, "i");
  const match = html.match(regex);
  return match ? cleanText(match[1]) : "";
}

export function extractMetaProperty(html, property) {
  const regex = new RegExp(`<meta[^>]+property=["']${escapeRegex(property)}["'][^>]*content=["']([^"']*)["'][^>]*>`, "i");
  const match = html.match(regex);
  return match ? cleanText(match[1]) : "";
}

export function extractCanonical(html) {
  const match = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i);
  return match ? cleanText(match[1]) : "";
}

export function countTag(html, tagName) {
  const regex = new RegExp(`<${tagName}(\\s|>)`, "gi");
  return [...html.matchAll(regex)].length;
}

export function hasJsonLd(html) {
  return /<script[^>]+type=["']application\/ld\+json["'][^>]*>/.test(html);
}

export function hasFaqSchema(html) {
  const scripts = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  return scripts.some((script) => /FAQPage|"@type"\s*:\s*"Question"/.test(script[1]));
}

export function extractInternalLinks(html) {
  const links = [...html.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>/gi)]
    .map((m) => m[1])
    .filter((href) => href.startsWith("/"));

  return [...new Set(links)];
}

export function extractImages(html) {
  const tags = [...html.matchAll(/<img[^>]*>/gi)].map((m) => m[0]);
  return tags.map((tag) => ({
    tag,
    src: extractAttr(tag, "src"),
    alt: extractAttr(tag, "alt"),
    srcset: extractAttr(tag, "srcset"),
    width: extractAttr(tag, "width"),
    height: extractAttr(tag, "height")
  }));
}

export function extractMainTextHashInput(html) {
  const withoutScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ");

  return cleanText(withoutScripts).toLowerCase();
}

export function includesViewportMeta(html) {
  return /<meta[^>]+name=["']viewport["'][^>]*>/i.test(html);
}

function extractAttr(tag, attr) {
  const regex = new RegExp(`${escapeRegex(attr)}=["']([^"']*)["']`, "i");
  const match = tag.match(regex);
  return match ? cleanText(match[1]) : "";
}

function escapeRegex(input) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function cleanText(input) {
  return input.replace(/\s+/g, " ").trim();
}
