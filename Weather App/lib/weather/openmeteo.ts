import {
  DailyForecast,
  GeoLocation,
  Timeline,
  WeatherFrame,
} from "@/lib/types";
import { clamp01, HOUR_MS } from "@/lib/timeline";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

const HOURLY_VARS = [
  "temperature_2m",
  "apparent_temperature",
  "cloud_cover",
  "precipitation",
  "precipitation_probability",
  "wind_speed_10m",
  "wind_direction_10m",
  "weather_code",
  "visibility",
  "relative_humidity_2m",
  "is_day",
];

const DAILY_VARS = [
  "weather_code",
  "temperature_2m_max",
  "temperature_2m_min",
  "precipitation_probability_max",
  "sunrise",
  "sunset",
];

const num = (x: unknown, fallback = 0): number =>
  typeof x === "number" && Number.isFinite(x) ? x : fallback;

/**
 * Open-Meteo (with timezone=auto) returns local ISO strings without a zone
 * suffix, e.g. "2026-07-10T14:00", plus utc_offset_seconds. To get the true
 * absolute instant: parse the string as if UTC, then subtract the offset.
 */
function toEpoch(iso: string | undefined, offsetSec: number): number {
  if (!iso) return 0;
  // hourly is "YYYY-MM-DDTHH:mm"; daily date is "YYYY-MM-DD".
  // Normalize to "YYYY-MM-DDTHH:mm:00Z" and parse as UTC, then remove the
  // location's offset to recover the true absolute instant.
  const withTime = iso.length <= 10 ? `${iso}T00:00` : iso;
  const parsed = Date.parse(`${withTime}:00Z`);
  return Number.isNaN(parsed) ? 0 : parsed - offsetSec * 1000;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export function buildTimeline(raw: any, loc: GeoLocation): Timeline {
  const off = num(raw?.utc_offset_seconds, 0);
  const h = raw?.hourly ?? {};
  const times: string[] = Array.isArray(h.time) ? h.time : [];

  const frames: WeatherFrame[] = times.map((iso, i) => ({
    time: toEpoch(iso, off),
    temperatureC: num(h.temperature_2m?.[i]),
    apparentTempC: num(h.apparent_temperature?.[i]),
    cloudCover: clamp01(num(h.cloud_cover?.[i]) / 100),
    precipitationMm: num(h.precipitation?.[i]),
    precipProbability: clamp01(num(h.precipitation_probability?.[i]) / 100),
    windSpeed: num(h.wind_speed_10m?.[i]),
    windDirection: num(h.wind_direction_10m?.[i]),
    weatherCode: num(h.weather_code?.[i]),
    humidity: clamp01(num(h.relative_humidity_2m?.[i], 50) / 100),
    visibilityM: h.visibility?.[i] != null ? num(h.visibility[i], 20000) : 20000,
    isDay: (h.is_day?.[i] ? 1 : 0) as 0 | 1,
  }));

  const d = raw?.daily ?? {};
  const dayTimes: string[] = Array.isArray(d.time) ? d.time : [];
  const allDaily: DailyForecast[] = dayTimes.map((iso, i) => ({
    time: toEpoch(iso, off),
    weatherCode: num(d.weather_code?.[i]),
    tempMaxC: num(d.temperature_2m_max?.[i]),
    tempMinC: num(d.temperature_2m_min?.[i]),
    precipProbabilityMax: clamp01(num(d.precipitation_probability_max?.[i]) / 100),
    sunrise: toEpoch(d.sunrise?.[i], off),
    sunset: toEpoch(d.sunset?.[i], off),
  }));

  const nowMs = Date.now();
  // past_days=1 also returns yesterday's daily entry; trim so daily[0] is today.
  let todayIdx = 0;
  for (let i = allDaily.length - 1; i >= 0; i--) {
    if (allDaily[i].time <= nowMs) {
      todayIdx = i;
      break;
    }
  }
  const daily = allDaily.slice(todayIdx, todayIdx + 7);

  const startMs = frames.length ? frames[0].time : nowMs;
  const endMs = frames.length ? frames[frames.length - 1].time : startMs;

  return {
    frames,
    daily,
    location: { ...loc, timezone: raw?.timezone ?? loc.timezone },
    stepMs: HOUR_MS,
    startMs,
    endMs,
    nowMs,
    utcOffsetSeconds: off,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Fetch and normalize the full timeline (past 24h + 7 days hourly + daily). */
export async function fetchTimeline(
  lat: number,
  lng: number,
  name: string,
): Promise<Timeline> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lng),
    hourly: HOURLY_VARS.join(","),
    daily: DAILY_VARS.join(","),
    current: "temperature_2m,weather_code,is_day",
    past_days: "1",
    forecast_days: "7",
    timezone: "auto",
    wind_speed_unit: "kmh",
  });

  const res = await fetch(`${FORECAST_URL}?${params.toString()}`, {
    // Server-side cache: revalidate at most every 10 minutes.
    next: { revalidate: 600 },
  });
  if (!res.ok) {
    throw new Error(`Open-Meteo responded ${res.status}`);
  }
  const raw = await res.json();
  return buildTimeline(raw, { lat, lng, name, timezone: "auto" });
}
