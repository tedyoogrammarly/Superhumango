import { WmoCategory } from "@/lib/types";

export interface CodeInfo {
  label: string;
  icon: string; // emoji, used in the HUD
  category: WmoCategory;
}

/** Map a WMO weather code into a broad category used to drive the 3D scene. */
export function categorize(code: number): WmoCategory {
  if (code === 0 || code === 1) return "clear";
  if (code === 2) return "cloudy";
  if (code === 3) return "overcast";
  if (code === 45 || code === 48) return "fog";
  if (code >= 51 && code <= 57) return "drizzle";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "thunder";
  return "cloudy";
}

const LABELS: Record<number, string> = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  56: "Light freezing drizzle",
  57: "Dense freezing drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  66: "Light freezing rain",
  67: "Heavy freezing rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  85: "Slight snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with hail",
  99: "Thunderstorm with heavy hail",
};

function iconFor(category: WmoCategory, isDay: boolean): string {
  switch (category) {
    case "clear":
      return isDay ? "☀️" : "🌙";
    case "cloudy":
      return isDay ? "⛅" : "☁️";
    case "overcast":
      return "☁️";
    case "fog":
      return "🌫️";
    case "drizzle":
      return "🌦️";
    case "rain":
      return "🌧️";
    case "snow":
      return "🌨️";
    case "thunder":
      return "⛈️";
    default:
      return "☁️";
  }
}

export function describeCode(code: number, isDay = true): CodeInfo {
  const category = categorize(code);
  return {
    label: LABELS[code] ?? "Unknown",
    icon: iconFor(category, isDay),
    category,
  };
}
