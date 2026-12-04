import { Timeline, WeatherFrame } from "@/lib/types";

export const HOUR_MS = 3_600_000;

export const clamp = (x: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, x));
export const clamp01 = (x: number) => clamp(x, 0, 1);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Shortest-arc interpolation for compass bearings (avoids 350 -> 10 spin). */
export function lerpAngle(a: number, b: number, t: number): number {
  const d = ((b - a + 540) % 360) - 180;
  return a + d * t;
}

const EMPTY_FRAME: WeatherFrame = {
  time: 0,
  temperatureC: 15,
  apparentTempC: 15,
  cloudCover: 0,
  precipitationMm: 0,
  precipProbability: 0,
  windSpeed: 0,
  windDirection: 0,
  weatherCode: 0,
  humidity: 0.5,
  visibilityM: 20000,
  isDay: 1,
};

/**
 * Sample the timeline at an arbitrary instant, linearly interpolating between
 * the two bracketing hourly frames. O(1) because frames are evenly spaced.
 */
export function sampleTimeline(tl: Timeline | null, timeMs: number): WeatherFrame {
  if (!tl || tl.frames.length === 0) return { ...EMPTY_FRAME, time: timeMs };

  const clamped = clamp(timeMs, tl.startMs, tl.endMs);
  const f = (clamped - tl.startMs) / tl.stepMs; // fractional index
  const i = clamp(Math.floor(f), 0, tl.frames.length - 1);
  const j = Math.min(tl.frames.length - 1, i + 1);
  const t = clamp01(f - i);
  const a = tl.frames[i];
  const b = tl.frames[j];

  return {
    time: clamped,
    temperatureC: lerp(a.temperatureC, b.temperatureC, t),
    apparentTempC: lerp(a.apparentTempC, b.apparentTempC, t),
    cloudCover: lerp(a.cloudCover, b.cloudCover, t),
    precipitationMm: lerp(a.precipitationMm, b.precipitationMm, t),
    precipProbability: lerp(a.precipProbability, b.precipProbability, t),
    windSpeed: lerp(a.windSpeed, b.windSpeed, t),
    windDirection: lerpAngle(a.windDirection, b.windDirection, t),
    humidity: lerp(a.humidity, b.humidity, t),
    visibilityM: lerp(a.visibilityM, b.visibilityM, t),
    // discrete fields snap to the nearer frame (never averaged)
    weatherCode: t < 0.5 ? a.weatherCode : b.weatherCode,
    isDay: (t < 0.5 ? a.isDay : b.isDay) as 0 | 1,
  };
}

/** The earliest instant the scrubber should allow: 24h before "now". */
export function scrubMin(tl: Timeline): number {
  return Math.max(tl.startMs, tl.nowMs - 24 * HOUR_MS);
}

/** Index of the daily entry that contains a given instant (local day). */
export function dayIndexOf(tl: Timeline, timeMs: number): number {
  for (let i = tl.daily.length - 1; i >= 0; i--) {
    if (timeMs >= tl.daily[i].time) return i;
  }
  return 0;
}
