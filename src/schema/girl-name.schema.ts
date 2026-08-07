import type { GirlName, GirlNameDataset } from "@/types/girl-name";

export function isGirlName(value: unknown): value is GirlName {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.name === "string" &&
    candidate.name.length === 5 &&
    candidate.length === 5 &&
    typeof candidate.origin === "string" &&
    typeof candidate.meaning === "string" &&
    typeof candidate.firstLetter === "string" &&
    typeof candidate.lastLetter === "string" &&
    typeof candidate.vowels === "number" &&
    typeof candidate.consonants === "number" &&
    typeof candidate.popularity === "number" &&
    typeof candidate.pronunciation === "string" &&
    typeof candidate.syllables === "number"
  );
}

export function isGirlNameDataset(value: unknown): value is GirlNameDataset {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  if (candidate.keyword !== "5 letter girl names") {
    return false;
  }

  if (!Array.isArray(candidate.names)) {
    return false;
  }

  return candidate.names.every(isGirlName);
}

export function assertGirlNameDataset(value: unknown): asserts value is GirlNameDataset {
  if (!isGirlNameDataset(value)) {
    throw new Error("Invalid girl-name dataset. Check src/data/girl-names.json.");
  }
}
