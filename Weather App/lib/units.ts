import { Timeline, Units } from "@/lib/types";

export function formatTemp(celsius: number, units: Units): string {
  const v = units === "imperial" ? celsius * 1.8 + 32 : celsius;
  return `${Math.round(v)}°`;
}

export function formatTempUnit(units: Units): string {
  return units === "imperial" ? "°F" : "°C";
}

export function formatWind(kmh: number, units: Units): string {
  if (units === "imperial") return `${Math.round(kmh * 0.621371)} mph`;
  return `${Math.round(kmh)} km/h`;
}

/** Compass label from a meteorological "from" bearing. */
export function windCompass(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(((deg % 360) / 45)) % 8];
}

/** Convert an absolute instant into the location's local Date parts. */
function localDate(timeMs: number, tl: Timeline): Date {
  // Shift by the offset and read the value in UTC to get local wall-clock time.
  return new Date(timeMs + tl.utcOffsetSeconds * 1000);
}

export function formatClock(timeMs: number, tl: Timeline): string {
  const d = localDate(timeMs, tl);
  let h = d.getUTCHours();
  const m = d.getUTCMinutes();
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, "0")} ${ampm}`;
}

export function formatDay(timeMs: number, tl: Timeline): string {
  const d = localDate(timeMs, tl);
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getUTCDay()];
}

export function formatDayLong(timeMs: number, tl: Timeline): string {
  const d = localDate(timeMs, tl);
  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${days[d.getUTCDay()]}, ${months[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

/** Human label describing how far the viewed time is from "now". */
export function relativeLabel(timeMs: number, tl: Timeline): string {
  const diff = timeMs - tl.nowMs;
  if (Math.abs(diff) < 30 * 60 * 1000) return "Now";
  return `${formatDay(timeMs, tl)} ${formatClock(timeMs, tl)}`;
}
