import type { Metadata } from "next";
import { NameList, JsonLd, PageHeader } from "@/components";
import { getAllNames } from "@/lib/getNames";
import { buildBreadcrumbSchema, buildCollectionSchema, buildMetadata } from "@/seo";

export const revalidate = 86400;

export const metadata: Metadata = buildMetadata({
  title: "All 5 Letter Girl Names",
  description: "Browse all indexed 5 letter girl names in alphabetical order.",
  path: "/name",
  keywords: ["all 5 letter girl names", "girl names list"]
});

export default function NamesIndexPage() {
  const names = getAllNames();

  return (
    <main className="page-root">
      <PageHeader
        eyebrow="Directory"
        title="All 5 Letter Girl Names"
        description="Browse all indexed 5 letter girl names in alphabetical order."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "All Names", href: "/name" }
        ]}
      />
      <section className="surface">
        <NameList items={names} />
      </section>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", item: "/" },
          { name: "All Names", item: "/name" }
        ])}
      />
      <JsonLd
        data={buildCollectionSchema(
          "All 5 Letter Girl Names",
          "Complete list of 5 letter girl names.",
          "/name"
        )}
      />
    </main>
  );
}
