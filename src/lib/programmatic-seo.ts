import { getAllNames } from "@/lib/getNames";
import type { GirlNameRecord } from "@/types";

export const PROGRAMMATIC_CATEGORIES = [
  "popular",
  "rare",
  "unique",
  "modern",
  "classic",
  "cute",
  "vintage",
  "religious",
  "biblical",
  "nature",
  "elegant",
  "short"
] as const;

export type ProgrammaticCategory = (typeof PROGRAMMATIC_CATEGORIES)[number];

const CATEGORY_COPY: Record<ProgrammaticCategory, { title: string; intro: string }> = {
  popular: {
    title: "Popular 5 Letter Girl Names",
    intro: "These names are frequently chosen and widely searched by families in the USA."
  },
  rare: {
    title: "Rare 5 Letter Girl Names",
    intro: "Discover uncommon five-letter girl names with distinct identity and low saturation."
  },
  unique: {
    title: "Unique 5 Letter Girl Names",
    intro: "Explore unique five-letter girl names with standout style and memorable meanings."
  },
  modern: {
    title: "Modern 5 Letter Girl Names",
    intro: "Modern five-letter girl names with contemporary tone and fresh appeal."
  },
  classic: {
    title: "Classic 5 Letter Girl Names",
    intro: "Classic five-letter girl names that remain timeless across generations."
  },
  cute: {
    title: "Cute 5 Letter Girl Names",
    intro: "Cute five-letter girl names with soft sound, charm, and playful personality."
  },
  vintage: {
    title: "Vintage 5 Letter Girl Names",
    intro: "Vintage five-letter girl names with heritage style and enduring character."
  },
  religious: {
    title: "Religious 5 Letter Girl Names",
    intro: "Religious five-letter girl names inspired by faith, values, and spiritual roots."
  },
  biblical: {
    title: "Biblical 5 Letter Girl Names",
    intro: "Biblical five-letter girl names connected to scriptural history and meaning."
  },
  nature: {
    title: "Nature 5 Letter Girl Names",
    intro: "Nature-inspired five-letter girl names linked to flowers, trees, light, and earth."
  },
  elegant: {
    title: "Elegant 5 Letter Girl Names",
    intro: "Elegant five-letter girl names known for poise, grace, and polished sound."
  },
  short: {
    title: "Short 5 Letter Girl Names",
    intro: "Short five-letter girl names that are simple, clear, and easy to remember."
  }
};

export function getCategoryCopy(category: ProgrammaticCategory) {
  return CATEGORY_COPY[category];
}

export function isProgrammaticCategory(value: string): value is ProgrammaticCategory {
  return PROGRAMMATIC_CATEGORIES.includes(value as ProgrammaticCategory);
}

export function getNamesByCategory(category: ProgrammaticCategory): GirlNameRecord[] {
  const names = getAllNames();

  switch (category) {
    case "popular":
      return names.filter((n) => n.popularity === "High");
    case "rare":
      return names.filter((n) => n.popularity === "Low");
    case "unique":
      return names.filter((n) => n.popularity !== "High");
    case "modern":
      return names.filter((n) => /modern/i.test(n.category));
    case "classic":
      return names.filter((n) => /classic/i.test(n.category));
    case "cute":
      return names.filter((n) => n.vowels >= 2 && n.syllables <= 2);
    case "vintage":
      return names.filter((n) => /classic|royal/i.test(n.category));
    case "religious":
      return names.filter((n) => /spiritual/i.test(n.category) || /hebrew|arabic/.test(n.origin.toLowerCase()));
    case "biblical":
      return names.filter((n) => /hebrew/i.test(n.origin));
    case "nature":
      return names.filter((n) => /nature|flower|tree|bird/i.test(`${n.category} ${n.meaning} ${n.description}`));
    case "elegant":
      return names.filter((n) => /elegant|classic|royal/i.test(n.category));
    case "short":
      return names.filter((n) => n.syllables <= 2);
    default:
      return [];
  }
}

export function getTrendingNames(limit = 24): GirlNameRecord[] {
  const names = getAllNames();
  return [...names]
    .sort((a, b) => {
      const popularityScore = scorePopularity(b.popularity) - scorePopularity(a.popularity);
      if (popularityScore !== 0) {
        return popularityScore;
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    })
    .slice(0, limit);
}

export function paginate<T>(items: T[], page: number, pageSize: number) {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.max(1, Math.min(page, totalPages));
  const start = (safePage - 1) * pageSize;

  return {
    page: safePage,
    pageSize,
    totalItems,
    totalPages,
    items: items.slice(start, start + pageSize),
    hasPrev: safePage > 1,
    hasNext: safePage < totalPages,
    prevPage: safePage > 1 ? safePage - 1 : null,
    nextPage: safePage < totalPages ? safePage + 1 : null
  };
}

export function getCombinationParams() {
  const names = getAllNames();
  const letters = unique(names.map((n) => n.firstLetter.toLowerCase()));
  const origins = unique(names.map((n) => slugifySegment(n.origin)));
  const meanings = unique(names.map((n) => slugifySegment(n.meaning)));
  const categories = [...PROGRAMMATIC_CATEGORIES];

  const letterOrigin = letters.flatMap((letter) =>
    origins.map((origin) => ({ letter, origin }))
  );

  const letterCategory = letters.flatMap((letter) =>
    categories.map((category) => ({ letter, category }))
  );

  const originCategory = origins.flatMap((origin) =>
    categories.map((category) => ({ origin, category }))
  );

  const meaningCategory = meanings.flatMap((meaning) =>
    categories.map((category) => ({ meaning, category }))
  );

  const meaningLetter = meanings.flatMap((meaning) =>
    letters.map((letter) => ({ meaning, letter }))
  );

  return {
    letterOrigin,
    letterCategory,
    originCategory,
    meaningCategory,
    meaningLetter
  };
}

type FilterInput = {
  letter?: string;
  origin?: string;
  meaning?: string;
  category?: ProgrammaticCategory;
  endsWith?: string;
};

export function filterNames(input: FilterInput): GirlNameRecord[] {
  let items = getAllNames();

  if (input.letter) {
    const letter = input.letter.toLowerCase();
    items = items.filter((n) => n.firstLetter.toLowerCase() === letter);
  }

  if (input.endsWith) {
    const ending = input.endsWith.toLowerCase();
    items = items.filter((n) => n.lastLetter.toLowerCase() === ending);
  }

  if (input.origin) {
    const origin = fromSlugSegment(input.origin);
    items = items.filter((n) => n.origin.toLowerCase() === origin);
  }

  if (input.meaning) {
    const meaning = fromSlugSegment(input.meaning);
    items = items.filter((n) => n.meaning.toLowerCase() === meaning);
  }

  if (input.category) {
    const categoryItems = new Set(getNamesByCategory(input.category).map((n) => n.slug));
    items = items.filter((n) => categoryItems.has(n.slug));
  }

  return items.sort((a, b) => a.name.localeCompare(b.name));
}

export function buildRelatedLandingLinks() {
  const letters = unique(getAllNames().map((n) => n.firstLetter.toLowerCase())).slice(0, 8);
  const origins = unique(getAllNames().map((n) => slugifySegment(n.origin))).slice(0, 8);
  const meanings = unique(getAllNames().map((n) => slugifySegment(n.meaning))).slice(0, 8);

  return {
    letters: letters.map((letter) => ({ label: `Names Starting With ${letter.toUpperCase()}`, href: letterPageHref(letter) })),
    origins: origins.map((origin) => ({ label: `${fromSlugSegment(origin)} Names`, href: `/origin/${origin}` })),
    meanings: meanings.map((meaning) => ({ label: `Names Meaning ${fromSlugSegment(meaning)}`, href: `/meaning/${meaning}` }))
  };
}

export function unique<T>(items: T[]): T[] {
  return [...new Set(items)];
}

export function slugifySegment(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, "-");
}

export function fromSlugSegment(input: string): string {
  return input.replace(/-/g, " ").trim().toLowerCase();
}

/** Public-facing pretty URL for the letter browse page (rewritten internally to /letter/[letter]). */
export function letterPageHref(letter: string): string {
  return `/girl-names-starting-with-${letter.trim().toLowerCase()}`;
}


function scorePopularity(popularity: GirlNameRecord["popularity"]): number {
  if (popularity === "High") {
    return 3;
  }

  if (popularity === "Medium") {
    return 2;
  }

  return 1;
}
