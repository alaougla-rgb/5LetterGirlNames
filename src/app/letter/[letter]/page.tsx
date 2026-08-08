import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd, NameList, PageHeader } from "@/components";
import { buildBreadcrumbSchema, buildCollectionSchema, buildMetadata } from "@/seo";
import { getNamesByLetter, getStaticRouteParams } from "@/lib/getNames";
import { letterPageHref } from "@/lib/programmatic-seo";

type LetterPageProps = {
  params: Promise<{ letter: string }>;
};

export const revalidate = 86400;

export function generateStaticParams() {
  return getStaticRouteParams().letters;
}

export async function generateMetadata({ params }: LetterPageProps): Promise<Metadata> {
  const { letter } = await params;
  const upper = letter.toUpperCase();

  return buildMetadata({
    title: `5 Letter Girl Names Starting With ${upper}`,
    description: `Explore 5 letter girl names that start with ${upper}.`,
    path: letterPageHref(letter),
    keywords: ["5 letter girl names", `girl names that start with ${upper}`]
  });
}

export default async function LetterPage({ params }: LetterPageProps) {
  const { letter } = await params;
  const items = getNamesByLetter(letter);

  if (!items.length) {
    notFound();
  }

  const upper = letter.toUpperCase();
  const href = letterPageHref(letter);

  return (
    <main className="page-root">
      <PageHeader
        eyebrow="Letter Browse"
        title={`5 Letter Girl Names Starting With ${upper}`}
        description={`Explore 5 letter girl names that start with ${upper}.`}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: `Letter ${upper}`, href }
        ]}
      />
      <section className="surface">
        <NameList items={items} />
      </section>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", item: "/" },
          { name: `Letter ${upper}`, item: href }
        ])}
      />
      <JsonLd
        data={buildCollectionSchema(
          `5 Letter Girl Names Starting With ${upper}`,
          `Names list for letter ${upper}.`,
          href
        )}
      />
    </main>
  );
}
