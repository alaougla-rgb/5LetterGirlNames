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
  params: Promise<{ letter: string; origin: string }>;
};

export const revalidate = 86400;

export function generateStaticParams() {
  return getCombinationParams().letterOrigin;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { letter, origin } = await params;
  const originLabel = toTitleCase(fromSlugSegment(origin));
  const upper = letter.toUpperCase();

  return buildMetadata({
    title: `5 Letter Girl Names Starting With ${upper} of ${originLabel} Origin`,
    description: `Explore ${originLabel} five-letter girl names that start with ${upper}.`,
    path: `/letter/${letter}/origin/${origin}`,
    keywords: ["5 letter girl names", `${originLabel} names starting with ${upper}`]
  });
}

export default async function LetterOriginPage({ params }: PageProps) {
  const { letter, origin } = await params;
  const items = filterNames({ letter, origin });

  if (!items.length) {
    notFound();
  }

  const originLabel = toTitleCase(fromSlugSegment(origin));
  const upper = letter.toUpperCase();
  const paged = paginate(items, 1, 30);

  return (
    <LandingPage
      title={`5 Letter Girl Names Starting With ${upper} of ${originLabel} Origin`}
      description={buildLandingDescription("5 letter girl names", items.length, `${originLabel} + ${upper}`)}
      path={`/letter/${letter}/origin/${origin}`}
      items={paged.items}
      intro={buildLandingIntro("5 letter girl names", `${originLabel} origin and letter ${upper}`)}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: `Letter ${upper}`, href: letterPageHref(letter) },
        { label: `${originLabel} Origin`, href: `/origin/${origin}` },
        { label: "Combination", href: `/letter/${letter}/origin/${origin}` }
      ]}
      faqs={buildFaqs({ topic: "5 letter girl names", qualifier: `${originLabel} starting with ${upper}` })}
      relatedLinks={[
        { label: `All ${originLabel} Names`, href: `/origin/${origin}` },
        { label: `All Letter ${upper} Names`, href: letterPageHref(letter) },
        { label: "Popular Names", href: "/popular" },
        { label: "Random Names", href: "/random" }
      ]}
      ctaText="Compare multiple filters to find a name with the exact style and origin you want."
    />
  );
}
