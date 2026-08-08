import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd, NameList, PageHeader } from "@/components";
import { getFilters, getNamesByEnding } from "@/lib/getNames";
import { buildBreadcrumbSchema, buildCollectionSchema, buildMetadata } from "@/seo";

type EndsWithPageProps = {
  params: Promise<{ letter: string }>;
};

export const revalidate = 86400;

export function generateStaticParams() {
  return getFilters().endsWith.map((letter) => ({ letter: letter.toLowerCase() }));
}

export async function generateMetadata({ params }: EndsWithPageProps): Promise<Metadata> {
  const { letter } = await params;
  const upper = letter.toUpperCase();

  return buildMetadata({
    title: `5 Letter Girl Names Ending With ${upper}`,
    description: `Explore 5 letter girl names that end with ${upper}.`,
    path: `/ends-with/${letter}`,
    keywords: ["5 letter girl names", `girl names ending with ${upper}`]
  });
}

export default async function EndsWithPage({ params }: EndsWithPageProps) {
  const { letter } = await params;
  const items = getNamesByEnding(letter);

  if (!items.length) {
    notFound();
  }

  const upper = letter.toUpperCase();

  return (
    <main className="page-root">
      <PageHeader
        eyebrow="Ending Letter"
        title={`5 Letter Girl Names Ending With ${upper}`}
        description={`Explore 5 letter girl names that end with ${upper}.`}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: `Ends With ${upper}`, href: `/ends-with/${letter}` }
        ]}
      />
      <section className="surface">
        <NameList items={items} />
      </section>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", item: "/" },
          { name: `Ends With ${upper}`, item: `/ends-with/${letter}` }
        ])}
      />
      <JsonLd
        data={buildCollectionSchema(
          `5 Letter Girl Names Ending With ${upper}`,
          `Names ending with ${upper}.`,
          `/ends-with/${letter}`
        )}
      />
    </main>
  );
}
