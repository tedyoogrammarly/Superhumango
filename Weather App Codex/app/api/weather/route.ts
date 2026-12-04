import { NextResponse } from "next/server";

import { normalizeOpenMeteo } from "@/lib/weather/normalize";
import { openMeteoSchema } from "@/lib/weather/schema";

const OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast";

function validCoordinate(value: number, minimum: number, maximum: number): boolean {
  return Number.isFinite(value) && value >= minimum && value <= maximum;
}

function weatherUrl(latitude: number, longitude: number): URL {
  const url = new URL(OPEN_METEO_URL);
  url.searchParams.set("latitude", latitude.toFixed(2));
  url.searchParams.set("longitude", longitude.toFixed(2));
  url.searchParams.set("timezone", "auto");
  url.searchParams.set("timeformat", "unixtime");
  url.searchParams.set("past_hours", "24");
  url.searchParams.set("forecast_hours", "168");
  url.searchParams.set("forecast_days", "7");
  url.searchParams.set("temperature_unit", "celsius");
  url.searchParams.set("wind_speed_unit", "kmh");
  url.searchParams.set("precipitation_unit", "mm");
  url.searchParams.set(
    "current",
    [
      "temperature_2m",
      "apparent_temperature",
      "relative_humidity_2m",
      "precipitation",
      "rain",
      "snowfall",
      "weather_code",
      "cloud_cover",
      "wind_speed_10m",
      "wind_direction_10m",
      "wind_gusts_10m",
      "is_day",
    ].join(","),
  );
  url.searchParams.set(
    "hourly",
    [
      "temperature_2m",
      "apparent_temperature",
      "relative_humidity_2m",
      "precipitation",
      "precipitation_probability",
      "rain",
      "snowfall",
      "cloud_cover",
      "cloud_cover_low",
      "cloud_cover_mid",
      "cloud_cover_high",
      "visibility",
      "wind_speed_10m",
      "wind_direction_10m",
      "wind_gusts_10m",
      "shortwave_radiation",
      "weather_code",
      "is_day",
    ].join(","),
  );
  url.searchParams.set(
    "daily",
    [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "sunrise",
      "sunset",
      "precipitation_sum",
      "precipitation_probability_max",
      "wind_speed_10m_max",
      "wind_gusts_10m_max",
    ].join(","),
  );
  return url;
}

export async function GET(request: Request): Promise<NextResponse> {
  const requestUrl = new URL(request.url);
  const latitude = Number(requestUrl.searchParams.get("latitude"));
  const longitude = Number(requestUrl.searchParams.get("longitude"));
  const label = requestUrl.searchParams.get("label")?.trim().slice(0, 80) || "Current location";

  if (!validCoordinate(latitude, -90, 90) || !validCoordinate(longitude, -180, 180)) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  try {
    const upstream = await fetch(weatherUrl(latitude, longitude), {
      headers: { Accept: "application/json" },
      next: { revalidate: 600 },
    });

    if (!upstream.ok) {
      const message = upstream.status === 429
        ? "Weather service rate limit reached"
        : "Weather service is unavailable";
      return NextResponse.json({ error: message }, { status: upstream.status === 429 ? 429 : 502 });
    }

    const parsed = openMeteoSchema.safeParse(await upstream.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Weather service returned invalid data" }, { status: 502 });
    }

    return NextResponse.json(normalizeOpenMeteo(parsed.data, label), {
      headers: {
        "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1800",
      },
    });
  } catch {
    return NextResponse.json({ error: "Unable to reach weather service" }, { status: 502 });
  }
}
