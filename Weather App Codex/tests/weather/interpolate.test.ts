import { interpolateWeather } from "@/lib/weather/interpolate";
import type { WeatherSample } from "@/lib/weather/types";

function sample(overrides: Partial<WeatherSample> = {}): WeatherSample {
  return {
    timeMs: 0,
    source: "forecast",
    temperatureC: 10,
    apparentTemperatureC: 9,
    humidityPct: 50,
    precipitationMm: 0,
    precipitationProbabilityPct: 0,
    rainMm: 0,
    snowfallCm: 0,
    cloudCoverPct: 20,
    cloudLowPct: 10,
    cloudMidPct: 5,
    cloudHighPct: 5,
    visibilityM: 10_000,
    windSpeedMps: 10,
    windDirectionDeg: 359,
    windGustMps: 12,
    shortwaveRadiationWm2: 500,
    weatherCode: 0,
    isDay: true,
    ...overrides,
  };
}

describe("interpolateWeather", () => {
  it("linearly interpolates continuous weather values", () => {
    const samples = [
      sample({ timeMs: 0, temperatureC: 10, humidityPct: 40 }),
      sample({ timeMs: 3_600_000, temperatureC: 20, humidityPct: 60 }),
    ];

    const result = interpolateWeather(samples, 1_800_000);

    expect(result.temperatureC).toBe(15);
    expect(result.humidityPct).toBe(50);
    expect(result.timeMs).toBe(1_800_000);
  });

  it("interpolates wind through north across the degree boundary", () => {
    const samples = [
      sample({ timeMs: 0, windDirectionDeg: 359 }),
      sample({ timeMs: 3_600_000, windDirectionDeg: 1 }),
    ];

    const result = interpolateWeather(samples, 1_800_000);

    expect(Math.min(result.windDirectionDeg, 360 - result.windDirectionDeg)).toBeLessThan(1);
  });

  it("uses the nearest weather code and day state", () => {
    const samples = [
      sample({ timeMs: 0, weatherCode: 0, isDay: true }),
      sample({ timeMs: 3_600_000, weatherCode: 65, isDay: false }),
    ];

    expect(interpolateWeather(samples, 900_000).weatherCode).toBe(0);
    expect(interpolateWeather(samples, 2_700_000).weatherCode).toBe(65);
    expect(interpolateWeather(samples, 2_700_000).isDay).toBe(false);
  });

  it("clamps to the first and last sample outside the timeline", () => {
    const first = sample({ timeMs: 1_000, temperatureC: 4 });
    const last = sample({ timeMs: 2_000, temperatureC: 12 });

    expect(interpolateWeather([first, last], 0)).toEqual(first);
    expect(interpolateWeather([first, last], 3_000)).toEqual(last);
  });

  it("rejects an empty timeline", () => {
    expect(() => interpolateWeather([], Date.now())).toThrow("Weather timeline is empty");
  });
});
