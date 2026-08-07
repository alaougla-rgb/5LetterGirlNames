import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd, NameList } from "@/components";
import { getFilters, getNamesByConsonantCount } from "@/lib/getNames";
import { buildBreadcrumbSchema, buildCollectionSchema, buildMetadata } from "@/seo";

type ConsonantsPageProps = {
  params: Promise<{ count: string }>;
};

export const revalidate = 86400;

export function generateStaticParams() {
  return getFilters().consonants.map((count) => ({ count: String(count) }));
}

export async function generateMetadata({ params }: ConsonantsPageProps): Promise<Metadata> {
  const { count } = await params;

  return buildMetadata({
    title: `5 Letter Girl Names With ${count} Consonants`,
    description: `Browse 5 letter girl names that contain ${count} consonants.`,
    path: `/consonants/${count}`,
    keywords: ["5 letter girl names", `${count} consonants girl names`]
  });
}

export default async function ConsonantsPage({ params }: ConsonantsPageProps) {
  const { count } = await params;
  const parsed = Number(count);
  const items = Number.isNaN(parsed) ? [] : getNamesByConsonantCount(parsed);

  if (!items.length) {
    notFound();
  }

  return (
    <main>
      <h1>5 Letter Girl Names With {count} Consonants</h1>
      <NameList items={items} />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", item: "/" },
          { name: `${count} Consonants`, item: `/consonants/${count}` }
        ])}
      />
      <JsonLd
        data={buildCollectionSchema(
          `5 Letter Girl Names With ${count} Consonants`,
          `Names with ${count} consonants.`,
          `/consonants/${count}`
        )}
      />
    </main>
  );
}
