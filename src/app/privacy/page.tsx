import type { Metadata } from "next";
import { Breadcrumbs, JsonLd } from "@/components";
import { buildBreadcrumbSchema, buildFaqSchema, buildMetadata } from "@/seo";
import { getDatasetMeta } from "@/lib/getNames";

export const revalidate = 86400;

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    "Read the Privacy Policy for 5LetterGirlNames.com, including analytics usage, cookies, and visitor rights.",
  path: "/privacy",
  keywords: ["privacy policy", "cookies", "data processing"]
});

export default function PrivacyPage() {
  const meta = getDatasetMeta();
  const lastUpdated = new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(
    new Date(meta.lastUpdated)
  );

  const faqs = [
    {
      question: "Do you collect personal data?",
      answer:
        "We do not require account creation. Standard analytics tools may process device and usage signals to improve site performance and content quality."
    },
    {
      question: "Do you use cookies?",
      answer:
        "Yes. Essential and analytics cookies may be used for reliability, traffic analysis, and measuring content usefulness."
    },
    {
      question: "How can I contact you about privacy concerns?",
      answer: "Please email hello@5lettergirlnames.com with your request details."
    }
  ];

  return (
    <main className="page-root">
      <section className="surface">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Privacy Policy", href: "/privacy" }
          ]}
        />
        <p className="eyebrow">Policy</p>
        <h1>Privacy Policy</h1>
        <p className="query-chip">Last updated: {lastUpdated}</p>
      </section>

      <section className="surface">
        <h2>Information We Process</h2>
        <p>
          We process aggregate usage data such as pages visited, referral context, browser/device category,
          and performance metrics to maintain and improve the experience.
        </p>
        <h2>How We Use Data</h2>
        <p>
          Processed data is used to optimize content quality, search usability, page speed, and technical reliability.
        </p>
        <h2>Third-Party Services</h2>
        <p>
          We may use third-party analytics and webmaster tooling to measure site quality and search performance.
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
          { name: "Privacy Policy", item: "/privacy" }
        ])}
      />
      <JsonLd data={buildFaqSchema(faqs)} />
    </main>
  );
}
