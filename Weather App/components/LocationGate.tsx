"use client";

import { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import type { Place } from "@/app/api/geocode/route";

function placeName(p: Place): string {
  const parts = [p.name];
  if (p.admin1 && p.admin1 !== p.name) parts.push(p.admin1);
  if (p.country) parts.push(p.country);
  return parts.slice(0, 2).join(", ");
}

async function resolveName(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetch(`/api/geocode?lat=${lat}&lng=${lng}`);
    const data = await res.json();
    return data?.results?.[0]?.name ?? `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
  } catch {
    return `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
  }
}

export default function LocationGate() {
  const status = useAppStore((s) => s.status);
  const error = useAppStore((s) => s.error);
  const loadWeather = useAppStore((s) => s.loadWeather);
  const setStatus = useAppStore((s) => s.setStatus);

  const [mode, setMode] = useState<"welcome" | "fallback">("welcome");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [searching, setSearching] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const busy = status === "locating" || status === "loading";

  function useMyLocation() {
    setGeoError(null);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setMode("fallback");
      setGeoError("Geolocation is not available in this browser.");
      return;
    }
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const name = await resolveName(latitude, longitude);
        await loadWeather({ lat: latitude, lng: longitude, name, timezone: "auto" });
      },
      (err) => {
        setStatus("idle");
        setMode("fallback");
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? "Location permission denied. Search for a city instead."
            : "Could not get your location. Search for a city instead.",
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  }

  async function runSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setGeoError(null);
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(query.trim())}`);
      const data = await res.json();
      setResults(Array.isArray(data?.results) ? data.results : []);
    } catch {
      setGeoError("Search failed. Please try again.");
    } finally {
      setSearching(false);
    }
  }

  function pick(p: Place) {
    loadWeather({ lat: p.lat, lng: p.lng, name: placeName(p), timezone: "auto" });
  }

  async function useApproximate() {
    setGeoError(null);
    setStatus("locating");
    try {
      const res = await fetch("https://ipapi.co/json/");
      const d = await res.json();
      if (typeof d.latitude !== "number") throw new Error("no ip location");
      const name = d.city
        ? `${d.city}${d.country_name ? ", " + d.country_name : ""}`
        : await resolveName(d.latitude, d.longitude);
      await loadWeather({
        lat: d.latitude,
        lng: d.longitude,
        name,
        timezone: "auto",
      });
    } catch {
      setStatus("idle");
      setGeoError("Approximate location is unavailable. Try searching.");
    }
  }

  if (busy) {
    return (
      <div className="overlay">
        <div className="card panel">
          <div className="spinner" />
          <h1>{status === "locating" ? "Finding you" : "Loading forecast"}</h1>
          <p className="muted">
            {status === "locating"
              ? "Waiting for your location…"
              : "Fetching the 7 day forecast…"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="overlay">
      <div className="card panel">
        <h1>3D Weather</h1>
        <p>
          A live, interactive 3D scene for your location. Scrub through the past
          24 hours and the next 7 days and watch the sky change.
        </p>

        {mode === "welcome" && (
          <>
            <button className="btn-primary" onClick={useMyLocation}>
              Use my location
            </button>
            <div className="divider">or</div>
            <button className="chip" onClick={() => setMode("fallback")}>
              Search for a city
            </button>
          </>
        )}

        {mode === "fallback" && (
          <>
            <form className="search" onSubmit={runSearch}>
              <input
                autoFocus
                placeholder="Search for a city…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button className="chip" type="submit" disabled={searching}>
                {searching ? "…" : "Search"}
              </button>
            </form>

            {results.length > 0 && (
              <div className="results">
                {results.map((p, i) => (
                  <button className="result" key={i} onClick={() => pick(p)}>
                    {p.name}{" "}
                    <small>
                      {[p.admin1, p.country].filter(Boolean).join(", ")}
                    </small>
                  </button>
                ))}
              </div>
            )}

            <div className="divider">or</div>
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              <button className="chip" onClick={useMyLocation}>
                Use my location
              </button>
              <button className="chip" onClick={useApproximate}>
                Approximate (by IP)
              </button>
            </div>
          </>
        )}

        <div className="error-text">{geoError || (status === "error" && error) || ""}</div>
      </div>
    </div>
  );
}
