import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { InstantSearch, JsonLd, NameList } from "@/components";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildCollectionSchema,
  buildMetadata
} from "@/seo";
import { getFilters, getPopularNames, getRecentlyAdded } from "@/lib/getNames";
import { PROGRAMMATIC_CATEGORIES, getTrendingNames, letterPageHref, slugifySegment } from "@/lib/programmatic-seo";

export const revalidate = 86400;

export const metadata: Metadata = buildMetadata({
  title: "5 Letter Girl Names",
  description:
    "Explore 5 letter girl names by origin, meaning, popularity, first letter, and pronunciation.",
  path: "/",
  keywords: ["5 letter girl names", "girl names", "baby names"]
});

export default function HomePage() {
  const filters = getFilters();
  const popular = getPopularNames(12);
  const recent = getRecentlyAdded(8);
  const trending = getTrendingNames(8);
  const featuredStyles = PROGRAMMATIC_CATEGORIES.slice(0, 10);
  const popularMeanings = filters.meanings.slice(0, 12);
  const popularOrigins = filters.origins.slice(0, 12);
  const faqs = [
    {
      question: "How do I find the best 5 letter girl name quickly?",
      answer:
        "Start with search, then narrow by letter, origin, meaning, and style pages to compare names side-by-side."
    },
    {
      question: "Are all names exactly 5 letters?",
      answer: "Yes. Every listing in this directory is normalized to five letters."
    },
    {
      question: "Can I discover modern and unique options?",
      answer: "Yes. Use style collections such as modern, unique, rare, classic, cute, and elegant."
    }
  ];

  const breadcrumb = buildBreadcrumbSchema([{ name: "Home", item: "/" }]);
  const collectionSchema = buildCollectionSchema(
    "5 Letter Girl Names",
    "A searchable and filterable collection of 5 letter girl names.",
    "/"
  );
  const faqSchema = buildFaqSchema(faqs);

  return (
    <main className="page-root">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Premium Name Finder</p>
          <h1>Find Beautiful 5-Letter Girl Names Faster</h1>
          <p>
            Explore a structured, search-first directory with powerful filters by letter, origin, meaning,
            popularity, and style.
          </p>
          <InstantSearch className="hero-search" />
          <div className="kpi-row" aria-label="Platform stats">
            <article>
              <strong>{filters.origins.length}+</strong>
              <span>Origins</span>
            </article>
            <article>
              <strong>{filters.meanings.length}+</strong>
              <span>Meanings</span>
            </article>
            <article>
              <strong>{popular.length + recent.length + trending.length}</strong>
              <span>Curated Picks</span>
            </article>
          </div>
        </div>
        <div className="hero-art">
          <Image
            src="/images/hero-names.svg"
            alt="Illustration of name cards and search experience"
            width={1200}
            height={675}
            priority
            sizes="(max-width: 768px) 100vw, 1200px"
          />
        </div>
      </section>

      <section className="surface">
        <div className="section-heading">
          <h2>Popular 5-Letter Girl Names</h2>
          <Link href="/popular">View all</Link>
        </div>
        <NameList items={popular} />
      </section>

      <section className="surface">
        <div className="section-heading">
          <h2>Trending Names</h2>
          <Link href="/recent">Recently added</Link>
        </div>
        <NameList items={trending} />
      </section>

      <section className="surface">
        <div className="section-heading">
          <h2>Browse by First Letter (A-Z)</h2>
        </div>
        <ul className="link-pills">
          {filters.startsWith.map((letter) => (
            <li key={`letter-${letter}`}>
              <Link href={letterPageHref(letter)}>{letter}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="surface grid-two">
        <article>
          <h2>Browse by Origin</h2>
          <ul className="link-pills">
            {popularOrigins.map((origin) => (
              <li key={`origin-${origin}`}>
                <Link href={`/origin/${slugifySegment(origin)}`}>{origin}</Link>
              </li>
            ))}
          </ul>
        </article>
        <article>
          <h2>Browse by Meaning</h2>
          <ul className="link-pills">
            {popularMeanings.map((meaning) => (
              <li key={`meaning-${meaning}`}>
                <Link href={`/meaning/${slugifySegment(meaning)}`}>{meaning}</Link>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="surface grid-two">
        <article>
          <h2>Browse by Popularity</h2>
          <ul className="link-pills">
            {filters.popularity.map((level) => (
              <li key={`pop-${level}`}>
                <Link href={`/${level.toLowerCase()}`}>{level}</Link>
              </li>
            ))}
          </ul>
        </article>
        <article>
          <h2>Browse by Style</h2>
          <ul className="link-pills">
            {featuredStyles.map((style) => (
              <li key={`style-${style}`}>
                <Link href={`/${style}`}>{style}</Link>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="surface grid-two">
        <article>
          <h2>Featured Collections</h2>
          <ul className="feature-list">
            <li><Link href="/modern">Modern 5-letter names</Link></li>
            <li><Link href="/classic">Classic 5-letter names</Link></li>
            <li><Link href="/cute">Cute 5-letter names</Link></li>
            <li><Link href="/unique">Unique 5-letter names</Link></li>
            <li><Link href="/rare">Rare 5-letter names</Link></li>
            <li><Link href="/nature">Nature-inspired names</Link></li>
          </ul>
        </article>
        <article>
          <h2>Recently Added</h2>
          <NameList items={recent} />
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

      <section className="surface seo-copy">
        <h2>Why 5LetterGirlNames.com Is Built for Better Decisions</h2>
        <p>
          Our experience is designed around speed, organization, and search clarity. Every name page includes
          pronunciation, meaning, origin, popularity, syllables, vowel/consonant stats, related names, and
          intelligent internal links.
        </p>
        <p>
          With dedicated SEO landing pages by style, letter, origin, and meaning, families can move from broad
          inspiration to precise shortlists in seconds.
        </p>
      </section>

      <JsonLd data={breadcrumb} />
      <JsonLd data={collectionSchema} />
      <JsonLd data={faqSchema} />
    </main>
  );
}
