export type PopularityLevel = "High" | "Medium" | "Low";

export type GirlNameRecord = {
  id: number;
  name: string;
  slug: string;
  letters: number;
  origin: string;
  meaning: string;
  pronunciation: string;
  gender: "Girl";
  popularity: PopularityLevel;
  startsWith: string;
  endsWith: string;
  syllables: number;
  firstLetter: string;
  lastLetter: string;
  vowels: number;
  consonants: number;
  alphabetPosition: number;
  category: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  relatedNames: string[];
  createdAt: string;
};

export type NameFilters = {
  startsWith: string[];
  endsWith: string[];
  origins: string[];
  meanings: string[];
  popularity: PopularityLevel[];
  vowels: number[];
  consonants: number[];
};
