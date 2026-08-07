import type { Metadata } from "next";
import { siteConfig } from "@/config";

type MetadataInput = {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  robots?: Metadata["robots"];
};

export function buildMetadata(input: MetadataInput): Metadata {
  const canonical = `${siteConfig.domain}${input.path}`;

  return {
    title: input.title,
    description: input.description,
    keywords: input.keywords,
    robots: input.robots,
    alternates: {
      canonical
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: canonical,
      siteName: siteConfig.name,
      title: input.title,
      description: input.description
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description
    }
  };
}
