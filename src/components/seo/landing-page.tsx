import Link from "next/link";
import { NameList } from "@/components";
import { JsonLd } from "@/components";
import type { GirlNameRecord } from "@/types";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { buildBreadcrumbSchema, buildCollectionSchema } from "@/seo";
import { buildFaqSchema, buildItemListSchema } from "@/seo/programmatic-schema";

type LinkItem = {
  label: string;
  href: string;
};

type LandingPageProps = {
  title: string;
  description: string;
  path: string;
  items: GirlNameRecord[];
  intro: string;
  breadcrumbs: Array<{ label: string; href: string }>;
  faqs: Array<{ question: string; answer: string }>;
  relatedLinks: LinkItem[];
  ctaText: string;
  page?: number;
  totalPages?: number;
  prevHref?: string | null;
  nextHref?: string | null;
};

export function LandingPage(props: LandingPageProps) {
  const {
    title,
    description,
    path,
    items,
    intro,
    breadcrumbs,
    faqs,
    relatedLinks,
    ctaText,
    page,
    totalPages,
    prevHref,
    nextHref
  } = props;

  return (
    <main className="page-root">
      <section className="surface">
        <Breadcrumbs items={breadcrumbs} />
        <p className="eyebrow">Category Explorer</p>
        <h1>{title}</h1>
        <p>{intro}</p>
        <p>{description}</p>
      </section>

      <section className="surface">
        <div className="section-heading">
          <h2>Names List</h2>
          <span>{items.length} results on this page</span>
        </div>
        <NameList items={items} />
      </section>

      {typeof page === "number" && typeof totalPages === "number" ? (
        <section className="surface" aria-label="Pagination">
          <p>
            Page {page} of {totalPages}
          </p>
          <p>
            {prevHref ? <Link rel="prev" href={prevHref}>Previous</Link> : null}
            {prevHref && nextHref ? " | " : null}
            {nextHref ? <Link rel="next" href={nextHref}>Next</Link> : null}
          </p>
        </section>
      ) : null}

      <section className="surface">
        <h2>Helpful FAQs</h2>
        <div className="faq-grid">
          {faqs.map((faq) => (
            <article key={faq.question}>
              <h3>{faq.question}</h3>
              <p>{faq.answer}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="surface grid-two">
        <article>
          <h2>Related Categories</h2>
          <ul className="feature-list">
            {relatedLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </article>
        <article>
          <h2>How To Use This Page</h2>
          <p>{ctaText}</p>
        </article>
      </section>

      <JsonLd
        data={buildBreadcrumbSchema(
          breadcrumbs.map((item) => ({
            name: item.label,
            item: item.href
          }))
        )}
      />
      <JsonLd data={buildCollectionSchema(title, description, path)} />
      <JsonLd data={buildItemListSchema(path, items)} />
      <JsonLd data={buildFaqSchema(faqs)} />
    </main>
  );
}
