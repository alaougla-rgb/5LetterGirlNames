import type { Metadata } from "next";
import Link from "next/link";
import { InstantSearch, JsonLd, NameList } from "@/components";
import { buildBreadcrumbSchema, buildCollectionSchema, buildMetadata } from "@/seo";
import { getFilters, searchNames } from "@/lib/getNames";
import { letterPageHref, slugifySegment } from "@/lib/programmatic-seo";

type SearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "Search 5 Letter Girl Names",
  description: "Server-side search for 5 letter girl names by meaning, origin, or spelling.",
  path: "/search",
  keywords: ["search 5 letter girl names", "girl names finder"]
});

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";
  const results = query ? searchNames(query, { limit: 100 }) : [];
  const filters = getFilters();

  return (
    <main className="page-root">
      <section className="surface">
        <h1>Search 5 Letter Girl Names</h1>
        <p>
          Instant suggestions with server-side results. Search by exact name, meaning keyword, or origin.
        </p>
        <InstantSearch initialQuery={query} />
        {query ? <p className="query-chip">Active query: {query}</p> : null}
      </section>

      <section className="surface">
        <div className="section-heading">
          <h2>Search Results {query ? `for "${query}"` : ""}</h2>
          <span>{results.length} matches</span>
        </div>
        <NameList items={results} emptyText="No results. Try another spelling or switch to category browsing." />
      </section>

      <section className="surface grid-two">
        <article>
          <h2>Browse by Letter</h2>
          <ul className="link-pills">
            {filters.startsWith.slice(0, 26).map((letter) => (
              <li key={letter}>
                <Link href={letterPageHref(letter)}>{letter}</Link>
              </li>
            ))}
          </ul>
        </article>
        <article>
          <h2>Browse by Origin</h2>
          <ul className="link-pills">
            {filters.origins.slice(0, 16).map((origin) => (
              <li key={origin}>
                <Link href={`/origin/${slugifySegment(origin)}`}>{origin}</Link>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="surface">
        <h2>Need Better Discovery Paths?</h2>
        <p>
          Try style collections such as <Link href="/modern">modern</Link>, <Link href="/classic">classic</Link>,
          <Link href="/cute"> cute</Link>, and <Link href="/rare">rare</Link> to compare curated groups.
        </p>
      </section>

      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", item: "/" },
          { name: "Search", item: "/search" }
        ])}
      />
      <JsonLd
        data={buildCollectionSchema(
          "Search 5 Letter Girl Names",
          "Server-side search page for names, origins and meanings.",
          "/search"
        )}
      />
    </main>
  );
}
