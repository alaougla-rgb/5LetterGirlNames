import { NextResponse } from "next/server";
import { searchNames } from "@/lib/getNames";

export const revalidate = 3600;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const limitRaw = searchParams.get("limit") ?? "20";
  const popularityRaw = searchParams.get("popularity") ?? undefined;
  const originRaw = searchParams.get("origin") ?? undefined;
  const letterRaw = searchParams.get("letter") ?? undefined;
  const meaningRaw = searchParams.get("meaning") ?? undefined;
  const categoryRaw = searchParams.get("category") ?? undefined;
  const limit = Number.isNaN(Number(limitRaw)) ? 20 : Math.max(1, Math.min(100, Number(limitRaw)));

  if (!query.trim() && !originRaw && !letterRaw && !meaningRaw && !categoryRaw && !popularityRaw) {
    return NextResponse.json({ query: "", total: 0, results: [] });
  }

  const results = searchNames(query, {
    limit,
    popularity:
      popularityRaw === "High" || popularityRaw === "Medium" || popularityRaw === "Low"
        ? popularityRaw
        : undefined,
    origin: originRaw,
    letter: letterRaw,
    meaning: meaningRaw,
    category: categoryRaw
  });

  return NextResponse.json({
    query,
    total: results.length,
    results
  });
}
