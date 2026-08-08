import { notFound } from "next/navigation";
import dynamic from "next/dynamic";
import type { Metadata } from "next";
import { buildMetadata } from "@/seo";
import {
  filterNames,
  fromSlugSegment,
  getCombinationParams,
  letterPageHref,
  paginate
} from "@/lib/programmatic-seo";
import { buildFaqs, buildLandingDescription, buildLandingIntro } from "@/seo/page-copy";
import { toTitleCase } from "@/utils";

const LandingPage = dynamic(() => import("@/components/seo/landing-page").then((mod) => mod.LandingPage));

type PageProps = {
  params: Promise<{ meaning: string; letter: string }>;
};

export const revalidate = 86400;

export function generateStaticParams() {
  return getCombinationParams().meaningLetter;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { meaning, letter } = await params;
  const meaningLabel = toTitleCase(fromSlugSegment(meaning));
  const upper = letter.toUpperCase();

  return buildMetadata({
    title: `5 Letter Girl Names Meaning ${meaningLabel} Starting With ${upper}`,
    description: `Find five-letter girl names meaning ${meaningLabel} that start with ${upper}.`,
    path: `/meaning/${meaning}/letter/${letter}`,
    keywords: ["5 letter girl names", `names meaning ${meaningLabel} starting with ${upper}`]
  });
}

export default async function MeaningLetterPage({ params }: PageProps) {
  const { meaning, letter } = await params;
  const items = filterNames({ meaning, letter });

  if (!items.length) {
    notFound();
  }

  const meaningLabel = toTitleCase(fromSlugSegment(meaning));
  const upper = letter.toUpperCase();
  const paged = paginate(items, 1, 30);

  return (
    <LandingPage
      title={`5 Letter Girl Names Meaning ${meaningLabel} Starting With ${upper}`}
      description={buildLandingDescription("5 letter girl names", items.length, `meaning ${meaningLabel} and letter ${upper}`)}
      path={`/meaning/${meaning}/letter/${letter}`}
      items={paged.items}
      intro={buildLandingIntro("5 letter girl names", `meaning ${meaningLabel} and starting with ${upper}`)}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: `Meaning ${meaningLabel}`, href: `/meaning/${meaning}` },
        { label: `Letter ${upper}`, href: letterPageHref(letter) },
        { label: "Combination", href: `/meaning/${meaning}/letter/${letter}` }
      ]}
      faqs={buildFaqs({ topic: "5 letter girl names", qualifier: `${meaningLabel} + ${upper}` })}
      relatedLinks={[
        { label: `All Names Meaning ${meaningLabel}`, href: `/meaning/${meaning}` },
        { label: `All Names Starting With ${upper}`, href: letterPageHref(letter) },
        { label: "Popular Names", href: "/popular" },
        { label: "Random Names", href: "/random" }
      ]}
      ctaText="Use combined meaning and letter targeting for highly specific naming searches."
    />
  );
}
