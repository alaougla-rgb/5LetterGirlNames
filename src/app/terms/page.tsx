import type { Metadata } from "next";
import { Breadcrumbs, JsonLd } from "@/components";
import { buildBreadcrumbSchema, buildFaqSchema, buildMetadata } from "@/seo";
import { getDatasetMeta } from "@/lib/getNames";

export const revalidate = 86400;

export const metadata: Metadata = buildMetadata({
  title: "Terms of Service",
  description:
    "Review the Terms of Service for using 5LetterGirlNames.com, including acceptable use and content limitations.",
  path: "/terms",
  keywords: ["terms of service", "website terms", "acceptable use"]
});

export default function TermsPage() {
  const meta = getDatasetMeta();
  const lastUpdated = new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(
    new Date(meta.lastUpdated)
  );

  const faqs = [
    {
      question: "Can I republish your full dataset?",
      answer:
        "Please contact us first for reuse permissions. Short quotations with attribution may be acceptable depending on context."
    },
    {
      question: "Is the content professional naming advice?",
      answer:
        "No. The website is informational and should be used as a research aid, not as legal or professional advice."
    },
    {
      question: "Can these terms change?",
      answer: "Yes. We may update terms as the site evolves and will revise the Last Updated date when changes are published."
    }
  ];

  return (
    <main className="page-root">
      <section className="surface">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Terms of Service", href: "/terms" }
          ]}
        />
        <p className="eyebrow">Policy</p>
        <h1>Terms of Service</h1>
        <p className="query-chip">Last updated: {lastUpdated}</p>
      </section>

      <section className="surface">
        <h2>Acceptable Use</h2>
        <p>
          You agree to use this website for lawful, personal, and informational purposes. Attempts to disrupt,
          scrape abusively, or misuse content at scale are prohibited.
        </p>
        <h2>Content and Accuracy</h2>
        <p>
          We strive for accurate information, but data may change over time. Please verify important naming decisions
          with additional trusted references.
        </p>
        <h2>Limitation of Liability</h2>
        <p>
          The website is provided as-is without warranties. We are not liable for indirect or consequential outcomes
          related to site use.
        </p>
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
          { name: "Terms of Service", item: "/terms" }
        ])}
      />
      <JsonLd data={buildFaqSchema(faqs)} />
    </main>
  );
}
