import { NextRequest, NextResponse } from "next/server";
import { fetchTimeline } from "@/lib/weather/openmeteo";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const name = searchParams.get("name") ?? "";

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  // Round coordinates (~1.1km) so nearby users share cache entries and we make
  // far fewer upstream calls.
  const rlat = Math.round(lat * 100) / 100;
  const rlng = Math.round(lng * 100) / 100;

  try {
    const timeline = await fetchTimeline(rlat, rlng, name);
    return NextResponse.json(timeline, {
      headers: {
        "Cache-Control":
          "public, max-age=300, s-maxage=600, stale-while-revalidate=1800",
      },
    });
  } catch (err) {
    console.error("weather route failed", err);
    return NextResponse.json(
      { error: "Weather provider unavailable" },
      { status: 502 },
    );
  }
}
