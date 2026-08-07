import { notFound } from "next/navigation";
import dynamic from "next/dynamic";
import type { Metadata } from "next";
import { buildMetadata } from "@/seo";
import {
  filterNames,
  fromSlugSegment,
  getCategoryCopy,
  getCombinationParams,
  isProgrammaticCategory,
  type ProgrammaticCategory,
  paginate
} from "@/lib/programmatic-seo";
import { buildFaqs, buildLandingDescription, buildLandingIntro } from "@/seo/page-copy";
import { toTitleCase } from "@/utils";

const LandingPage = dynamic(() => import("@/components/seo/landing-page").then((mod) => mod.LandingPage));

type PageProps = {
  params: Promise<{ origin: string; category: string }>;
};

export const revalidate = 86400;

export function generateStaticParams() {
  return getCombinationParams().originCategory;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { origin, category } = await params;
  const originLabel = toTitleCase(fromSlugSegment(origin));

  return buildMetadata({
    title: `${category} 5 Letter Girl Names of ${originLabel} Origin`,
    description: `Explore ${category} five-letter girl names with ${originLabel} origin.`,
    path: `/origin/${origin}/${category}`,
    keywords: ["5 letter girl names", `${category} ${originLabel} girl names`]
  });
}

export default async function OriginCategoryPage({ params }: PageProps) {
  const { origin, category } = await params;

  if (!isProgrammaticCategory(category)) {
    notFound();
  }

  const categoryKey = category as ProgrammaticCategory;

  const items = filterNames({ origin, category: categoryKey });

  if (!items.length) {
    notFound();
  }

  const originLabel = toTitleCase(fromSlugSegment(origin));
  const categoryCopy = getCategoryCopy(categoryKey);
  const paged = paginate(items, 1, 30);

  return (
    <LandingPage
      title={`${categoryCopy.title} of ${originLabel} Origin`}
      description={buildLandingDescription(categoryCopy.title, items.length, `${originLabel} origin`)}
      path={`/origin/${origin}/${category}`}
      items={paged.items}
      intro={buildLandingIntro(categoryCopy.title, `${originLabel} origin`)}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: `${originLabel} Origin`, href: `/origin/${origin}` },
        { label: categoryCopy.title, href: `/${category}` },
        { label: "Combination", href: `/origin/${origin}/${category}` }
      ]}
      faqs={buildFaqs({ topic: categoryCopy.title, qualifier: `${originLabel} origin` })}
      relatedLinks={[
        { label: `All ${originLabel} Names`, href: `/origin/${origin}` },
        { label: `All ${categoryCopy.title}`, href: `/${category}` },
        { label: "Popular Names", href: "/popular" },
        { label: "Random Names", href: "/random" }
      ]}
      ctaText="Refine by origin and category to discover high-intent long-tail name combinations."
    />
  );
}
