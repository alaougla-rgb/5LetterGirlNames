import type { Metadata } from "next";
import { Breadcrumbs, JsonLd } from "@/components";
import { buildBreadcrumbSchema, buildFaqSchema, buildMetadata } from "@/seo";
import { getAllNames, getDatasetMeta } from "@/lib/getNames";

export const revalidate = 86400;

export const metadata: Metadata = buildMetadata({
  title: "Data Source and Methodology",
  description:
    "See how the 5LetterGirlNames.com dataset is compiled, normalized, validated, and published.",
  path: "/data-source",
  keywords: ["data source", "name dataset", "methodology", "last updated"]
});

export default function DataSourcePage() {
  const allNames = getAllNames();
  const meta = getDatasetMeta();
  const lastUpdated = new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(
    new Date(meta.lastUpdated)
  );

  const faqs = [
    {
      question: "Where do your names come from?",
      answer:
        "The dataset is curated from public naming references and editorial normalization workflows focused on five-letter girl names."
    },
    {
      question: "How do you keep data consistent?",
      answer:
        "Each record is normalized into consistent fields including slug, meaning, origin, pronunciation, popularity, and descriptive metadata."
    },
    {
      question: "How many names are currently indexed?",
      answer: `The current index contains ${allNames.length} names. Last refresh: ${lastUpdated}.`
    }
  ];

  return (
    <main className="page-root">
      <section className="surface">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Data Source", href: "/data-source" }
          ]}
        />
        <p className="eyebrow">Transparency</p>
        <h1>Data Source and Methodology</h1>
        <p>
          We publish this section to explain where data comes from, how it is structured, and when it was last reviewed.
        </p>
      </section>

      <section className="surface">
        <h2>Source and Curation</h2>
        <p>
          Name entries are curated from publicly accessible naming references, then standardized into a unified,
          searchable JSON format for consistency and SEO quality.
        </p>
        <h2>Normalization Rules</h2>
        <ul>
          <li>All published entries are five letters</li>
          <li>Slug format is lowercase and URL-safe</li>
          <li>Each name includes origin, meaning, pronunciation, and popularity context</li>
        </ul>
      </section>

      <section className="surface grid-two">
        <article>
          <h2>Dataset Summary</h2>
          <p>Total indexed names: {meta.totalNames}</p>
          <p>First indexed date: {new Date(meta.firstIndexedAt).toISOString().slice(0, 10)}</p>
          <p>Last updated date: {lastUpdated}</p>
        </article>
        <article>
          <h2>Quality Checks</h2>
          <ul>
            <li>Slug uniqueness validation</li>
            <li>Route manifest generation and sitemap alignment</li>
            <li>Internal link consistency checks</li>
            <li>Structured data coverage checks</li>
          </ul>
        </article>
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
          { name: "Data Source", item: "/data-source" }
        ])}
      />
      <JsonLd data={buildFaqSchema(faqs)} />
    </main>
  );
}
