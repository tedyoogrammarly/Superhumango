# Atmos Weather App Design

## Product goal

Build a responsive Next.js weather experience that detects the user's location, displays current conditions and a seven-day forecast, and lets the user scrub from the previous 24 hours through the next seven days. The visual scene must respond continuously to time of day, cloud cover, visibility, rain, snow, and wind.

## Scope

The first production-shaped version includes:

- Browser geolocation with an explicit permission explanation
- Manual city search when permission is denied or unavailable
- Current, hourly, and seven-day weather from Open-Meteo
- A normalized weather timeline independent of the provider response
- A continuous time scrubber with a return-to-now action
- A responsive dashboard for desktop and mobile
- An atmospheric visual scene that works without credentials
- An optional Mapbox satellite and terrain layer when a public token is configured
- Loading, empty, stale, rate-limit, geolocation, and WebGL fallbacks
- Unit, integration, build, and visual verification

The first version does not include user accounts, saved location synchronization, severe-weather push notifications, or photogrammetric city models.

## Architecture

The App Router renders the static shell. A client dashboard requests browser location and fetches normalized weather from a Next.js route handler. The route validates coordinates, rounds them for privacy and cache reuse, calls Open-Meteo, and returns a stable `WeatherTimeline` contract.

TanStack Query owns fetched weather state. A small Zustand store owns the selected time, playback state, units, and scene quality. Pure interpolation code converts the selected time into a `WeatherSample`. Pure scene-mapping code converts that sample into renderer parameters.

The visual scene has two layers. A credential-free atmospheric layer provides sky, sun, clouds, horizon, terrain silhouettes, rain, and snow. When `NEXT_PUBLIC_MAPBOX_TOKEN` exists, a lazily loaded Mapbox scene replaces the illustrated terrain with satellite imagery, terrain, and available 3D buildings while retaining the atmospheric overlay.

## Data contract

All timestamps are epoch milliseconds. Temperatures are Celsius, wind is meters per second, visibility is meters, and precipitation is millimeters. Formatting happens only at the UI boundary.

`WeatherTimeline` contains provider metadata, a location time zone, a current sample, ordered hourly samples, and seven daily summaries. The hourly range begins 24 hours before the fetch time and extends seven days into the future.

Continuous values interpolate linearly. Wind interpolates as Cartesian components to handle the 359-to-1-degree boundary. Weather codes use the nearest sample. The scene may smoothly interpolate precipitation, while numeric labels identify the nearest source hour.

## Experience

The visual direction is editorial and atmospheric rather than a generic utility dashboard. The base palette uses deep midnight navy, mineral blue, warm cloud white, and a restrained coral accent. Display typography uses a serif face, body and controls use a clean sans-serif stack. Surfaces use layered translucent borders, tinted shadows, radial light, and subtle noise.

On first load, the scene remains visible behind a compact permission card. The card explains why location is useful and offers two equal routes: use current location or search for a city. The browser prompt only appears after the explicit action.

Once weather loads, the scene occupies the primary visual area. Current temperature and condition sit within the scene, with detailed metrics in a separate surface. The seven-day strip and timeline remain reachable without covering the scene. Desktop uses a wide two-column composition. Mobile stacks the scene, current details, forecast cards, and timeline.

The timeline visually separates history from forecast, labels local midnights, and provides a persistent now marker. Clicking a forecast day moves the selection to local noon. Scrubbing changes the atmosphere without any network request.

## Error behavior

Location denial returns to city search without a blocking error. Location timeout retries with a cached low-accuracy request, then offers search. Weather failures retain the last successful timeline when available. Rate limits stop automatic retries. Missing WebGL or Mapbox credentials never remove access to weather data or time controls.

## Performance and privacy

Exact coordinates remain in the browser for map centering. Weather requests send coordinates rounded to two decimal places. Provider keys remain server-side. The Mapbox browser token is public and must be domain restricted.

Weather responses use a ten-minute shared-cache lifetime and a thirty-minute stale-while-revalidate window. Scrubbing is local. The scene limits particle count, pauses when the page is hidden, respects reduced motion, and avoids custom Three.js work in the first version.

## Verification

Pure weather normalization, interpolation, wind handling, and scene mapping receive unit tests. The app must pass type checking and a production build. Visual QA uses localhost at desktop and mobile dimensions, with two screenshot and correction rounds. Permission-denied and no-token states must remain complete and usable.
