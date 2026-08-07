import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd, NameList } from "@/components";
import { buildBreadcrumbSchema, buildCollectionSchema, buildMetadata } from "@/seo";
import { getNamesByLetter, getStaticRouteParams } from "@/lib/getNames";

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
    path: `/letter/${letter}`,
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

  return (
    <main>
      <h1>5 Letter Girl Names Starting With {upper}</h1>
      <NameList items={items} />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", item: "/" },
          { name: `Letter ${upper}`, item: `/letter/${letter}` }
        ])}
      />
      <JsonLd
        data={buildCollectionSchema(
          `5 Letter Girl Names Starting With ${upper}`,
          `Names list for letter ${upper}.`,
          `/letter/${letter}`
        )}
      />
    </main>
  );
}
