import { mapWeatherToScene } from "@/lib/weather/scene-mapping";
import type { WeatherSample } from "@/lib/weather/types";

function sample(overrides: Partial<WeatherSample> = {}): WeatherSample {
  return {
    timeMs: Date.UTC(2026, 6, 10, 12),
    source: "forecast",
    temperatureC: 22,
    apparentTemperatureC: 22,
    humidityPct: 55,
    precipitationMm: 0,
    precipitationProbabilityPct: 0,
    rainMm: 0,
    snowfallCm: 0,
    cloudCoverPct: 15,
    cloudLowPct: 5,
    cloudMidPct: 5,
    cloudHighPct: 5,
    visibilityM: 20_000,
    windSpeedMps: 2,
    windDirectionDeg: 180,
    windGustMps: 3,
    shortwaveRadiationWm2: 700,
    weatherCode: 0,
    isDay: true,
    ...overrides,
  };
}

describe("mapWeatherToScene", () => {
  it("maps rain amount into rain intensity", () => {
    const scene = mapWeatherToScene(sample({ weatherCode: 65, rainMm: 8, precipitationMm: 8 }));

    expect(scene.rainIntensity).toBeGreaterThan(0.7);
    expect(scene.snowIntensity).toBe(0);
  });

  it("maps snowfall into snow intensity", () => {
    const scene = mapWeatherToScene(sample({ weatherCode: 75, snowfallCm: 2 }));

    expect(scene.snowIntensity).toBeGreaterThan(0.5);
    expect(scene.rainIntensity).toBe(0);
  });

  it("uses low visibility and low cloud to create denser fog", () => {
    const clear = mapWeatherToScene(sample());
    const foggy = mapWeatherToScene(
      sample({ weatherCode: 45, visibilityM: 800, cloudLowPct: 100, humidityPct: 98 }),
    );

    expect(foggy.fogDensity).toBeGreaterThan(clear.fogDensity);
    expect(foggy.cloudOpacity).toBeGreaterThan(clear.cloudOpacity);
  });

  it("reduces light and changes the palette at night", () => {
    const day = mapWeatherToScene(sample({ isDay: true }));
    const night = mapWeatherToScene(sample({ isDay: false, shortwaveRadiationWm2: 0 }));

    expect(night.lightLevel).toBeLessThan(day.lightLevel);
    expect(night.skyTop).not.toBe(day.skyTop);
  });
});
