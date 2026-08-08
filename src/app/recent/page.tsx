import type { Metadata } from "next";
import { JsonLd, NameList, PageHeader } from "@/components";
import { getRecentlyAdded } from "@/lib/getNames";
import { buildBreadcrumbSchema, buildCollectionSchema, buildMetadata } from "@/seo";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "Recently Added 5 Letter Girl Names",
  description: "See the most recently added names in the 5 letter girl names index.",
  path: "/recent",
  keywords: ["recently added girl names", "new 5 letter girl names"]
});

export default function RecentPage() {
  const names = getRecentlyAdded(40);

  return (
    <main className="page-root">
      <PageHeader
        eyebrow="Newest"
        title="Recently Added 5 Letter Girl Names"
        description="See the most recently added names in the 5 letter girl names index."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Recent", href: "/recent" }
        ]}
      />
      <section className="surface">
        <NameList items={names} />
      </section>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", item: "/" },
          { name: "Recent", item: "/recent" }
        ])}
      />
      <JsonLd
        data={buildCollectionSchema(
          "Recently Added 5 Letter Girl Names",
          "Recently added names based on dataset timestamps.",
          "/recent"
        )}
      />
    </main>
  );
}
