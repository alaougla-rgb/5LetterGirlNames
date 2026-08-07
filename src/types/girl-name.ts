export type GirlName = {
  name: string;
  length: 5;
  origin: string;
  meaning: string;
  firstLetter: string;
  lastLetter: string;
  vowels: number;
  consonants: number;
  popularity: number;
  pronunciation: string;
  syllables: number;
};

export type GirlNameDataset = {
  keyword: "5 letter girl names";
  updatedAt: string;
  total: number;
  names: GirlName[];
};
