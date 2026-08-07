type FaqInput = {
  topic: string;
  qualifier?: string;
};

export function buildLandingIntro(topic: string, qualifier?: string) {
  if (!qualifier) {
    return `Explore curated ${topic} with detailed meanings, origins, pronunciations, and popularity insights.`;
  }

  return `Explore curated ${topic} for ${qualifier}, including meanings, origins, pronunciations, and popularity insights.`;
}

export function buildLandingDescription(topic: string, total: number, qualifier?: string) {
  const suffix = qualifier ? ` for ${qualifier}` : "";
  return `${total} results found in our SEO-optimized directory of ${topic}${suffix}. Every page is server-rendered for fast indexing and better crawlability.`;
}

export function buildFaqs(input: FaqInput) {
  const { topic, qualifier } = input;
  const q = qualifier ?? "this segment";

  return [
    {
      question: `What are the best ${topic}?`,
      answer: `The best ${topic} depend on style, meaning, and cultural preference. This page helps compare top options for ${q}.`
    },
    {
      question: `How often is this ${topic} page updated?`,
      answer: "This page uses Incremental Static Regeneration so new entries and rankings can be refreshed automatically without a full redeploy."
    },
    {
      question: `Can I find related and similar names here?`,
      answer: "Yes. Each landing includes related links by origin, meaning, letter, popularity, and trending discovery paths."
    }
  ];
}
