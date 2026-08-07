import type { Metadata } from "next";
import { NameList, JsonLd } from "@/components";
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
    <main>
      <h1>All 5 Letter Girl Names</h1>
      <NameList items={names} />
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
