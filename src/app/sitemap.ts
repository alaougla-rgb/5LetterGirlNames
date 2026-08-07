import type { MetadataRoute } from "next";
import { siteConfig } from "@/config";
import { getAllNames, getFilters } from "@/lib/getNames";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const names = getAllNames();
  const filters = getFilters();

  const staticPages: MetadataRoute.Sitemap = [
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
  ].map((path) => ({
    url: `${siteConfig.domain}${path}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: path === "" ? 1 : 0.8
  }));

  const namePages: MetadataRoute.Sitemap = names.map((item) => ({
    url: `${siteConfig.domain}/name/${item.slug}`,
    lastModified: new Date(item.createdAt),
    changeFrequency: "weekly",
    priority: 0.7
  }));

  const letterPages: MetadataRoute.Sitemap = filters.startsWith.map((letter) => ({
    url: `${siteConfig.domain}/letter/${letter.toLowerCase()}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6
  }));

  const originPages: MetadataRoute.Sitemap = filters.origins.map((origin) => ({
    url: `${siteConfig.domain}/origin/${origin.toLowerCase().replace(/\s+/g, "-")}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6
  }));

  const meaningPages: MetadataRoute.Sitemap = filters.meanings.map((meaning) => ({
    url: `${siteConfig.domain}/meaning/${meaning.toLowerCase().replace(/\s+/g, "-")}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6
  }));

  return [...staticPages, ...namePages, ...letterPages, ...originPages, ...meaningPages];
}
