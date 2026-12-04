# 3D Weather

An interactive weather web app built with Next.js. It detects your location,
shows a 7 day forecast, and renders a live 3D scene that reflects the weather.
You can scrub through time (past 24 hours to next 7 days) and watch the sky,
sun, clouds, and precipitation update in real time.

No API keys required: weather comes from the free, keyless
[Open-Meteo](https://open-meteo.com/) API, and the 3D scene is fully procedural
(three.js), so there is nothing to configure.

## Run it

```bash
npm install
npm run dev
# open http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

## How it works

- **Location:** browser Geolocation, with fallbacks to city search (Open-Meteo
  geocoding) and approximate IP location. The last location is remembered in
  `localStorage`.
- **Data:** a single request to `/api/weather` loads the whole timeline (past
  24h + 7 days, hourly + daily), normalized into a flat array of "frames".
  Scrubbing never hits the network: it interpolates between frames on the
  client. Responses are cached server side (coordinates are rounded so nearby
  users share cache entries).
- **3D:** `lib/scene-map.ts` is a pure function turning a weather frame plus the
  real solar position (`suncalc`) into scene parameters (sky gradient, sun and
  ambient light, fog, cloud cover, rain/snow rate, wind, stars). The scene reads
  these each frame via a shared ref, so time can advance at 60fps without React
  re-renders on the hot path.

## Project layout

```
app/            layout, page, and API route handlers (weather, geocode)
lib/            types, Open-Meteo client, WMO codes, timeline sampling,
                sun math, units, and the weather-to-scene mapping
store/          Zustand app state (location, timeline, scrub time, units)
components/     app shell + HUD (location gate, current conditions,
                forecast strip, time scrubber, controls)
components/scene/  the three.js scene (canvas, sky, lighting, terrain,
                clouds, precipitation, stars, and the time driver)
```

## Attribution

Weather data by [Open-Meteo](https://open-meteo.com/) (CC BY 4.0).
Reverse geocoding by [BigDataCloud](https://www.bigdatacloud.com/).
