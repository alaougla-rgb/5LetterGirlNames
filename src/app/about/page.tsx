import type { Metadata } from "next";
import { Breadcrumbs, JsonLd } from "@/components";
import { buildBreadcrumbSchema, buildFaqSchema, buildMetadata } from "@/seo";
import { getDatasetMeta } from "@/lib/getNames";

export const revalidate = 86400;

export const metadata: Metadata = buildMetadata({
  title: "About 5LetterGirlNames.com",
  description:
    "Learn about the mission, editorial approach, and quality standards behind 5LetterGirlNames.com.",
  path: "/about",
  keywords: ["about 5lettergirlnames", "baby name directory", "editorial standards"]
});

export default function AboutPage() {
  const meta = getDatasetMeta();
  const lastUpdated = new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(
    new Date(meta.lastUpdated)
  );

  const faqs = [
    {
      question: "What is 5LetterGirlNames.com?",
      answer:
        "5LetterGirlNames.com is a focused directory that helps parents discover five-letter girl names by meaning, origin, style, and letter patterns."
    },
    {
      question: "How often is this directory updated?",
      answer: `Our dataset is reviewed and refreshed regularly. Latest published data refresh: ${lastUpdated}.`
    },
    {
      question: "How are names organized?",
      answer:
        "Names are organized into SEO-friendly browse paths for letter, origin, meaning, popularity, and curated style collections."
    }
  ];

  return (
    <main className="page-root">
      <section className="surface">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "About", href: "/about" }
          ]}
        />
        <p className="eyebrow">About</p>
        <h1>About 5LetterGirlNames.com</h1>
        <p>
          We built this website to make name discovery faster, clearer, and less overwhelming for women,
          mothers, and families comparing options.
        </p>
      </section>

      <section className="surface">
        <h2>Editorial Approach</h2>
        <p>
          Each profile is normalized to five letters and enriched with meaning, origin, pronunciation,
          popularity, and relationship links to support better decision-making.
        </p>
        <p className="query-chip">Last updated: {lastUpdated}</p>
      </section>

      <section className="surface">
        <h2>Quality Standards</h2>
        <ul>
          <li>Consistent naming schema and slug normalization</li>
          <li>Structured metadata and schema for every core route</li>
          <li>Accessibility-first, mobile-first presentation</li>
          <li>Internal linking that keeps every key page discoverable</li>
        </ul>
      </section>

      <section className="surface">
        <h2>Frequently Asked Questions</h2>
        <div className="faq-grid">
          {faqs.map((faq) => (
            <article key={faq.question}>
              <h3>{faq.question}</h3>
              <p>{faq.answer}</p>
            </article>
          ))}
        </div>
      </section>

      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", item: "/" },
          { name: "About", item: "/about" }
        ])}
      />
      <JsonLd data={buildFaqSchema(faqs)} />
    </main>
  );
}
