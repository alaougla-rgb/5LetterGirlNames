import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { GirlNameRecord } from "../src/types";

type FilterMap = Record<string, string[]>;

type GeneratedIndexes = {
  total: number;
  byStartsWith: FilterMap;
  byEndsWith: FilterMap;
  byOrigin: FilterMap;
  byMeaning: FilterMap;
  byPopularity: FilterMap;
  byVowels: FilterMap;
  byConsonants: FilterMap;
  alphabetical: string[];
  random: string[];
  recentlyAdded: string[];
};

async function main() {
  const root = process.cwd();
  const sourcePath = path.join(root, "data", "girl-names.json");
  const outDir = path.join(root, "data", "generated");

  const source = await readFile(sourcePath, "utf8");
  const names = JSON.parse(source) as GirlNameRecord[];

  const indexes: GeneratedIndexes = {
    total: names.length,
    byStartsWith: buildMap(names, (item) => item.startsWith.toLowerCase()),
    byEndsWith: buildMap(names, (item) => item.endsWith.toLowerCase()),
    byOrigin: buildMap(names, (item) => slugifySegment(item.origin)),
    byMeaning: buildMap(names, (item) => slugifySegment(item.meaning)),
    byPopularity: buildMap(names, (item) => item.popularity.toLowerCase()),
    byVowels: buildMap(names, (item) => String(item.vowels)),
    byConsonants: buildMap(names, (item) => String(item.consonants)),
    alphabetical: [...names].sort((a, b) => a.name.localeCompare(b.name)).map((item) => item.slug),
    random: [...names].sort(() => Math.random() - 0.5).map((item) => item.slug),
    recentlyAdded: [...names]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((item) => item.slug)
  };

  const normalized = names.map((item) => ({
    ...item,
    startsWithSlug: item.startsWith.toLowerCase(),
    endsWithSlug: item.endsWith.toLowerCase(),
    originSlug: slugifySegment(item.origin),
    meaningSlug: slugifySegment(item.meaning)
  }));

  await mkdir(outDir, { recursive: true });
  await Promise.all([
    writeFile(path.join(outDir, "names.normalized.json"), JSON.stringify(normalized, null, 2), "utf8"),
    writeFile(path.join(outDir, "indexes.json"), JSON.stringify(indexes, null, 2), "utf8")
  ]);

  console.log(`Generated ${names.length} names with multi-filter indexes.`);
}

function buildMap(items: GirlNameRecord[], keyBuilder: (item: GirlNameRecord) => string): FilterMap {
  const map: FilterMap = {};

  for (const item of items) {
    const key = keyBuilder(item);
    if (!map[key]) {
      map[key] = [];
    }

    map[key].push(item.slug);
  }

  for (const key of Object.keys(map)) {
    map[key] = map[key].sort();
  }

  return map;
}

function slugifySegment(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "-");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
