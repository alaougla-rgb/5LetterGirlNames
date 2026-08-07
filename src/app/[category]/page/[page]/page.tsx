import { notFound } from "next/navigation";
import dynamic from "next/dynamic";
import type { Metadata } from "next";
import { buildMetadata } from "@/seo";
import {
  PROGRAMMATIC_CATEGORIES,
  getCategoryCopy,
  getNamesByCategory,
  isProgrammaticCategory,
  type ProgrammaticCategory,
  paginate
} from "@/lib/programmatic-seo";
import { buildFaqs, buildLandingDescription, buildLandingIntro } from "@/seo/page-copy";

const LandingPage = dynamic(() => import("@/components/seo/landing-page").then((mod) => mod.LandingPage));

type CategoryPaginationProps = {
  params: Promise<{ category: string; page: string }>;
};

export const revalidate = 86400;

export function generateStaticParams() {
  const params: Array<{ category: string; page: string }> = [];

  for (const category of PROGRAMMATIC_CATEGORIES.filter((c) => c !== "popular")) {
    const total = getNamesByCategory(category).length;
    const pages = Math.max(1, Math.ceil(total / 30));

    for (let page = 2; page <= pages; page += 1) {
      params.push({ category, page: String(page) });
    }
  }

  return params;
}

export async function generateMetadata({ params }: CategoryPaginationProps): Promise<Metadata> {
  const { category, page } = await params;

  if (!isProgrammaticCategory(category)) {
    return buildMetadata({
      title: "Category Page",
      description: "Category results page.",
      path: `/${category}/page/${page}`
    });
  }

  const copy = getCategoryCopy(category);

  return buildMetadata({
    title: `${copy.title} - Page ${page}`,
    description: `${copy.intro} Page ${page} with additional results.`,
    path: `/${category}/page/${page}`,
    keywords: ["5 letter girl names", `${category} names page ${page}`]
  });
}

export default async function CategoryPaginationPage({ params }: CategoryPaginationProps) {
  const { category, page } = await params;

  if (!isProgrammaticCategory(category)) {
    notFound();
  }

  const categoryKey = category as ProgrammaticCategory;

  const pageNumber = Number(page);
  if (Number.isNaN(pageNumber) || pageNumber < 2) {
    notFound();
  }

  const allItems = getNamesByCategory(categoryKey);
  const paged = paginate(allItems, pageNumber, 30);

  if (!paged.items.length || paged.page !== pageNumber) {
    notFound();
  }

  const copy = getCategoryCopy(categoryKey);

  return (
    <LandingPage
      title={`${copy.title} - Page ${paged.page}`}
      description={buildLandingDescription(copy.title, allItems.length, `page ${paged.page}`)}
      path={`/${category}/page/${paged.page}`}
      items={paged.items}
      intro={buildLandingIntro(copy.title, `page ${paged.page}`)}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: copy.title, href: `/${categoryKey}` },
        { label: `Page ${paged.page}`, href: `/${categoryKey}/page/${paged.page}` }
      ]}
      faqs={buildFaqs({ topic: copy.title, qualifier: `page ${paged.page}` })}
      relatedLinks={[
        { label: `Back to ${copy.title}`, href: `/${categoryKey}` },
        { label: "Popular Names", href: "/popular" },
        { label: "Random Names", href: "/random" },
        { label: "Newest Names", href: "/recent" }
      ]}
      ctaText="Continue to related category pages to compare naming styles and discover more options."
      page={paged.page}
      totalPages={paged.totalPages}
      prevHref={
        paged.hasPrev
          ? paged.prevPage === 1
            ? `/${categoryKey}`
            : `/${categoryKey}/page/${paged.prevPage}`
          : null
      }
      nextHref={paged.hasNext ? `/${categoryKey}/page/${paged.nextPage}` : null}
    />
  );
}
