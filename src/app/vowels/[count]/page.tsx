import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd, NameList, PageHeader } from "@/components";
import { getFilters, getNamesByVowelCount } from "@/lib/getNames";
import { buildBreadcrumbSchema, buildCollectionSchema, buildMetadata } from "@/seo";

type VowelsPageProps = {
  params: Promise<{ count: string }>;
};

export const revalidate = 86400;

export function generateStaticParams() {
  return getFilters().vowels.map((count) => ({ count: String(count) }));
}

export async function generateMetadata({ params }: VowelsPageProps): Promise<Metadata> {
  const { count } = await params;

  return buildMetadata({
    title: `5 Letter Girl Names With ${count} Vowels`,
    description: `Browse 5 letter girl names that contain ${count} vowels.`,
    path: `/vowels/${count}`,
    keywords: ["5 letter girl names", `${count} vowels girl names`]
  });
}

export default async function VowelsPage({ params }: VowelsPageProps) {
  const { count } = await params;
  const parsed = Number(count);
  const items = Number.isNaN(parsed) ? [] : getNamesByVowelCount(parsed);

  if (!items.length) {
    notFound();
  }

  return (
    <main className="page-root">
      <PageHeader
        eyebrow="Vowel Count"
        title={`5 Letter Girl Names With ${count} Vowels`}
        description={`Browse 5 letter girl names that contain ${count} vowels.`}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: `${count} Vowels`, href: `/vowels/${count}` }
        ]}
      />
      <section className="surface">
        <NameList items={items} />
      </section>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", item: "/" },
          { name: `${count} Vowels`, item: `/vowels/${count}` }
        ])}
      />
      <JsonLd
        data={buildCollectionSchema(
          `5 Letter Girl Names With ${count} Vowels`,
          `Names with ${count} vowels.`,
          `/vowels/${count}`
        )}
      />
    </main>
  );
}
