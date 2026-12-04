import { NextResponse } from "next/server";
import { z } from "zod";

const resultSchema = z.object({
  results: z.array(
    z.object({
      id: z.number(),
      name: z.string(),
      latitude: z.number(),
      longitude: z.number(),
      timezone: z.string(),
      country: z.string().default(""),
      admin1: z.string().optional(),
    }),
  ).optional(),
});

export async function GET(request: Request): Promise<NextResponse> {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (query.length < 3 || query.length > 80) {
    return NextResponse.json({ error: "Enter at least three characters" }, { status: 400 });
  }

  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", query);
  url.searchParams.set("count", "6");
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");

  try {
    const response = await fetch(url, { next: { revalidate: 86_400 } });
    if (!response.ok) {
      return NextResponse.json({ error: "Location search is unavailable" }, { status: 502 });
    }

    const parsed = resultSchema.safeParse(await response.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Location search returned invalid data" }, { status: 502 });
    }

    const results = (parsed.data.results ?? []).map((result) => ({
      id: String(result.id),
      label: [result.name, result.admin1].filter(Boolean).join(", "),
      country: result.country,
      latitude: result.latitude,
      longitude: result.longitude,
      timezone: result.timezone,
    }));

    return NextResponse.json({ results }, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
    });
  } catch {
    return NextResponse.json({ error: "Unable to search locations" }, { status: 502 });
  }
}
