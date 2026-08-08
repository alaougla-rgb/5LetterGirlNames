import type { Metadata } from "next";
import { JsonLd, NameList, PageHeader } from "@/components";
import { getAllNames } from "@/lib/getNames";
import { buildBreadcrumbSchema, buildCollectionSchema, buildMetadata } from "@/seo";

export const revalidate = 86400;

export const metadata: Metadata = buildMetadata({
  title: "Alphabetical 5 Letter Girl Names",
  description: "Browse all 5 letter girl names sorted alphabetically.",
  path: "/alphabetical",
  keywords: ["alphabetical girl names", "5 letter girl names list"]
});

export default function AlphabeticalPage() {
  const names = [...getAllNames()].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <main className="page-root">
      <PageHeader
        eyebrow="A to Z"
        title="Alphabetical 5 Letter Girl Names"
        description="Browse all 5 letter girl names sorted alphabetically."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Alphabetical", href: "/alphabetical" }
        ]}
      />
      <section className="surface">
        <NameList items={names} />
      </section>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", item: "/" },
          { name: "Alphabetical", item: "/alphabetical" }
        ])}
      />
      <JsonLd
        data={buildCollectionSchema(
          "Alphabetical 5 Letter Girl Names",
          "All names in alphabetical order.",
          "/alphabetical"
        )}
      />
    </main>
  );
}
