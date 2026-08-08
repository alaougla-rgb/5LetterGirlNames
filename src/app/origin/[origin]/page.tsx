import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd, NameList, PageHeader } from "@/components";
import { buildBreadcrumbSchema, buildCollectionSchema, buildMetadata } from "@/seo";
import { fromOriginSlug, getNamesByOrigin, getStaticRouteParams } from "@/lib/getNames";
import { toTitleCase } from "@/utils";

type OriginPageProps = {
  params: Promise<{ origin: string }>;
};

export const revalidate = 86400;

export function generateStaticParams() {
  return getStaticRouteParams().origins;
}

export async function generateMetadata({ params }: OriginPageProps): Promise<Metadata> {
  const { origin } = await params;
  const originText = toTitleCase(fromOriginSlug(origin));

  return buildMetadata({
    title: `5 Letter Girl Names of ${originText} Origin`,
    description: `Discover 5 letter girl names with ${originText} origin and meaning.`,
    path: `/origin/${origin}`,
    keywords: ["5 letter girl names", `${originText} girl names`]
  });
}

export default async function OriginPage({ params }: OriginPageProps) {
  const { origin } = await params;
  const originQuery = fromOriginSlug(origin);
  const items = getNamesByOrigin(originQuery);

  if (!items.length) {
    notFound();
  }

  const originLabel = toTitleCase(originQuery);

  return (
    <main className="page-root">
      <PageHeader
        eyebrow="Origin Browse"
        title={`5 Letter Girl Names of ${originLabel} Origin`}
        description={`Discover 5 letter girl names with ${originLabel} origin and meaning.`}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: `${originLabel} Origin`, href: `/origin/${origin}` }
        ]}
      />
      <section className="surface">
        <NameList items={items} />
      </section>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", item: "/" },
          { name: `${originLabel} Origin`, item: `/origin/${origin}` }
        ])}
      />
      <JsonLd
        data={buildCollectionSchema(
          `5 Letter Girl Names of ${originLabel} Origin`,
          `Origin page for ${originLabel} names.`,
          `/origin/${origin}`
        )}
      />
    </main>
  );
}
