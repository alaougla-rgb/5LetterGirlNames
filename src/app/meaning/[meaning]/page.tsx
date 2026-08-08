import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd, NameList, PageHeader } from "@/components";
import { buildBreadcrumbSchema, buildCollectionSchema, buildMetadata } from "@/seo";
import { fromMeaningSlug, getNamesByMeaning, getStaticRouteParams } from "@/lib/getNames";
import { toTitleCase } from "@/utils";

type MeaningPageProps = {
  params: Promise<{ meaning: string }>;
};

export const revalidate = 86400;

export function generateStaticParams() {
  return getStaticRouteParams().meanings;
}

export async function generateMetadata({ params }: MeaningPageProps): Promise<Metadata> {
  const { meaning } = await params;
  const text = toTitleCase(fromMeaningSlug(meaning));

  return buildMetadata({
    title: `5 Letter Girl Names Meaning ${text}`,
    description: `Explore 5 letter girl names connected to the meaning ${text}.`,
    path: `/meaning/${meaning}`,
    keywords: ["5 letter girl names", `girl names meaning ${text}`]
  });
}

export default async function MeaningPage({ params }: MeaningPageProps) {
  const { meaning } = await params;
  const meaningQuery = fromMeaningSlug(meaning);
  const items = getNamesByMeaning(meaningQuery);

  if (!items.length) {
    notFound();
  }

  const meaningLabel = toTitleCase(meaningQuery);

  return (
    <main className="page-root">
      <PageHeader
        eyebrow="Meaning Browse"
        title={`5 Letter Girl Names Meaning ${meaningLabel}`}
        description={`Explore 5 letter girl names connected to the meaning ${meaningLabel}.`}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: `Meaning ${meaningLabel}`, href: `/meaning/${meaning}` }
        ]}
      />
      <section className="surface">
        <NameList items={items} />
      </section>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", item: "/" },
          { name: `Meaning ${meaningLabel}`, item: `/meaning/${meaning}` }
        ])}
      />
      <JsonLd
        data={buildCollectionSchema(
          `5 Letter Girl Names Meaning ${meaningLabel}`,
          `Meaning page for ${meaningLabel} names.`,
          `/meaning/${meaning}`
        )}
      />
    </main>
  );
}
