import type { Metadata } from "next";
import { JsonLd, NameList, PageHeader } from "@/components";
import { getPopularNames } from "@/lib/getNames";
import { buildBreadcrumbSchema, buildCollectionSchema, buildMetadata } from "@/seo";

export const revalidate = 86400;

export const metadata: Metadata = buildMetadata({
  title: "Popular 5 Letter Girl Names",
  description: "Browse popular 5 letter girl names with meanings, origins and pronunciation.",
  path: "/popular",
  keywords: ["popular 5 letter girl names", "top girl names"]
});

export default function PopularPage() {
  const names = getPopularNames(200);

  return (
    <main className="page-root">
      <PageHeader
        eyebrow="Popularity"
        title="Popular 5 Letter Girl Names"
        description="Browse popular 5 letter girl names with meanings, origins and pronunciation."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Popular", href: "/popular" }
        ]}
      />
      <section className="surface">
        <NameList items={names} />
      </section>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", item: "/" },
          { name: "Popular", item: "/popular" }
        ])}
      />
      <JsonLd
        data={buildCollectionSchema(
          "Popular 5 Letter Girl Names",
          "Most popular names in the five letter girl names dataset.",
          "/popular"
        )}
      />
    </main>
  );
}
