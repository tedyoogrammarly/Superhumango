"use client";

import { CircleHelp, Gauge, MapPin, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";

import { useLocation } from "@/hooks/use-location";
import { useWeather } from "@/hooks/use-weather";
import type { LocationChoice } from "@/lib/location/types";
import { interpolateWeather } from "@/lib/weather/interpolate";
import { mapWeatherToScene } from "@/lib/weather/scene-mapping";
import { useWeatherUiStore } from "@/stores/weather-ui-store";

import { LocationGate } from "../location/LocationGate";
import { WeatherScene } from "../scene/WeatherScene";
import { WeatherTimeline } from "../timeline/WeatherTimeline";
import { CurrentConditions } from "../weather/CurrentConditions";
import { DailyForecast } from "../weather/DailyForecast";
import { WeatherMetrics } from "../weather/WeatherMetrics";

const demoLocation: LocationChoice = {
  label: "San Francisco, California",
  country: "United States",
  latitude: 37.7749,
  longitude: -122.4194,
  timezone: "America/Los_Angeles",
  source: "demo",
};

function AppHeader({
  location,
  units,
  onToggleUnits,
  onChangeLocation,
}: {
  location?: string;
  units: "metric" | "imperial";
  onToggleUnits: () => void;
  onChangeLocation?: () => void;
}) {
  return (
    <header className="app-header">
      <a className="brand" href="/" aria-label="Atmos home">
        <span className="brand-mark"><i /><i /><i /></span>
        <span>Atmos</span>
      </a>
      <div className="header-context">
        {location ? (
          <button type="button" className="location-chip" onClick={onChangeLocation}>
            <MapPin aria-hidden="true" size={14} />
            <span>{location}</span>
          </button>
        ) : <span className="brand-tagline">Weather in motion</span>}
      </div>
      <nav className="header-actions" aria-label="App controls">
        <button type="button" className="unit-toggle" onClick={onToggleUnits} aria-label="Toggle units">
          <span className={units === "metric" ? "active" : ""}>°C</span>
          <span className={units === "imperial" ? "active" : ""}>°F</span>
        </button>
        <a className="help-action" href="#about" aria-label="About Atmos">
          <CircleHelp aria-hidden="true" size={18} />
        </a>
      </nav>
    </header>
  );
}

export function WeatherDashboard({ demo = false }: { demo?: boolean }) {
  const locationState = useLocation(demo ? demoLocation : null);
  const weather = useWeather(locationState.location, demo);
  const selectedTimeMs = useWeatherUiStore((state) => state.selectedTimeMs);
  const isPlaying = useWeatherUiStore((state) => state.isPlaying);
  const units = useWeatherUiStore((state) => state.units);
  const quality = useWeatherUiStore((state) => state.sceneQuality);
  const setSelectedTime = useWeatherUiStore((state) => state.setSelectedTime);
  const setPlaying = useWeatherUiStore((state) => state.setPlaying);
  const toggleUnits = useWeatherUiStore((state) => state.toggleUnits);
  const initializedFor = useRef<string | null>(null);

  useEffect(() => {
    if (!weather.data || initializedFor.current === weather.data.location.label) return;
    initializedFor.current = weather.data.location.label;
    setSelectedTime(weather.data.current.timeMs);
  }, [setSelectedTime, weather.data]);

  useEffect(() => {
    if (!isPlaying || !weather.data) return;
    const maximum = weather.data.hourly.at(-1)?.timeMs ?? selectedTimeMs;
    const timer = window.setInterval(() => {
      const current = useWeatherUiStore.getState().selectedTimeMs;
      const next = current + 15 * 60 * 1_000;
      if (next >= maximum) {
        setSelectedTime(maximum);
        setPlaying(false);
      } else {
        setSelectedTime(next);
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [isPlaying, setPlaying, setSelectedTime, weather.data]);

  const sample = useMemo(() => {
    if (!weather.data) return null;
    return interpolateWeather(weather.data.hourly, selectedTimeMs);
  }, [selectedTimeMs, weather.data]);
  const scene = useMemo(() => sample ? mapWeatherToScene(sample) : null, [sample]);

  if (!locationState.location && !demo) {
    const landingScene = mapWeatherToScene({
      timeMs: Date.now(), source: "demo", temperatureC: 20, apparentTemperatureC: 20,
      humidityPct: 64, precipitationMm: 0, precipitationProbabilityPct: 4, rainMm: 0,
      snowfallCm: 0, cloudCoverPct: 35, cloudLowPct: 14, cloudMidPct: 12,
      cloudHighPct: 9, visibilityM: 20_000, windSpeedMps: 2.5, windDirectionDeg: 230,
      windGustMps: 4, shortwaveRadiationWm2: 500, weatherCode: 2, isDay: true,
    });
    return (
      <main className="landing-shell">
        <AppHeader units={units} onToggleUnits={toggleUnits} />
        <div className="landing-grid">
          <div className="landing-visual" aria-hidden="true">
            <div className="landing-orbit orbit-one" />
            <div className="landing-orbit orbit-two" />
            <div className="landing-scene"><WeatherScene location={demoLocation} scene={landingScene} quality={quality}><span /></WeatherScene></div>
            <div className="landing-caption"><Gauge size={16} /> Live atmospheric preview</div>
          </div>
          <LocationGate
            status={locationState.status}
            onUseLocation={locationState.requestCurrentLocation}
            onSelectLocation={locationState.selectLocation}
          />
        </div>
        <footer className="landing-footer">
          <span>Forecast data by Open-Meteo</span>
          <span>Location is only used when you ask</span>
        </footer>
      </main>
    );
  }

  if (weather.isPending || !locationState.location) {
    return (
      <main className="dashboard-shell loading-shell">
        <AppHeader location={locationState.location?.label} units={units} onToggleUnits={toggleUnits} />
        <div className="weather-loading" role="status">
          <span className="loading-mark"><i /><i /><i /></span>
          <p>Reading the atmosphere</p>
        </div>
      </main>
    );
  }

  if (weather.isError || !weather.data || !sample || !scene) {
    return (
      <main className="dashboard-shell loading-shell">
        <AppHeader location={locationState.location.label} units={units} onToggleUnits={toggleUnits} />
        <div className="error-panel" role="alert">
          <RefreshCw aria-hidden="true" size={24} />
          <h1>Weather is taking a moment.</h1>
          <p>{weather.error?.message ?? "We could not load this forecast."}</p>
          <button type="button" className="primary-action" onClick={() => void weather.refetch()}>Try again</button>
        </div>
      </main>
    );
  }

  const resolvedLocation: LocationChoice = {
    ...locationState.location,
    latitude: weather.data.location.latitude,
    longitude: weather.data.location.longitude,
    label: weather.data.location.label,
  };

  return (
    <main className="dashboard-shell">
      <AppHeader
        location={weather.data.location.label}
        units={units}
        onToggleUnits={toggleUnits}
        onChangeLocation={() => window.location.assign("/")}
      />
      <div className="dashboard-content">
        <section className="hero-grid">
          <WeatherScene location={resolvedLocation} scene={scene} quality={quality}>
            <CurrentConditions
              location={weather.data.location.label}
              timezone={weather.data.timezone}
              sample={sample}
              units={units}
            />
          </WeatherScene>
          <WeatherMetrics sample={sample} units={units} />
        </section>
        <WeatherTimeline
          timeline={weather.data}
          selectedTimeMs={selectedTimeMs}
          nowMs={weather.data.current.timeMs}
          isPlaying={isPlaying}
          onTimeChange={setSelectedTime}
          onTogglePlayback={() => setPlaying(!isPlaying)}
        />
        <DailyForecast
          days={weather.data.daily}
          timezone={weather.data.timezone}
          selectedTimeMs={selectedTimeMs}
          units={units}
          onSelectTime={setSelectedTime}
        />
        <footer className="dashboard-footer" id="about">
          <p>Atmos turns hourly forecasts into an illustrative local scene. Conditions are modeled, not street-level observations.</p>
          <div><span>Open-Meteo</span><span>OpenStreetMap</span><span>Mapbox optional</span></div>
        </footer>
      </div>
    </main>
  );
}
