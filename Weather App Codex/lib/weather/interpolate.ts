import type { WeatherSample } from "./types";

const continuousKeys = [
  "temperatureC",
  "apparentTemperatureC",
  "humidityPct",
  "precipitationMm",
  "precipitationProbabilityPct",
  "rainMm",
  "snowfallCm",
  "cloudCoverPct",
  "cloudLowPct",
  "cloudMidPct",
  "cloudHighPct",
  "visibilityM",
  "windGustMps",
  "shortwaveRadiationWm2",
] as const;

function lerp(start: number, end: number, amount: number): number {
  return start + (end - start) * amount;
}

function windVector(sample: WeatherSample): { u: number; v: number } {
  const radians = (sample.windDirectionDeg * Math.PI) / 180;
  return {
    u: sample.windSpeedMps * Math.sin(radians),
    v: sample.windSpeedMps * Math.cos(radians),
  };
}

function interpolateWind(
  start: WeatherSample,
  end: WeatherSample,
  amount: number,
): Pick<WeatherSample, "windSpeedMps" | "windDirectionDeg"> {
  const a = windVector(start);
  const b = windVector(end);
  const u = lerp(a.u, b.u, amount);
  const v = lerp(a.v, b.v, amount);
  const speed = Math.hypot(u, v);
  const direction = speed < 0.0001
    ? start.windDirectionDeg
    : ((Math.atan2(u, v) * 180) / Math.PI + 360) % 360;

  return { windSpeedMps: speed, windDirectionDeg: direction };
}

export function interpolateWeather(samples: WeatherSample[], selectedTimeMs: number): WeatherSample {
  if (samples.length === 0) {
    throw new Error("Weather timeline is empty");
  }

  if (selectedTimeMs <= samples[0].timeMs) return samples[0];
  if (selectedTimeMs >= samples[samples.length - 1].timeMs) return samples[samples.length - 1];

  let low = 0;
  let high = samples.length - 1;
  while (low + 1 < high) {
    const middle = Math.floor((low + high) / 2);
    if (samples[middle].timeMs <= selectedTimeMs) low = middle;
    else high = middle;
  }

  const start = samples[low];
  const end = samples[high];
  const amount = (selectedTimeMs - start.timeMs) / (end.timeMs - start.timeMs);
  const nearest = amount < 0.5 ? start : end;
  const result: WeatherSample = {
    ...nearest,
    timeMs: selectedTimeMs,
    ...interpolateWind(start, end, amount),
  };

  for (const key of continuousKeys) {
    result[key] = lerp(start[key], end[key], amount);
  }

  return result;
}
