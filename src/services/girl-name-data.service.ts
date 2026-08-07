import dataset from "../../data/girl-names.json";
import type { GirlNameRecord } from "@/types";

export const girlNameDataset: GirlNameRecord[] = dataset as GirlNameRecord[];

export function getAllGirlNames() {
  return girlNameDataset;
}
