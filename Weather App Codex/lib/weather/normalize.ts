import type { OpenMeteoResponse } from "./schema";
import type { DailySummary, WeatherSample, WeatherTimeline } from "./types";

function numberAt(series: Array<number | null>, index: number, fallback = 0): number {
  return series[index] ?? fallback;
}

function localDateKey(timeMs: number, timezone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(timeMs);
}

function hourlySample(
  data: OpenMeteoResponse,
  index: number,
  fetchedAtMs: number,
): WeatherSample {
  const hourly = data.hourly;
  const timeMs = hourly.time[index] * 1_000;

  return {
    timeMs,
    source: timeMs < fetchedAtMs ? "modeled-past" : "forecast",
    temperatureC: numberAt(hourly.temperature_2m, index),
    apparentTemperatureC: numberAt(hourly.apparent_temperature, index),
    humidityPct: numberAt(hourly.relative_humidity_2m, index),
    precipitationMm: numberAt(hourly.precipitation, index),
    precipitationProbabilityPct: numberAt(hourly.precipitation_probability, index),
    rainMm: numberAt(hourly.rain, index),
    snowfallCm: numberAt(hourly.snowfall, index),
    cloudCoverPct: numberAt(hourly.cloud_cover, index),
    cloudLowPct: numberAt(hourly.cloud_cover_low, index),
    cloudMidPct: numberAt(hourly.cloud_cover_mid, index),
    cloudHighPct: numberAt(hourly.cloud_cover_high, index),
    visibilityM: numberAt(hourly.visibility, index, 20_000),
    windSpeedMps: numberAt(hourly.wind_speed_10m, index) / 3.6,
    windDirectionDeg: numberAt(hourly.wind_direction_10m, index),
    windGustMps: numberAt(hourly.wind_gusts_10m, index) / 3.6,
    shortwaveRadiationWm2: numberAt(hourly.shortwave_radiation, index),
    weatherCode: numberAt(hourly.weather_code, index),
    isDay: numberAt(hourly.is_day, index) === 1,
  };
}

function dailySummary(data: OpenMeteoResponse, index: number): DailySummary {
  const daily = data.daily;
  const timeMs = daily.time[index] * 1_000;
  return {
    date: localDateKey(timeMs, data.timezone),
    weatherCode: numberAt(daily.weather_code, index),
    temperatureMaxC: numberAt(daily.temperature_2m_max, index),
    temperatureMinC: numberAt(daily.temperature_2m_min, index),
    sunriseMs: numberAt(daily.sunrise, index) * 1_000,
    sunsetMs: numberAt(daily.sunset, index) * 1_000,
    precipitationSumMm: numberAt(daily.precipitation_sum, index),
    precipitationProbabilityMaxPct: numberAt(daily.precipitation_probability_max, index),
    windSpeedMaxMps: numberAt(daily.wind_speed_10m_max, index) / 3.6,
    windGustMaxMps: numberAt(daily.wind_gusts_10m_max, index) / 3.6,
  };
}

export function normalizeOpenMeteo(
  data: OpenMeteoResponse,
  label: string,
  fetchedAtMs = Date.now(),
): WeatherTimeline {
  const hourly = data.hourly.time.map((_, index) => hourlySample(data, index, fetchedAtMs));
  const currentTimeMs = data.current.time * 1_000;
  const closest = hourly.reduce((best, candidate) =>
    Math.abs(candidate.timeMs - currentTimeMs) < Math.abs(best.timeMs - currentTimeMs)
      ? candidate
      : best,
  hourly[0]);
  const current: WeatherSample = {
    ...closest,
    timeMs: currentTimeMs,
    temperatureC: data.current.temperature_2m,
    apparentTemperatureC: data.current.apparent_temperature,
    humidityPct: data.current.relative_humidity_2m,
    precipitationMm: data.current.precipitation,
    rainMm: data.current.rain,
    snowfallCm: data.current.snowfall,
    weatherCode: data.current.weather_code,
    cloudCoverPct: data.current.cloud_cover,
    windSpeedMps: data.current.wind_speed_10m / 3.6,
    windDirectionDeg: data.current.wind_direction_10m,
    windGustMps: data.current.wind_gusts_10m / 3.6,
    isDay: data.current.is_day === 1,
  };

  return {
    provider: "open-meteo",
    fetchedAtMs,
    timezone: data.timezone,
    utcOffsetSeconds: data.utc_offset_seconds,
    location: {
      latitude: data.latitude,
      longitude: data.longitude,
      elevationM: data.elevation,
      label,
    },
    current,
    hourly,
    daily: data.daily.time.slice(0, 7).map((_, index) => dailySummary(data, index)),
  };
}
