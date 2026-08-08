import { getAllNames, getPopularNames, getRandomNames, getRecentlyAdded } from "@/lib/getNames";
import { getTrendingNames, letterPageHref, slugifySegment } from "@/lib/programmatic-seo";
import type { GirlNameRecord } from "@/types";

export function getSmartLinksForNamePage(name: GirlNameRecord) {
  const sameOrigin = getAllNames()
    .filter((n) => n.slug !== name.slug && n.origin === name.origin)
    .slice(0, 6);

  const sameLetter = getAllNames()
    .filter((n) => n.slug !== name.slug && n.firstLetter === name.firstLetter)
    .slice(0, 6);

  const sameMeaning = getAllNames()
    .filter((n) => n.slug !== name.slug && n.meaning === name.meaning)
    .slice(0, 6);

  const sameEnding = getAllNames()
    .filter((n) => n.slug !== name.slug && n.endsWith === name.endsWith)
    .slice(0, 6);

  return {
    sameOrigin,
    sameLetter,
    sameMeaning,
    sameEnding,
    popular: getPopularNames(8),
    random: getRandomNames(8),
    newest: getRecentlyAdded(8),
    trending: getTrendingNames(8),
    linkHub: [
      { label: "Popular 5 Letter Girl Names", href: "/popular" },
      { label: "Random Name Ideas", href: "/random" },
      { label: "Newest Additions", href: "/recent" },
      { label: `More ${name.origin} Names`, href: `/origin/${slugifySegment(name.origin)}` },
      { label: `Names Starting With ${name.firstLetter}`, href: letterPageHref(name.firstLetter) },
      { label: `Names Meaning ${name.meaning}`, href: `/meaning/${slugifySegment(name.meaning)}` }
    ]
  };
}
