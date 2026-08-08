import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

type Indexes = {
  byStartsWith: Record<string, string[]>;
  byEndsWith: Record<string, string[]>;
  byOrigin: Record<string, string[]>;
  byMeaning: Record<string, string[]>;
  byVowels: Record<string, string[]>;
  byConsonants: Record<string, string[]>;
  alphabetical: string[];
};

const PROGRAMMATIC_CATEGORIES = [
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

async function main() {
  const root = process.cwd();
  const generatedDir = path.join(root, "data", "generated");

  const indexesPath = path.join(generatedDir, "indexes.json");
  const file = await readFile(indexesPath, "utf8");
  const indexes = JSON.parse(file) as Indexes;

  const staticRoutes = new Set<string>([
    "/",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/data-source",
    "/name",
    "/search",
    "/popular",
    "/alphabetical",
    "/recent",
    "/random"
  ]);

  for (const category of PROGRAMMATIC_CATEGORIES) {
    staticRoutes.add(`/${category}`);
  }

  for (const slug of indexes.alphabetical) {
    staticRoutes.add(`/name/${slug}`);
  }

  for (const letter of Object.keys(indexes.byStartsWith)) {
    staticRoutes.add(`/girl-names-starting-with-${letter}`);
  }

  for (const letter of Object.keys(indexes.byEndsWith)) {
    staticRoutes.add(`/ends-with/${letter}`);
  }

  for (const origin of Object.keys(indexes.byOrigin)) {
    staticRoutes.add(`/origin/${origin}`);
  }

  for (const meaning of Object.keys(indexes.byMeaning)) {
    staticRoutes.add(`/meaning/${meaning}`);
  }

  for (const vowelCount of Object.keys(indexes.byVowels)) {
    staticRoutes.add(`/vowels/${vowelCount}`);
  }

  for (const consonantCount of Object.keys(indexes.byConsonants)) {
    staticRoutes.add(`/consonants/${consonantCount}`);
  }

  for (const letter of Object.keys(indexes.byStartsWith)) {
    for (const origin of Object.keys(indexes.byOrigin)) {
      staticRoutes.add(`/letter/${letter}/origin/${origin}`);
    }

    for (const category of PROGRAMMATIC_CATEGORIES) {
      staticRoutes.add(`/letter/${letter}/${category}`);
    }
  }

  for (const origin of Object.keys(indexes.byOrigin)) {
    for (const category of PROGRAMMATIC_CATEGORIES) {
      staticRoutes.add(`/origin/${origin}/${category}`);
    }
  }

  for (const meaning of Object.keys(indexes.byMeaning)) {
    for (const category of PROGRAMMATIC_CATEGORIES) {
      staticRoutes.add(`/meaning/${meaning}/${category}`);
    }

    for (const letter of Object.keys(indexes.byStartsWith)) {
      staticRoutes.add(`/meaning/${meaning}/letter/${letter}`);
    }
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    routeCount: staticRoutes.size,
    routes: [...staticRoutes].sort()
  };

  await mkdir(generatedDir, { recursive: true });
  await writeFile(path.join(generatedDir, "routes.manifest.json"), JSON.stringify(manifest, null, 2));

  console.log(`Generated static route manifest with ${manifest.routeCount} routes.`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
