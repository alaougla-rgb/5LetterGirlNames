import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumbs, JsonLd, NameList } from "@/components";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildItemListSchema,
  buildMetadata,
  buildNameSchema,
  buildPersonSchema
} from "@/seo";
import { getNameBySlug, getStaticRouteParams, relatedNames } from "@/lib/getNames";
import { getSmartLinksForNamePage } from "@/lib/internal-links";
import { letterPageHref, slugifySegment } from "@/lib/programmatic-seo";

type NamePageProps = {
  params: Promise<{ slug: string }>;
};

export const revalidate = 86400;

export function generateStaticParams() {
  return getStaticRouteParams().names;
}

export async function generateMetadata({ params }: NamePageProps): Promise<Metadata> {
  const { slug } = await params;
  const name = getNameBySlug(slug);

  if (!name) {
    return buildMetadata({
      title: "Name Not Found",
      description: "The requested 5 letter girl name was not found.",
      path: `/name/${slug}`
    });
  }

  return buildMetadata({
    title: name.seoTitle,
    description: name.seoDescription,
    path: `/name/${name.slug}`,
    keywords: ["5 letter girl names", name.name, name.origin, name.meaning]
  });
}

export default async function NamePage({ params }: NamePageProps) {
  const { slug } = await params;
  const name = getNameBySlug(slug);

  if (!name) {
    notFound();
  }

  const related = relatedNames(name.slug);
  const smart = getSmartLinksForNamePage(name);

  const faq = [
    {
      question: `What does ${name.name} mean?`,
      answer: `${name.name} means ${name.meaning} and is commonly associated with ${name.origin} origin.`
    },
    {
      question: `How popular is ${name.name}?`,
      answer: `${name.name} is currently tagged as ${name.popularity} popularity in our five-letter girl names index.`
    },
    {
      question: `What names are similar to ${name.name}?`,
      answer: "You can explore people also viewed, same-origin names, same-letter names, and same-meaning names below."
    }
  ];

  return (
    <main className="page-root">
      <section className="surface">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "All Names", href: "/name" },
            { label: name.name, href: `/name/${name.slug}` }
          ]}
        />
        <div className="name-hero">
          <div>
            <p className="eyebrow">5-Letter Girl Name Profile</p>
            <h1>{name.name}</h1>
            <p>{name.description}</p>
            <p className="query-chip">Pronunciation: {name.pronunciation}</p>
          </div>
          <div className="pill-cluster" aria-label="Primary tags">
            <span className="pill">{name.origin}</span>
            <span className={`pill popularity-${name.popularity.toLowerCase()}`}>{name.popularity}</span>
            <span className="pill">{name.meaning}</span>
          </div>
        </div>
      </section>

      <section className="surface">
        <h2>Name Details</h2>
        <dl className="stat-grid">
          <div><dt>Meaning</dt><dd>{name.meaning}</dd></div>
          <div><dt>Origin</dt><dd><Link href={`/origin/${slugifySegment(name.origin)}`}>{name.origin}</Link></dd></div>
          <div><dt>Popularity</dt><dd>{name.popularity}</dd></div>
          <div><dt>Letter Count</dt><dd>{name.letters}</dd></div>
          <div><dt>Vowels</dt><dd>{name.vowels}</dd></div>
          <div><dt>Consonants</dt><dd>{name.consonants}</dd></div>
          <div><dt>Syllables</dt><dd>{name.syllables}</dd></div>
          <div><dt>Starts With</dt><dd>{name.firstLetter}</dd></div>
          <div><dt>Ends With</dt><dd>{name.lastLetter}</dd></div>
        </dl>
      </section>

      <section className="surface">
        <h2>Related Names</h2>
        <NameList items={related} emptyText="No related names found yet." />
      </section>

      <section className="surface grid-two">
        <article>
          <h2>Same First Letter</h2>
          <NameList items={smart.sameLetter} emptyText="No same-letter names found." />
        </article>
        <article>
          <h2>Names with Same Ending</h2>
          <NameList items={smart.sameEnding} emptyText="No same-ending names found." />
        </article>
      </section>

      <section className="surface grid-two">
        <article>
          <h2>Similar Meanings</h2>
          <NameList items={smart.sameMeaning} emptyText="No same-meaning names found." />
        </article>
        <article>
          <h2>People Also Viewed</h2>
          <NameList items={smart.trending} emptyText="No trending names available." />
        </article>
      </section>

      <section className="surface grid-two">
        <article>
          <h2>Category Hubs</h2>
          <ul className="feature-list">
            {smart.linkHub.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </article>
        <article>
          <h2>You May Also Like</h2>
          <NameList items={smart.random} emptyText="No suggestions available." />
        </article>
      </section>

      <section className="surface">
        <h2>Helpful FAQs</h2>
        <div className="faq-grid">
          {faq.map((entry) => (
            <article key={entry.question}>
              <h3>{entry.question}</h3>
              <p>{entry.answer}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="surface seo-copy">
        <p>
          Continue exploring with <Link href={letterPageHref(name.firstLetter)}>letter {name.firstLetter}</Link>,
          <Link href={`/origin/${slugifySegment(name.origin)}`}> {name.origin} names</Link>, and
          <Link href={`/meaning/${slugifySegment(name.meaning)}`}> meaning pages</Link>.
        </p>
      </section>

      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", item: "/" },
          { name: "All Names", item: "/name" },
          { name: name.name, item: `/name/${name.slug}` }
        ])}
      />
      <JsonLd data={buildNameSchema(name)} />
      <JsonLd data={buildPersonSchema(name)} />
      <JsonLd data={buildItemListSchema(`/name/${name.slug}`, related)} />
      <JsonLd data={buildFaqSchema(faq)} />
    </main>
  );
}
