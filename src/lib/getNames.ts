import { cache } from "react";
import records from "../../data/girl-names.json";
import type { GirlNameRecord, NameFilters, PopularityLevel } from "@/types";

type SearchOptions = {
  limit?: number;
  popularity?: PopularityLevel;
  origin?: string;
  letter?: string;
  meaning?: string;
  category?: string;
};

type RelatedOptions = {
  limit?: number;
};

const NAME_DATASET: GirlNameRecord[] = [...(records as GirlNameRecord[])].sort(
  (a, b) => a.id - b.id
);

const NAME_BY_SLUG = new Map(NAME_DATASET.map((item) => [item.slug, item] as const));

const STARTS_WITH_INDEX = buildIndex(NAME_DATASET, (name) => name.startsWith.toLowerCase());
const ENDS_WITH_INDEX = buildIndex(NAME_DATASET, (name) => name.endsWith.toLowerCase());
const ORIGIN_INDEX = buildIndex(NAME_DATASET, (name) => name.origin.toLowerCase());
const MEANING_INDEX = buildIndex(NAME_DATASET, (name) => name.meaning.toLowerCase());
const VOWELS_INDEX = buildIndex(NAME_DATASET, (name) => String(name.vowels));
const CONSONANTS_INDEX = buildIndex(NAME_DATASET, (name) => String(name.consonants));
const LENGTH_INDEX = buildIndex(NAME_DATASET, (name) => String(name.letters));

function buildIndex(items: GirlNameRecord[], keyBuilder: (_item: GirlNameRecord) => string) {
  const index = new Map<string, GirlNameRecord[]>();

  for (const item of items) {
    const key = keyBuilder(item);
    const existing = index.get(key);

    if (!existing) {
      index.set(key, [item]);
      continue;
    }

    existing.push(item);
  }

  return index;
}

function sanitizeSlug(value: string): string {
  return value.trim().toLowerCase();
}

function alphabetical(items: GirlNameRecord[]): GirlNameRecord[] {
  return [...items].sort((a, b) => a.name.localeCompare(b.name));
}

function randomize(items: GirlNameRecord[]): GirlNameRecord[] {
  return [...items].sort(() => Math.random() - 0.5);
}

export const getAllNames = cache((): GirlNameRecord[] => NAME_DATASET);

export const getNameBySlug = cache((slug: string): GirlNameRecord | undefined => {
  return NAME_BY_SLUG.get(sanitizeSlug(slug));
});

export const getNamesByLetter = cache((letter: string): GirlNameRecord[] => {
  const result = STARTS_WITH_INDEX.get(letter.trim().toLowerCase());
  return result ? alphabetical(result) : [];
});

export const getNamesByOrigin = cache((origin: string): GirlNameRecord[] => {
  const result = ORIGIN_INDEX.get(origin.trim().toLowerCase());
  return result ? alphabetical(result) : [];
});

export const getNamesByLength = cache((length = 5): GirlNameRecord[] => {
  const result = LENGTH_INDEX.get(String(length));
  return result ? alphabetical(result) : [];
});

export const getPopularNames = cache((limit = 100): GirlNameRecord[] => {
  const popular = NAME_DATASET.filter((item) => item.popularity === "High");
  return alphabetical(popular).slice(0, limit);
});

export const searchNames = cache((query: string, options?: SearchOptions): GirlNameRecord[] => {
  const q = query.trim().toLowerCase();
  const limit = options?.limit ?? 30;

  const filtered = NAME_DATASET.filter((item) => {
    const matchesText =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.meaning.toLowerCase().includes(q) ||
      item.origin.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);

    if (!matchesText) {
      return false;
    }

    if (options?.popularity && item.popularity !== options.popularity) {
      return false;
    }

    if (options?.origin && item.origin.toLowerCase() !== options.origin.toLowerCase()) {
      return false;
    }

    if (options?.letter && item.firstLetter.toLowerCase() !== options.letter.toLowerCase()) {
      return false;
    }

    if (options?.meaning && item.meaning.toLowerCase() !== options.meaning.toLowerCase()) {
      return false;
    }

    if (options?.category && !item.category.toLowerCase().includes(options.category.toLowerCase())) {
      return false;
    }

    return true;
  });

  return alphabetical(filtered).slice(0, limit);
});

export const relatedNames = cache((slug: string, options?: RelatedOptions): GirlNameRecord[] => {
  const current = getNameBySlug(slug);
  if (!current) {
    return [];
  }

  const limit = options?.limit ?? 6;
  const relatedSlugSet = new Set(current.relatedNames.map((item) => item.toLowerCase()));

  const relatedDirect = NAME_DATASET.filter(
    (item) => item.slug !== current.slug && relatedSlugSet.has(item.name.toLowerCase())
  );

  if (relatedDirect.length >= limit) {
    return alphabetical(relatedDirect).slice(0, limit);
  }

  const semanticFallback = NAME_DATASET.filter(
    (item) =>
      item.slug !== current.slug &&
      (item.origin === current.origin || item.meaning === current.meaning || item.category === current.category)
  );

  const merged = new Map<string, GirlNameRecord>();
  for (const item of [...relatedDirect, ...semanticFallback]) {
    merged.set(item.slug, item);
  }

  return alphabetical([...merged.values()]).slice(0, limit);
});

export function getNamesByMeaning(meaning: string): GirlNameRecord[] {
  const result = MEANING_INDEX.get(meaning.trim().toLowerCase());
  return result ? alphabetical(result) : [];
}

export function getNamesByEnding(letter: string): GirlNameRecord[] {
  const result = ENDS_WITH_INDEX.get(letter.trim().toLowerCase());
  return result ? alphabetical(result) : [];
}

export function getNamesByVowelCount(vowels: number): GirlNameRecord[] {
  const result = VOWELS_INDEX.get(String(vowels));
  return result ? alphabetical(result) : [];
}

export function getNamesByConsonantCount(consonants: number): GirlNameRecord[] {
  const result = CONSONANTS_INDEX.get(String(consonants));
  return result ? alphabetical(result) : [];
}

export function getRecentlyAdded(limit = 20): GirlNameRecord[] {
  return [...NAME_DATASET]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}

export function getRandomNames(limit = 20): GirlNameRecord[] {
  return randomize(NAME_DATASET).slice(0, limit);
}

export function getFilters(): NameFilters {
  const startsWith = [...new Set(NAME_DATASET.map((item) => item.startsWith.toUpperCase()))].sort();
  const endsWith = [...new Set(NAME_DATASET.map((item) => item.endsWith.toUpperCase()))].sort();
  const origins = [...new Set(NAME_DATASET.map((item) => item.origin))].sort();
  const meanings = [...new Set(NAME_DATASET.map((item) => item.meaning))].sort();
  const popularity: PopularityLevel[] = ["High", "Medium", "Low"];
  const vowels = [...new Set(NAME_DATASET.map((item) => item.vowels))].sort((a, b) => a - b);
  const consonants = [...new Set(NAME_DATASET.map((item) => item.consonants))].sort((a, b) => a - b);

  return {
    startsWith,
    endsWith,
    origins,
    meanings,
    popularity,
    vowels,
    consonants
  };
}

export function getProgrammaticFilterIndexes() {
  return {
    startsWith: Object.fromEntries([...STARTS_WITH_INDEX.entries()].map(([k, v]) => [k, v.map((n) => n.slug)])),
    endsWith: Object.fromEntries([...ENDS_WITH_INDEX.entries()].map(([k, v]) => [k, v.map((n) => n.slug)])),
    origin: Object.fromEntries([...ORIGIN_INDEX.entries()].map(([k, v]) => [k, v.map((n) => n.slug)])),
    meaning: Object.fromEntries([...MEANING_INDEX.entries()].map(([k, v]) => [k, v.map((n) => n.slug)])),
    popularity: {
      high: NAME_DATASET.filter((item) => item.popularity === "High").map((item) => item.slug),
      medium: NAME_DATASET.filter((item) => item.popularity === "Medium").map((item) => item.slug),
      low: NAME_DATASET.filter((item) => item.popularity === "Low").map((item) => item.slug)
    },
    vowels: Object.fromEntries([...VOWELS_INDEX.entries()].map(([k, v]) => [k, v.map((n) => n.slug)])),
    consonants: Object.fromEntries([...CONSONANTS_INDEX.entries()].map(([k, v]) => [k, v.map((n) => n.slug)])),
    alphabetical: alphabetical(NAME_DATASET).map((item) => item.slug),
    random: getRandomNames(NAME_DATASET.length).map((item) => item.slug),
    recentlyAdded: getRecentlyAdded(NAME_DATASET.length).map((item) => item.slug)
  };
}

export function getAutocompleteSuggestions(query: string, limit = 8): string[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return [];
  }

  return alphabetical(
    NAME_DATASET.filter(
      (item) => item.name.toLowerCase().startsWith(q) || item.meaning.toLowerCase().startsWith(q)
    )
  )
    .map((item) => item.name)
    .slice(0, limit);
}

export function getStaticRouteParams() {
  const names = NAME_DATASET.map((item) => ({ slug: item.slug }));
  const letters = [...new Set(NAME_DATASET.map((item) => item.firstLetter.toLowerCase()))].map((letter) => ({
    letter
  }));
  const origins = [...new Set(NAME_DATASET.map((item) => item.origin.toLowerCase()))].map((origin) => ({
    origin: origin.replace(/\s+/g, "-")
  }));
  const meanings = [...new Set(NAME_DATASET.map((item) => item.meaning.toLowerCase()))].map((meaning) => ({
    meaning: meaning.replace(/\s+/g, "-")
  }));

  return { names, letters, origins, meanings };
}

export function getDatasetMeta() {
  const dates = NAME_DATASET.map((item) => new Date(item.createdAt).getTime()).filter((value) => !Number.isNaN(value));
  const newest = dates.length ? new Date(Math.max(...dates)) : new Date();
  const oldest = dates.length ? new Date(Math.min(...dates)) : new Date();

  return {
    totalNames: NAME_DATASET.length,
    lastUpdated: newest.toISOString(),
    firstIndexedAt: oldest.toISOString()
  };
}

export function fromOriginSlug(originSlug: string): string {
  return originSlug.replace(/-/g, " ").toLowerCase();
}

export function fromMeaningSlug(meaningSlug: string): string {
  return meaningSlug.replace(/-/g, " ").toLowerCase();
}
