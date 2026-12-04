"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { loadSavedLocation, useAppStore } from "@/store/useAppStore";
import LocationGate from "./LocationGate";
import Controls from "./hud/Controls";
import CurrentConditions from "./hud/CurrentConditions";
import ForecastStrip from "./hud/ForecastStrip";
import TimeScrubber from "./hud/TimeScrubber";

// The 3D scene is client-only and heavy, so load it lazily and never on the server.
const WeatherCanvas = dynamic(() => import("./scene/WeatherCanvas"), {
  ssr: false,
  loading: () => null,
});

export default function WeatherApp() {
  const timeline = useAppStore((s) => s.timeline);
  const status = useAppStore((s) => s.status);
  const error = useAppStore((s) => s.error);
  const loadWeather = useAppStore((s) => s.loadWeather);

  // On first load, restore the previously used location (if any).
  useEffect(() => {
    const saved = loadSavedLocation();
    if (saved) loadWeather(saved);
  }, [loadWeather]);

  const hasData = timeline !== null;

  return (
    <>
      {hasData && (
        <div className="stage">
          <div className="canvas-wrap">
            <WeatherCanvas />
          </div>
          <div className="vignette" />

          <div className="hud">
            <div className="hud-top">
              <CurrentConditions />
              <Controls />
            </div>
            <div className="hud-bottom">
              <ForecastStrip />
              <TimeScrubber />
            </div>
          </div>

          {status === "error" && error && (
            <div className="loading-badge panel">⚠ {error}</div>
          )}
        </div>
      )}

      {!hasData && <LocationGate />}

      <div className="attribution">
        Weather by{" "}
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          Open-Meteo
        </a>
      </div>
    </>
  );
}
