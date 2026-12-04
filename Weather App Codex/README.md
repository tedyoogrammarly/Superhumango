# Atmos Weather

Atmos is a location-aware Next.js weather experience. It shows current conditions, a seven-day outlook, and a continuous timeline from the previous 24 hours through the next seven days. Scrubbing the timeline updates an atmospheric scene without making additional weather requests.

## Features

- Browser geolocation requested only after an explicit user action
- Manual city and postcode search
- Current, hourly, and seven-day weather from Open-Meteo
- Privacy-friendly weather requests using coordinates rounded to two decimal places
- Local-time formatting for the selected location
- Continuous interpolation for temperature, clouds, visibility, precipitation, and wind
- Wind-vector interpolation across the 359-to-1-degree boundary
- Responsive desktop and mobile layouts
- Credential-free atmospheric scene with daylight, clouds, fog, terrain, rain, snow, and lightning
- Optional Mapbox Standard Satellite, terrain, and available 3D buildings
- Metric and imperial display units
- Reduced-motion support and a complete no-WebGL fallback
- Deterministic `?demo=1` mode for visual QA

## Getting started

Requirements:

- Node.js 20 or newer
- npm

Install and run:

```bash
npm install
npm run dev
```

Open the localhost URL printed by Next.js. Location access requires a secure context. Localhost is treated as secure by modern browsers.

## Optional Mapbox scene

The application works without Mapbox and uses the atmospheric terrain scene by default. To enable satellite imagery and geographic terrain:

```bash
cp .env.local.example .env.local
```

Add a URL-restricted public token:

```text
NEXT_PUBLIC_MAPBOX_TOKEN=your_public_token
```

Restart the development server after changing environment variables. Public Mapbox tokens are visible to the browser, so restrict the token to the application domains in the Mapbox dashboard.

## Commands

```bash
npm run dev        # Next.js development server using webpack
npm test           # Run the Vitest suite once
npm run test:watch # Run tests in watch mode
npm run typecheck  # TypeScript without emitting files
npm run build      # Production Next.js build
npm run start      # Serve the production build
```

## Demo mode

Append `?demo=1` to the homepage URL to load a deterministic San Francisco timeline without calling the weather or geocoding routes. The demo includes clear, fog, rain, and thunderstorm windows for testing the time scrubber and visual scene.

## Data and attribution

- Forecast data: [Open-Meteo](https://open-meteo.com/)
- Manual place search: Open-Meteo Geocoding API
- Reverse geocoding: [OpenStreetMap Nominatim](https://operations.osmfoundation.org/policies/nominatim/)
- Optional maps: [Mapbox](https://www.mapbox.com/)

The public Nominatim service is suitable only for moderate, user-triggered use. Review its policy before production launch and switch to a commercial or self-hosted geocoder if traffic grows.

## Architecture

- `app/api/weather/route.ts` validates, rounds, fetches, and normalizes weather data.
- `lib/weather/` contains provider schemas, condition mapping, interpolation, scene mapping, and demo fixtures.
- `hooks/use-location.ts` owns permission-aware location selection.
- `hooks/use-weather.ts` owns the TanStack Query weather request.
- `stores/weather-ui-store.ts` owns selected time, playback, units, and scene quality.
- `components/scene/` contains the credential-free atmosphere and optional Mapbox layer.
- `components/timeline/WeatherTimeline.tsx` changes only local state and never calls a provider.

## Known limitations

- The atmospheric scene is illustrative. Point forecasts do not describe the exact position of clouds over individual streets.
- Open-Meteo recent-history values are modeled data, not guaranteed station observations.
- Mapbox visual verification requires a user-provided token.
- Browser location accuracy varies by device, browser, and permission settings.
