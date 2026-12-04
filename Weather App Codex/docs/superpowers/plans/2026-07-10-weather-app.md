# Atmos Weather App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a polished Next.js weather dashboard with location detection, city search, seven-day forecasts, a 24-hour-history to seven-day-future scrubber, and a weather-reactive atmospheric scene.

**Architecture:** The App Router hosts a static shell and server route handlers. Open-Meteo data is validated and normalized behind `/api/weather`, TanStack Query owns fetched state, Zustand owns time controls, and pure interpolation plus scene-mapping functions connect forecast data to a credential-free atmospheric renderer and an optional Mapbox layer.

**Tech Stack:** Next.js, React, TypeScript, TanStack Query, Zustand, Zod, Mapbox GL JS, Lucide React, Vitest, Testing Library, Puppeteer

## Global Constraints

- Use the Next.js App Router and TypeScript.
- Do not require a weather API key for the default experience.
- Do not request location permission until the user clicks a location action.
- Keep exact browser coordinates client-side and round weather lookup coordinates to two decimal places.
- The app must remain complete without a Mapbox token or WebGL.
- Use no em dash characters in user-facing copy.
- Animate only transform and opacity in CSS.
- Every interactive element needs hover, focus-visible, and active states.
- Honor `prefers-reduced-motion`.

---

### Task 1: Scaffold the application and test harness

**Files:**
- Delete: `index.html`
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `vitest.config.ts`
- Create: `vitest.setup.ts`
- Create: `.env.local.example`
- Create: `.gitignore`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `app/globals.css`

**Interfaces:**
- Consumes: none
- Produces: a runnable App Router project, Vitest environment, global design tokens, and `NEXT_PUBLIC_MAPBOX_TOKEN`

- [ ] **Step 1: Write the smoke test**

Create `tests/app/page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import Page from "@/app/page";

it("renders the Atmos product identity", () => {
  render(<Page />);
  expect(screen.getByText("Atmos")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the smoke test and verify it fails**

Run: `npm test -- tests/app/page.test.tsx`

Expected: FAIL because the application and test dependencies do not exist.

- [ ] **Step 3: Create the package and framework configuration**

Use scripts `dev: next dev`, `build: next build`, `start: next start`, `test: vitest run`, `test:watch: vitest`, and `typecheck: tsc --noEmit`. Configure `@/*` to resolve from the project root and use the `jsdom` Vitest environment with `vitest.setup.ts` importing `@testing-library/jest-dom/vitest`.

- [ ] **Step 4: Create the root layout and initial page**

`app/layout.tsx` exports metadata title `Atmos | Weather in motion`, imports `globals.css`, and renders children. `app/page.tsx` renders a main element containing the `Atmos` identity so the smoke test passes.

- [ ] **Step 5: Install dependencies and run the smoke test**

Run: `npm install`

Run: `npm test -- tests/app/page.test.tsx`

Expected: PASS with one passing test.

### Task 2: Build the weather domain and server adapter

**Files:**
- Create: `lib/weather/types.ts`
- Create: `lib/weather/schema.ts`
- Create: `lib/weather/codes.ts`
- Create: `lib/weather/normalize.ts`
- Create: `lib/weather/interpolate.ts`
- Create: `lib/weather/scene-mapping.ts`
- Create: `lib/weather/demo-data.ts`
- Create: `app/api/weather/route.ts`
- Create: `app/api/geocode/search/route.ts`
- Create: `app/api/geocode/reverse/route.ts`
- Create: `tests/weather/interpolate.test.ts`
- Create: `tests/weather/scene-mapping.test.ts`
- Create: `tests/api/weather-route.test.ts`

**Interfaces:**
- Consumes: App Router route handlers and Zod
- Produces: `WeatherTimeline`, `WeatherSample`, `DailySummary`, `interpolateWeather()`, `mapWeatherToScene()`, and `GET /api/weather`

- [ ] **Step 1: Write failing interpolation tests**

Cover linear temperature interpolation, nearest weather code selection, bounds clamping, and wind interpolation across 359 and 1 degrees:

```ts
expect(interpolateWeather(samples, midpoint).temperatureC).toBe(15);
expect(interpolateWeather(samples, midpoint).windDirectionDeg).toBeCloseTo(0, 0);
```

- [ ] **Step 2: Run the interpolation tests**

Run: `npm test -- tests/weather/interpolate.test.ts`

Expected: FAIL because `interpolateWeather` does not exist.

- [ ] **Step 3: Implement normalized types and interpolation**

Define `WeatherSample` with epoch time, temperature, apparent temperature, humidity, precipitation, rain, snowfall, total and layered cloud cover, visibility, wind speed, wind direction, gust, radiation, weather code, and day state. Implement binary search, continuous interpolation, and wind-vector interpolation.

- [ ] **Step 4: Write and run failing scene mapping tests**

Assert that rain increases `rainIntensity`, snow increases `snowIntensity`, reduced visibility increases `fogDensity`, and night samples lower `lightLevel`.

Run: `npm test -- tests/weather/scene-mapping.test.ts`

Expected: FAIL because `mapWeatherToScene` does not exist.

- [ ] **Step 5: Implement condition labels and scene mapping**

Map WMO weather codes into clear, cloudy, fog, rain, snow, shower, and thunderstorm groups. Produce renderer-ready sky colors, horizon colors, cloud opacity, fog density, rain intensity, snow intensity, wind angle, light level, and lightning state.

- [ ] **Step 6: Write failing route tests**

Mock `global.fetch`, call the route handler with valid coordinates, and assert status 200, rounded upstream coordinates, seven daily summaries, and cache headers. Add a test asserting status 400 for invalid latitude.

- [ ] **Step 7: Implement provider validation, normalization, and routes**

The weather route requests 24 past hours, 168 forecast hours, current conditions, and seven daily summaries from Open-Meteo. It validates latitude and longitude, rounds to two decimals, normalizes the response, and returns `Cache-Control: public, s-maxage=600, stale-while-revalidate=1800`. Search uses Open-Meteo geocoding. Reverse geocoding uses Nominatim with an identifying user agent and returns only city, region, and country.

- [ ] **Step 8: Run domain and route tests**

Run: `npm test -- tests/weather tests/api`

Expected: all weather and route tests PASS.

### Task 3: Implement location, query, and time state

**Files:**
- Create: `components/providers/AppProviders.tsx`
- Create: `hooks/use-location.ts`
- Create: `hooks/use-weather.ts`
- Create: `stores/weather-ui-store.ts`
- Create: `lib/location/types.ts`
- Create: `lib/time/format.ts`
- Create: `tests/stores/weather-ui-store.test.ts`

**Interfaces:**
- Consumes: `/api/weather`, `/api/geocode/search`, browser geolocation, `WeatherTimeline`
- Produces: `useLocation()`, `useWeather()`, `useWeatherUiStore`, and application query providers

- [ ] **Step 1: Write failing store tests**

Assert that `setSelectedTime()` changes time, `returnToNow()` restores a supplied clock value, and unit toggling changes `metric` to `imperial`.

- [ ] **Step 2: Run store tests**

Run: `npm test -- tests/stores/weather-ui-store.test.ts`

Expected: FAIL because the store does not exist.

- [ ] **Step 3: Implement the store and providers**

Create a store with `selectedTimeMs`, `isPlaying`, `units`, `sceneQuality`, and their actions. Create a stable `QueryClient` in `AppProviders` with a ten-minute stale time, one retry for server errors, and no retry for 4xx responses.

- [ ] **Step 4: Implement browser location and weather hooks**

`useLocation()` exposes idle, requesting, success, denied, unavailable, and error states plus `requestCurrentLocation()` and `selectLocation()`. `useWeather()` keys queries by two-decimal coordinates and supports deterministic demo data when `?demo=1` is present.

- [ ] **Step 5: Run store tests and type checking**

Run: `npm test -- tests/stores/weather-ui-store.test.ts`

Run: `npm run typecheck`

Expected: PASS.

### Task 4: Build the dashboard, forecast, timeline, and scene

**Files:**
- Create: `components/dashboard/WeatherDashboard.tsx`
- Create: `components/location/LocationGate.tsx`
- Create: `components/location/LocationSearch.tsx`
- Create: `components/weather/CurrentConditions.tsx`
- Create: `components/weather/WeatherMetrics.tsx`
- Create: `components/weather/DailyForecast.tsx`
- Create: `components/timeline/WeatherTimeline.tsx`
- Create: `components/scene/WeatherScene.tsx`
- Create: `components/scene/AtmosphereScene.tsx`
- Create: `components/scene/MapboxScene.tsx`
- Create: `components/ui/WeatherIcon.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Create: `tests/components/location-gate.test.tsx`
- Create: `tests/components/weather-timeline.test.tsx`

**Interfaces:**
- Consumes: location hooks, weather query, timeline store, interpolation, scene mapping
- Produces: the complete responsive application interface

- [ ] **Step 1: Write failing interaction tests**

For `LocationGate`, assert that clicking `Use my location` calls its callback and that typing a city exposes results. For `WeatherTimeline`, assert that changing the range calls `onTimeChange` and clicking `Now` passes the provided current time.

- [ ] **Step 2: Run component tests**

Run: `npm test -- tests/components`

Expected: FAIL because the components do not exist.

- [ ] **Step 3: Implement the location gate and search**

Build an accessible pre-permission card with explicit location copy, a primary location action, city search, keyboard-navigable results, loading feedback, and denied or unavailable guidance.

- [ ] **Step 4: Implement current conditions and forecast surfaces**

Display selected-time temperature, condition, location, and local time over the scene. Add humidity, feels-like temperature, wind, precipitation, and visibility metrics. Render seven daily cards, with day selection moving time to local noon.

- [ ] **Step 5: Implement the timeline**

Render a range input spanning the timeline start and end, a past/future track, local-midnight ticks, selected-time label, playback control, and return-to-now action. Keep all scrubbing local.

- [ ] **Step 6: Implement the visual scene**

`AtmosphereScene` renders layered radial sky gradients, a positioned sun or moon, cloud banks, terrain silhouettes, and bounded rain or snow particles from `SceneSnapshot`. `MapboxScene` loads only when a token exists, initializes Standard Satellite with terrain, and cleans up its map instance. `WeatherScene` composes the layers and exposes a no-token experience without warnings.

- [ ] **Step 7: Assemble the dashboard and responsive design system**

Use custom CSS variables, serif display type, sans-serif body type, tinted layered shadows, translucent depth surfaces, noise texture, mobile-first layout, explicit interactive states, and reduced-motion media rules. Do not use default Tailwind colors or `transition-all`.

- [ ] **Step 8: Run component tests and type checking**

Run: `npm test -- tests/components`

Run: `npm run typecheck`

Expected: PASS.

### Task 5: Verify, visually refine, and document

**Files:**
- Create: `README.md`
- Modify: files identified by build or visual verification

**Interfaces:**
- Consumes: the complete app
- Produces: verified production build, setup documentation, and visually corrected responsive layouts

- [ ] **Step 1: Run the full automated suite**

Run: `npm test`

Expected: all tests PASS.

- [ ] **Step 2: Run type checking and production build**

Run: `npm run typecheck`

Run: `npm run build`

Expected: both commands exit 0.

- [ ] **Step 3: Start the localhost server and capture desktop and mobile screenshots**

Run: `npm run dev`

Open `http://localhost:3000?demo=1` at 1440 by 1000 and 390 by 844. Capture screenshots and inspect spacing, typography, contrast, overflow, timeline usability, and scene composition.

- [ ] **Step 4: Apply the first visual correction round and recapture**

Fix every specific issue found in the first comparison. Capture both viewport sizes again and verify that the changes corrected the stated problems.

- [ ] **Step 5: Apply the second visual correction round and recapture**

Inspect the second screenshots, fix remaining visible issues, and capture final desktop and mobile screenshots.

- [ ] **Step 6: Write setup documentation**

Document installation, development, test, build, optional `NEXT_PUBLIC_MAPBOX_TOKEN`, browser location HTTPS requirements, data sources, attribution, demo mode, and known limitations.

- [ ] **Step 7: Run final verification**

Run: `npm test && npm run typecheck && npm run build`

Expected: every command exits 0 with no failing tests or build errors.
