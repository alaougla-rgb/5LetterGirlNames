import type { Metadata } from "next";
import { JsonLd, NameList } from "@/components";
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
    <main>
      <h1>Alphabetical 5 Letter Girl Names</h1>
      <NameList items={names} />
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
