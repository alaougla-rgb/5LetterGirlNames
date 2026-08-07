import type { Metadata } from "next";
import { JsonLd, NameList } from "@/components";
import { getRandomNames } from "@/lib/getNames";
import { buildBreadcrumbSchema, buildCollectionSchema, buildMetadata } from "@/seo";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "Random 5 Letter Girl Names",
  description: "Discover random 5 letter girl names for inspiration.",
  path: "/random",
  keywords: ["random girl names", "5 letter girl names"]
});

export default function RandomPage() {
  const names = getRandomNames(20);

  return (
    <main>
      <h1>Random 5 Letter Girl Names</h1>
      <NameList items={names} />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", item: "/" },
          { name: "Random", item: "/random" }
        ])}
      />
      <JsonLd
        data={buildCollectionSchema(
          "Random 5 Letter Girl Names",
          "A randomized set of names from the full dataset.",
          "/random"
        )}
      />
    </main>
  );
}
