import { notFound } from "next/navigation";
import dynamic from "next/dynamic";
import type { Metadata } from "next";
import { buildMetadata } from "@/seo";
import {
  PROGRAMMATIC_CATEGORIES,
  buildRelatedLandingLinks,
  getCategoryCopy,
  getNamesByCategory,
  isProgrammaticCategory,
  type ProgrammaticCategory,
  paginate
} from "@/lib/programmatic-seo";
import { buildFaqs, buildLandingDescription, buildLandingIntro } from "@/seo/page-copy";

const LandingPage = dynamic(() => import("@/components/seo/landing-page").then((mod) => mod.LandingPage));

type CategoryPageProps = {
  params: Promise<{ category: string }>;
};

export const revalidate = 86400;

const TOP_LEVEL_PROGRAMMATIC = PROGRAMMATIC_CATEGORIES.filter((c) => c !== "popular");

export function generateStaticParams() {
  return TOP_LEVEL_PROGRAMMATIC.map((category) => ({ category }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;

  if (!isProgrammaticCategory(category)) {
    return buildMetadata({
      title: "5 Letter Girl Names",
      description: "Explore 5 letter girl names by category.",
      path: `/${category}`
    });
  }

  const copy = getCategoryCopy(category);

  return buildMetadata({
    title: copy.title,
    description: `${copy.intro} Browse meanings, origins, and trending options.`,
    path: `/${category}`,
    keywords: ["5 letter girl names", `${category} 5 letter girl names`]
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;

  if (!isProgrammaticCategory(category)) {
    notFound();
  }

  const categoryKey = category as ProgrammaticCategory;

  const allItems = getNamesByCategory(categoryKey);

  if (!allItems.length) {
    notFound();
  }

  const pageData = paginate(allItems, 1, 30);
  const copy = getCategoryCopy(categoryKey);
  const links = buildRelatedLandingLinks();

  return (
    <LandingPage
      title={copy.title}
      description={buildLandingDescription(copy.title, allItems.length)}
      path={`/${category}`}
      items={pageData.items}
      intro={buildLandingIntro(copy.title)}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: copy.title, href: `/${categoryKey}` }
      ]}
      faqs={buildFaqs({ topic: copy.title, qualifier: categoryKey })}
      relatedLinks={[
        ...links.letters.slice(0, 4),
        ...links.origins.slice(0, 4),
        ...links.meanings.slice(0, 4)
      ]}
      ctaText="Use filters by letter, origin, meaning, and popularity to shortlist your favorite name quickly."
    />
  );
}
