import type { Metadata } from "next";
import { Breadcrumbs, JsonLd } from "@/components";
import { buildBreadcrumbSchema, buildFaqSchema, buildMetadata } from "@/seo";

export const revalidate = 86400;

export const metadata: Metadata = buildMetadata({
  title: "Contact 5LetterGirlNames.com",
  description:
    "Contact the 5LetterGirlNames.com team for questions, corrections, feedback, or partnership inquiries.",
  path: "/contact",
  keywords: ["contact 5lettergirlnames", "baby name feedback", "name correction request"]
});

export default function ContactPage() {
  const faqs = [
    {
      question: "How can I request a correction?",
      answer:
        "Send the page URL, the field to correct, and your suggested update to our editorial inbox so our team can review it quickly."
    },
    {
      question: "Can I suggest a new 5-letter name?",
      answer:
        "Yes. Share the name with origin, meaning, and pronunciation context. We review suggestions during editorial updates."
    },
    {
      question: "When should I expect a reply?",
      answer: "Most messages are reviewed within 2-5 business days."
    }
  ];

  return (
    <main className="page-root">
      <section className="surface">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Contact", href: "/contact" }
          ]}
        />
        <p className="eyebrow">Contact</p>
        <h1>Contact Us</h1>
        <p>
          Questions, corrections, and partnership requests are welcome. We value accuracy and user feedback.
        </p>
      </section>

      <section className="surface">
        <h2>Editorial Contact</h2>
        <p>Email: hello@5lettergirlnames.com</p>
        <p>
          Include the exact page URL and details so we can investigate and respond faster.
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
          { name: "Contact", item: "/contact" }
        ])}
      />
      <JsonLd data={buildFaqSchema(faqs)} />
    </main>
  );
}
