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
  params: Promise<{ meaning: string; category: string }>;
};

export const revalidate = 86400;

export function generateStaticParams() {
  return getCombinationParams().meaningCategory;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { meaning, category } = await params;
  const meaningLabel = toTitleCase(fromSlugSegment(meaning));

  return buildMetadata({
    title: `${category} 5 Letter Girl Names Meaning ${meaningLabel}`,
    description: `Explore ${category} five-letter girl names connected to ${meaningLabel}.`,
    path: `/meaning/${meaning}/${category}`,
    keywords: ["5 letter girl names", `${category} names meaning ${meaningLabel}`]
  });
}

export default async function MeaningCategoryPage({ params }: PageProps) {
  const { meaning, category } = await params;

  if (!isProgrammaticCategory(category)) {
    notFound();
  }

  const categoryKey = category as ProgrammaticCategory;

  const items = filterNames({ meaning, category: categoryKey });

  if (!items.length) {
    notFound();
  }

  const meaningLabel = toTitleCase(fromSlugSegment(meaning));
  const categoryCopy = getCategoryCopy(categoryKey);
  const paged = paginate(items, 1, 30);

  return (
    <LandingPage
      title={`${categoryCopy.title} Meaning ${meaningLabel}`}
      description={buildLandingDescription(categoryCopy.title, items.length, `meaning ${meaningLabel}`)}
      path={`/meaning/${meaning}/${category}`}
      items={paged.items}
      intro={buildLandingIntro(categoryCopy.title, `meaning ${meaningLabel}`)}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: `Meaning ${meaningLabel}`, href: `/meaning/${meaning}` },
        { label: categoryCopy.title, href: `/${category}` },
        { label: "Combination", href: `/meaning/${meaning}/${category}` }
      ]}
      faqs={buildFaqs({ topic: categoryCopy.title, qualifier: `meaning ${meaningLabel}` })}
      relatedLinks={[
        { label: `All Names Meaning ${meaningLabel}`, href: `/meaning/${meaning}` },
        { label: `All ${categoryCopy.title}`, href: `/${category}` },
        { label: "Popular Names", href: "/popular" },
        { label: "Recent Names", href: "/recent" }
      ]}
      ctaText="Combine meaning with style category to narrow to high-intent naming options."
    />
  );
}
