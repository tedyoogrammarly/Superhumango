import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export interface Place {
  name: string;
  lat: number;
  lng: number;
  country?: string;
  admin1?: string;
  timezone?: string;
}

/* eslint-disable @typescript-eslint/no-explicit-any */

/** Forward geocode: "London" -> a list of candidate places (Open-Meteo, no key). */
async function forward(q: string): Promise<Place[]> {
  const url =
    `https://geocoding-api.open-meteo.com/v1/search?` +
    new URLSearchParams({ name: q, count: "6", language: "en", format: "json" });
  const res = await fetch(url, { next: { revalidate: 86400 } });
  if (!res.ok) return [];
  const data = await res.json();
  const results: any[] = Array.isArray(data?.results) ? data.results : [];
  return results.map((r) => ({
    name: r.name,
    lat: r.latitude,
    lng: r.longitude,
    country: r.country,
    admin1: r.admin1,
    timezone: r.timezone,
  }));
}

/**
 * Reverse geocode: coords -> a human place name. BigDataCloud's client endpoint
 * is free and keyless. Falls back to a coordinate string on failure.
 */
async function reverse(lat: number, lng: number): Promise<Place> {
  const fallback: Place = {
    name: `${lat.toFixed(2)}, ${lng.toFixed(2)}`,
    lat,
    lng,
  };
  try {
    const url =
      `https://api.bigdatacloud.net/data/reverse-geocode-client?` +
      new URLSearchParams({
        latitude: String(lat),
        longitude: String(lng),
        localityLanguage: "en",
      });
    const res = await fetch(url, { next: { revalidate: 86400 } });
    if (!res.ok) return fallback;
    const d = await res.json();
    const name =
      d.city || d.locality || d.principalSubdivision || d.countryName;
    return {
      name: name || fallback.name,
      lat,
      lng,
      country: d.countryName,
      admin1: d.principalSubdivision,
    };
  } catch {
    return fallback;
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));

  try {
    if (q && q.trim()) {
      const results = await forward(q.trim());
      return NextResponse.json({ results });
    }
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      const place = await reverse(lat, lng);
      return NextResponse.json({ results: [place] });
    }
    return NextResponse.json({ error: "Provide q or lat/lng" }, { status: 400 });
  } catch (err) {
    console.error("geocode route failed", err);
    return NextResponse.json({ error: "Geocoding unavailable" }, { status: 502 });
  }
}
