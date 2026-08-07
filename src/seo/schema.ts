import { siteConfig } from "@/config";
import type { GirlNameRecord } from "@/types";

type Crumb = {
  name: string;
  item: string;
};

export function buildBreadcrumbSchema(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: `${siteConfig.domain}${crumb.item}`
    }))
  };
}

export function buildNameSchema(name: GirlNameRecord) {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: name.name,
    description: name.description,
    inDefinedTermSet: `${siteConfig.domain}/name/${name.slug}`,
    termCode: name.slug,
    additionalProperty: [
      { "@type": "PropertyValue", name: "Origin", value: name.origin },
      { "@type": "PropertyValue", name: "Meaning", value: name.meaning },
      { "@type": "PropertyValue", name: "Pronunciation", value: name.pronunciation },
      { "@type": "PropertyValue", name: "Popularity", value: name.popularity },
      { "@type": "PropertyValue", name: "Letters", value: String(name.letters) }
    ]
  };
}

export function buildCollectionSchema(title: string, description: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    description,
    url: `${siteConfig.domain}${path}`,
    isPartOf: {
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.domain
    }
  };
}
