import type { DailySummary, WeatherSample, WeatherTimeline } from "./types";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const TIMEZONE = "America/Los_Angeles";

function dateKey(timeMs: number): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(timeMs);
}

function conditionForHour(offset: number): {
  code: number;
  cloud: number;
  rain: number;
  visibility: number;
} {
  if (offset >= 20 && offset <= 32) {
    const heavy = offset >= 25 && offset <= 28;
    return { code: heavy ? 65 : 61, cloud: 94, rain: heavy ? 6.5 : 1.8, visibility: 5_500 };
  }
  if (offset >= 106 && offset <= 114) {
    return { code: 95, cloud: 100, rain: 7.5, visibility: 3_500 };
  }
  if (offset >= 45 && offset <= 51) {
    return { code: 45, cloud: 82, rain: 0, visibility: 1_200 };
  }
  if (offset >= 60 && offset <= 88) {
    return { code: 0, cloud: 8, rain: 0, visibility: 24_000 };
  }
  return { code: offset % 30 < 12 ? 2 : 1, cloud: offset % 30 < 12 ? 46 : 22, rain: 0, visibility: 20_000 };
}

function createSample(nowMs: number, offset: number): WeatherSample {
  const timeMs = nowMs + offset * HOUR;
  const localHour = (new Date(timeMs).getUTCHours() + 17) % 24;
  const daylight = localHour >= 6 && localHour < 21;
  const daylightWave = Math.sin(((localHour - 7) / 14) * Math.PI);
  const condition = conditionForHour(offset);
  const temperature = 14 + Math.max(0, daylightWave) * 9 - condition.rain * 0.25;

  return {
    timeMs,
    source: "demo",
    temperatureC: temperature,
    apparentTemperatureC: temperature - (condition.rain > 0 ? 1.8 : 0.4),
    humidityPct: Math.min(98, 58 + condition.cloud * 0.25 + condition.rain * 2),
    precipitationMm: condition.rain,
    precipitationProbabilityPct: condition.rain > 0 ? Math.min(98, 55 + condition.rain * 6) : 8,
    rainMm: condition.rain,
    snowfallCm: 0,
    cloudCoverPct: condition.cloud,
    cloudLowPct: condition.code === 45 ? 96 : condition.cloud * 0.45,
    cloudMidPct: condition.cloud * 0.35,
    cloudHighPct: condition.cloud * 0.2,
    visibilityM: condition.visibility,
    windSpeedMps: condition.code === 95 ? 11 : 2.5 + condition.rain * 0.45,
    windDirectionDeg: (238 + offset * 1.4) % 360,
    windGustMps: condition.code === 95 ? 20 : 5 + condition.rain,
    shortwaveRadiationWm2: daylight ? Math.max(0, daylightWave) * 780 * (1 - condition.cloud / 160) : 0,
    weatherCode: condition.code,
    isDay: daylight,
  };
}

function dailyCode(day: number): number {
  return [2, 65, 45, 0, 95, 2, 1][day] ?? 1;
}

function createDaily(nowMs: number, day: number, samples: WeatherSample[]): DailySummary {
  const daySamples = samples.slice(day * 24 + 24, day * 24 + 48);
  const anchor = nowMs + day * DAY;
  const temperatures = daySamples.map((sample) => sample.temperatureC);
  const precipitation = daySamples.reduce((total, sample) => total + sample.precipitationMm, 0);
  return {
    date: dateKey(anchor),
    weatherCode: dailyCode(day),
    temperatureMaxC: Math.max(...temperatures),
    temperatureMinC: Math.min(...temperatures),
    sunriseMs: anchor - (new Date(anchor).getUTCHours() - 13) * HOUR,
    sunsetMs: anchor - (new Date(anchor).getUTCHours() - 27.5) * HOUR,
    precipitationSumMm: precipitation,
    precipitationProbabilityMaxPct: Math.max(...daySamples.map((sample) => sample.precipitationProbabilityPct)),
    windSpeedMaxMps: Math.max(...daySamples.map((sample) => sample.windSpeedMps)),
    windGustMaxMps: Math.max(...daySamples.map((sample) => sample.windGustMps)),
  };
}

export function createDemoTimeline(nowMs = Date.now()): WeatherTimeline {
  const hourly = Array.from({ length: 193 }, (_, index) => createSample(nowMs, index - 24));
  return {
    provider: "demo",
    fetchedAtMs: nowMs,
    timezone: TIMEZONE,
    utcOffsetSeconds: -25_200,
    location: {
      latitude: 37.7749,
      longitude: -122.4194,
      elevationM: 16,
      label: "San Francisco, California",
    },
    current: hourly[24],
    hourly,
    daily: Array.from({ length: 7 }, (_, day) => createDaily(nowMs, day, hourly)),
  };
}
