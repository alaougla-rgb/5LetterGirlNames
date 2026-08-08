import { notFound } from "next/navigation";
import dynamic from "next/dynamic";
import type { Metadata } from "next";
import { buildMetadata } from "@/seo";
import {
  filterNames,
  getCategoryCopy,
  getCombinationParams,
  isProgrammaticCategory,
  letterPageHref,
  type ProgrammaticCategory,
  paginate
} from "@/lib/programmatic-seo";
import { buildFaqs, buildLandingDescription, buildLandingIntro } from "@/seo/page-copy";

const LandingPage = dynamic(() => import("@/components/seo/landing-page").then((mod) => mod.LandingPage));

type PageProps = {
  params: Promise<{ letter: string; category: string }>;
};

export const revalidate = 86400;

export function generateStaticParams() {
  return getCombinationParams().letterCategory;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { letter, category } = await params;
  const upper = letter.toUpperCase();

  return buildMetadata({
    title: `${category} 5 Letter Girl Names Starting With ${upper}`,
    description: `Browse ${category} five-letter girl names that begin with ${upper}.`,
    path: `/letter/${letter}/${category}`,
    keywords: ["5 letter girl names", `${category} names starting with ${upper}`]
  });
}

export default async function LetterCategoryPage({ params }: PageProps) {
  const { letter, category } = await params;

  if (!isProgrammaticCategory(category)) {
    notFound();
  }

  const categoryKey = category as ProgrammaticCategory;

  const items = filterNames({ letter, category: categoryKey });

  if (!items.length) {
    notFound();
  }

  const upper = letter.toUpperCase();
  const categoryCopy = getCategoryCopy(categoryKey);
  const paged = paginate(items, 1, 30);

  return (
    <LandingPage
      title={`${categoryCopy.title} Starting With ${upper}`}
      description={buildLandingDescription(categoryCopy.title, items.length, `letter ${upper}`)}
      path={`/letter/${letter}/${category}`}
      items={paged.items}
      intro={buildLandingIntro(categoryCopy.title, `starting with ${upper}`)}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: `Letter ${upper}`, href: letterPageHref(letter) },
        { label: categoryCopy.title, href: `/${category}` },
        { label: "Combination", href: `/letter/${letter}/${category}` }
      ]}
      faqs={buildFaqs({ topic: categoryCopy.title, qualifier: `starting with ${upper}` })}
      relatedLinks={[
        { label: `All ${categoryCopy.title}`, href: `/${category}` },
        { label: `All Letter ${upper} Names`, href: letterPageHref(letter) },
        { label: "Popular Names", href: "/popular" },
        { label: "Newest Names", href: "/recent" }
      ]}
      ctaText="Use category and letter combinations to surface highly relevant long-tail name ideas."
    />
  );
}
