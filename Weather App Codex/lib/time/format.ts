import type { DisplayUnits } from "@/stores/weather-ui-store";

export function formatTemperature(celsius: number, units: DisplayUnits): string {
  const value = units === "imperial" ? (celsius * 9) / 5 + 32 : celsius;
  return `${Math.round(value)}°`;
}

export function formatWind(metersPerSecond: number, units: DisplayUnits): string {
  const value = units === "imperial" ? metersPerSecond * 2.23694 : metersPerSecond * 3.6;
  return `${Math.round(value)} ${units === "imperial" ? "mph" : "km/h"}`;
}

export function formatVisibility(meters: number, units: DisplayUnits): string {
  const value = units === "imperial" ? meters / 1_609.344 : meters / 1_000;
  return `${value.toFixed(value < 10 ? 1 : 0)} ${units === "imperial" ? "mi" : "km"}`;
}

export function formatLocalTime(timeMs: number, timezone: string, includeDate = true): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: includeDate ? "short" : undefined,
    month: includeDate ? "short" : undefined,
    day: includeDate ? "numeric" : undefined,
    hour: "numeric",
    minute: "2-digit",
  }).format(timeMs);
}
