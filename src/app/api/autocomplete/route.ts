import { NextResponse } from "next/server";
import { getAutocompleteSuggestions } from "@/lib/getNames";

export const revalidate = 3600;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const limitRaw = searchParams.get("limit") ?? "8";
  const limit = Number.isNaN(Number(limitRaw)) ? 8 : Math.max(1, Math.min(20, Number(limitRaw)));

  const suggestions = getAutocompleteSuggestions(query, limit);

  return NextResponse.json({
    query,
    suggestions
  });
}
