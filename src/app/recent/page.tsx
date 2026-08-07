import type { Metadata } from "next";
import { JsonLd, NameList } from "@/components";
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
    <main>
      <h1>Recently Added 5 Letter Girl Names</h1>
      <NameList items={names} />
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
