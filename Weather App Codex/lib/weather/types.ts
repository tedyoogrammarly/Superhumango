export type WeatherSource = "observed" | "modeled-past" | "forecast" | "demo";

export type WeatherKind =
  | "clear"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "shower"
  | "storm";

export type WeatherSample = {
  timeMs: number;
  source: WeatherSource;
  temperatureC: number;
  apparentTemperatureC: number;
  humidityPct: number;
  precipitationMm: number;
  precipitationProbabilityPct: number;
  rainMm: number;
  snowfallCm: number;
  cloudCoverPct: number;
  cloudLowPct: number;
  cloudMidPct: number;
  cloudHighPct: number;
  visibilityM: number;
  windSpeedMps: number;
  windDirectionDeg: number;
  windGustMps: number;
  shortwaveRadiationWm2: number;
  weatherCode: number;
  isDay: boolean;
};

export type DailySummary = {
  date: string;
  weatherCode: number;
  temperatureMaxC: number;
  temperatureMinC: number;
  sunriseMs: number;
  sunsetMs: number;
  precipitationSumMm: number;
  precipitationProbabilityMaxPct: number;
  windSpeedMaxMps: number;
  windGustMaxMps: number;
};

export type WeatherTimeline = {
  provider: "open-meteo" | "demo";
  fetchedAtMs: number;
  timezone: string;
  utcOffsetSeconds: number;
  location: {
    latitude: number;
    longitude: number;
    elevationM: number;
    label: string;
  };
  current: WeatherSample;
  hourly: WeatherSample[];
  daily: DailySummary[];
};

export type SceneSnapshot = {
  kind: WeatherKind;
  skyTop: string;
  skyBottom: string;
  horizon: string;
  groundTint: string;
  cloudOpacity: number;
  fogDensity: number;
  rainIntensity: number;
  snowIntensity: number;
  windAngleDeg: number;
  lightLevel: number;
  lightning: boolean;
  isDay: boolean;
};
