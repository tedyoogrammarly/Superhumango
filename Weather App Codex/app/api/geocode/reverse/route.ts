import { NextResponse } from "next/server";
import { z } from "zod";

const addressSchema = z.object({
  address: z.object({
    city: z.string().optional(),
    town: z.string().optional(),
    village: z.string().optional(),
    municipality: z.string().optional(),
    county: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
  }),
});

function validCoordinate(value: number, minimum: number, maximum: number): boolean {
  return Number.isFinite(value) && value >= minimum && value <= maximum;
}

export async function GET(request: Request): Promise<NextResponse> {
  const params = new URL(request.url).searchParams;
  const latitude = Number(params.get("latitude"));
  const longitude = Number(params.get("longitude"));

  if (!validCoordinate(latitude, -90, 90) || !validCoordinate(longitude, -180, 180)) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  const url = new URL("https://nominatim.openstreetmap.org/reverse");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("lat", latitude.toFixed(5));
  url.searchParams.set("lon", longitude.toFixed(5));
  url.searchParams.set("zoom", "10");
  url.searchParams.set("addressdetails", "1");

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "AtmosWeather/1.0 (local Next.js weather application)",
      },
      next: { revalidate: 86_400 },
    });
    if (!response.ok) {
      return NextResponse.json({ label: "Current location", country: "" });
    }

    const parsed = addressSchema.safeParse(await response.json());
    if (!parsed.success) {
      return NextResponse.json({ label: "Current location", country: "" });
    }

    const address = parsed.data.address;
    const locality = address.city
      ?? address.town
      ?? address.village
      ?? address.municipality
      ?? address.county
      ?? "Current location";
    const label = [locality, address.state].filter(Boolean).join(", ");

    return NextResponse.json({ label, country: address.country ?? "" }, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
    });
  } catch {
    return NextResponse.json({ label: "Current location", country: "" });
  }
}
