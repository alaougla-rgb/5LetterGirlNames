import { siteConfig } from "@/config";
import type { GirlNameRecord } from "@/types";

export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.domain,
    inLanguage: "en-US",
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteConfig.domain}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };
}

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.domain
  };
}

export function buildFaqSchema(questionAnswers: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questionAnswers.map((qa) => ({
      "@type": "Question",
      name: qa.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: qa.answer
      }
    }))
  };
}

export function buildItemListSchema(path: string, names: GirlNameRecord[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    numberOfItems: names.length,
    itemListElement: names.map((name, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteConfig.domain}/name/${name.slug}`,
      name: name.name
    })),
    mainEntityOfPage: `${siteConfig.domain}${path}`
  };
}

export function buildPersonSchema(name: GirlNameRecord) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: name.name,
    additionalName: name.pronunciation,
    description: name.description
  };
}
