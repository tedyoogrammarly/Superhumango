import { WeatherFrame, WmoCategory } from "@/lib/types";
import { categorize } from "@/lib/weather/codes";
import { clamp, clamp01, lerp } from "@/lib/timeline";
import { SunState } from "@/lib/sun";

export interface SceneParams {
  category: WmoCategory;
  // Lighting
  sunDir: [number, number, number];
  sunColor: [number, number, number]; // 0..1 rgb
  sunIntensity: number;
  ambientColor: [number, number, number];
  ambientIntensity: number;
  moonIntensity: number;
  daylight: number; // 0 (night) .. 1 (full day)
  // Sky
  skyTop: [number, number, number];
  skyBottom: [number, number, number];
  sunGlow: number;
  starsIntensity: number; // 0..1
  // Atmosphere
  fogColor: [number, number, number];
  fogNear: number;
  fogFar: number;
  // Weather
  cloudCover: number; // 0..1
  cloudColor: [number, number, number];
  rainRate: number; // 0..1
  snowRate: number; // 0..1
  windVector: [number, number, number];
  lightning: boolean;
  // Ground
  groundColor: [number, number, number];
  snowCover: number; // 0..1
}

type RGB = [number, number, number];

const rgb = (r: number, g: number, b: number): RGB => [r / 255, g / 255, b / 255];
const mix = (a: RGB, b: RGB, t: number): RGB => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];
const desaturate = (c: RGB, amt: number): RGB => {
  const l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
  return mix(c, [l, l, l], amt);
};

// Sky color anchors for three times of day.
const SKY = {
  dayTop: rgb(38, 108, 214),
  dayBottom: rgb(176, 216, 255),
  duskTop: rgb(48, 58, 104),
  duskBottom: rgb(255, 150, 92),
  nightTop: rgb(4, 6, 16),
  nightBottom: rgb(12, 20, 44),
};

const GROUND_GREEN = rgb(74, 110, 68);
const GROUND_SNOW = rgb(232, 238, 246);

/**
 * Pure mapping from a (interpolated) weather frame plus real sun position into
 * the parameters that drive the 3D scene. Kept side-effect free so it is easy
 * to test and to preview with fake data.
 */
export function sceneParamsFromWeather(
  frame: WeatherFrame,
  sun: SunState,
): SceneParams {
  const category = categorize(frame.weatherCode);
  const cloud = frame.cloudCover;

  // daylight: smooth 0..1 across civil twilight (alt from -0.1 to +0.3 rad).
  const daylight = clamp01((sun.altitude + 0.1) / 0.4);
  // how close to the horizon the sun is while still up -> warm light
  const golden = sun.altitude > -0.05 && sun.altitude < 0.2
    ? clamp01(1 - Math.abs(sun.altitude - 0.06) / 0.14)
    : 0;

  // --- Sky gradient ---
  let skyTop: RGB;
  let skyBottom: RGB;
  if (daylight > 0.5) {
    const t = (daylight - 0.5) / 0.5;
    skyTop = mix(SKY.duskTop, SKY.dayTop, t);
    skyBottom = mix(SKY.duskBottom, SKY.dayBottom, t);
  } else {
    const t = daylight / 0.5;
    skyTop = mix(SKY.nightTop, SKY.duskTop, t);
    skyBottom = mix(SKY.nightBottom, SKY.duskBottom, t);
  }
  // Overcast / precip drains color from the sky.
  const grey = clamp01(cloud * 0.7 + (category === "fog" ? 0.4 : 0));
  skyTop = desaturate(skyTop, grey * 0.8);
  skyBottom = desaturate(skyBottom, grey * 0.8);
  if (category === "overcast" || category === "rain" || category === "thunder") {
    const gd = mix(skyTop, rgb(90, 96, 104), 0.4 * daylight + 0.1);
    skyTop = mix(skyTop, gd, 0.6);
    skyBottom = mix(skyBottom, rgb(120, 126, 134), 0.4 * daylight);
  }

  // --- Sun light ---
  const sunWarm = rgb(255, 176, 120);
  const sunHigh = rgb(255, 246, 232);
  const sunColor = mix(sunHigh, sunWarm, golden);
  const sunIntensity = clamp01(Math.sin(Math.max(0, sun.altitude))) *
    (1 - 0.72 * cloud) * (category === "thunder" ? 0.4 : 1) * 2.4;

  // --- Ambient / moon ---
  const ambientColor = mix(rgb(30, 40, 70), rgb(180, 205, 235), daylight);
  const ambientIntensity = 0.25 + 0.55 * daylight;
  const moonIntensity = (1 - daylight) * 0.25 * (1 - 0.6 * cloud);

  // --- Sun glow in the sky dome ---
  const sunGlow = clamp01(Math.sin(sun.altitude) + 0.25) * (1 - 0.8 * cloud);
  const starsIntensity = clamp01((0.35 - daylight) / 0.35) * (1 - cloud * 0.9);

  // --- Fog / visibility ---
  const visKm = frame.visibilityM / 1000;
  // Keep near terrain crisp; only fade the distant edge into the horizon haze.
  let fogFar = clamp(visKm * 14, 160, 520);
  let fogNear = clamp(fogFar * 0.28, 45, 150);
  if (category === "fog") {
    fogFar = 70;
    fogNear = 6;
  } else if (category === "rain" || category === "thunder") {
    fogFar = Math.min(fogFar, 200);
    fogNear = Math.min(fogNear, 30);
  } else if (category === "snow") {
    fogFar = Math.min(fogFar, 170);
    fogNear = Math.min(fogNear, 25);
  }
  const fogColor = mix(skyBottom, rgb(205, 210, 218), grey * 0.35);

  // --- Clouds ---
  const cloudDay = mix(rgb(70, 74, 82), rgb(248, 249, 252), daylight);
  const cloudColor = mix(
    cloudDay,
    sunWarm,
    golden * 0.5 * (1 - grey),
  );

  // --- Precipitation ---
  const isRainy = category === "rain" || category === "drizzle" || category === "thunder";
  const isSnowy = category === "snow";
  const rainRate = isRainy
    ? clamp01(0.25 + frame.precipitationMm / 4)
    : 0;
  const snowRate = isSnowy ? clamp01(0.3 + frame.precipitationMm / 2.5) : 0;

  // --- Wind (drives particle + foliage drift). Bearing is "from". ---
  const windRad = ((frame.windDirection + 180) * Math.PI) / 180; // to "toward"
  const windMag = clamp(frame.windSpeed / 30, 0, 1.4);
  const windVector: RGB = [
    Math.sin(windRad) * windMag,
    0,
    Math.cos(windRad) * windMag,
  ];

  // --- Ground ---
  const cold = clamp01((2 - frame.temperatureC) / 4); // starts whitening near 2C
  const snowCover = clamp01(Math.max(isSnowy ? 0.5 : 0, cold * 0.8));
  const groundLit = mix(GROUND_GREEN, desaturate(GROUND_GREEN, 0.5), 1 - daylight);
  const groundColor = mix(groundLit, GROUND_SNOW, snowCover);

  return {
    category,
    sunDir: sun.dir,
    sunColor,
    sunIntensity,
    ambientColor,
    ambientIntensity,
    moonIntensity,
    daylight,
    skyTop,
    skyBottom,
    sunGlow,
    starsIntensity,
    fogColor,
    fogNear,
    fogFar,
    cloudCover: cloud,
    cloudColor,
    rainRate,
    snowRate,
    windVector,
    lightning: category === "thunder",
    groundColor,
    snowCover,
  };
}

export function defaultSceneParams(): SceneParams {
  return sceneParamsFromWeather(
    {
      time: 0,
      temperatureC: 18,
      apparentTempC: 18,
      cloudCover: 0.2,
      precipitationMm: 0,
      precipProbability: 0,
      windSpeed: 8,
      windDirection: 220,
      weatherCode: 1,
      humidity: 0.5,
      visibilityM: 24000,
      isDay: 1,
    },
    { altitude: 0.7, azimuth: 0.5, dir: [0.3, 0.85, 0.4] },
  );
}
