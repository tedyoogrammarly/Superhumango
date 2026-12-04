// Shared domain types for the weather app.

export type WmoCategory =
  | "clear"
  | "cloudy"
  | "overcast"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "thunder";

/** One hourly datapoint, normalized from the provider's parallel arrays. */
export interface WeatherFrame {
  time: number; // absolute epoch ms (UTC-correct)
  temperatureC: number;
  apparentTempC: number;
  cloudCover: number; // 0..1
  precipitationMm: number; // mm in the hour
  precipProbability: number; // 0..1
  windSpeed: number; // km/h
  windDirection: number; // degrees (meteorological, "from")
  weatherCode: number; // WMO code
  humidity: number; // 0..1
  visibilityM: number; // meters
  isDay: 0 | 1;
}

export interface DailyForecast {
  time: number; // epoch ms at local midnight of the day
  weatherCode: number;
  tempMaxC: number;
  tempMinC: number;
  precipProbabilityMax: number; // 0..1
  sunrise: number; // epoch ms
  sunset: number; // epoch ms
}

export interface GeoLocation {
  lat: number;
  lng: number;
  name: string;
  timezone: string;
}

export interface Timeline {
  frames: WeatherFrame[]; // hourly, ordered ascending: past 24h .. +7d
  startMs: number; // frames[0].time
  endMs: number; // frames[last].time
  stepMs: number; // 3_600_000
  nowMs: number; // server "now" when built
  daily: DailyForecast[]; // 7 entries
  location: GeoLocation;
  utcOffsetSeconds: number; // location's offset from UTC, for local display
}

export type Units = "metric" | "imperial";
