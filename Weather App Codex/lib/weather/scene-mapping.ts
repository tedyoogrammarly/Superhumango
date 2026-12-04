import { weatherKind } from "./codes";
import type { SceneSnapshot, WeatherSample } from "./types";

function clamp(value: number, minimum = 0, maximum = 1): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export function mapWeatherToScene(sample: WeatherSample): SceneSnapshot {
  const kind = weatherKind(sample.weatherCode);
  const cloudOpacity = clamp(
    sample.cloudCoverPct / 125 + sample.cloudLowPct / 500,
    0.08,
    0.94,
  );
  const visibilityFog = 1 - clamp(sample.visibilityM / 18_000);
  const fogDensity = clamp(
    0.035 + visibilityFog * 0.7 + sample.cloudLowPct / 500 + Math.max(0, sample.humidityPct - 75) / 500,
    0.03,
    0.92,
  );

  const isRain = kind === "drizzle" || kind === "rain" || kind === "shower" || kind === "storm";
  const isSnow = kind === "snow";
  const rainIntensity = isRain
    ? clamp(0.15 + Math.max(sample.rainMm, sample.precipitationMm) / 10)
    : 0;
  const snowIntensity = isSnow ? clamp(0.2 + sample.snowfallCm / 3) : 0;
  const lightLevel = sample.isDay
    ? clamp(0.45 + sample.shortwaveRadiationWm2 / 1_200, 0.45, 1)
    : 0.18;

  const dayPalette = cloudOpacity > 0.65
    ? { skyTop: "#435b67", skyBottom: "#a8b6b3", horizon: "#d7d4c7" }
    : { skyTop: "#2d7398", skyBottom: "#9bc5cf", horizon: "#f2d7ab" };
  const nightPalette = { skyTop: "#07131f", skyBottom: "#1c3342", horizon: "#7b756f" };
  const palette = sample.isDay ? dayPalette : nightPalette;

  return {
    kind,
    ...palette,
    groundTint: isSnow ? "#dfe6e4" : sample.isDay ? "#304f49" : "#12282a",
    cloudOpacity,
    fogDensity,
    rainIntensity,
    snowIntensity,
    windAngleDeg: sample.windDirectionDeg,
    lightLevel,
    lightning: kind === "storm",
    isDay: sample.isDay,
  };
}
