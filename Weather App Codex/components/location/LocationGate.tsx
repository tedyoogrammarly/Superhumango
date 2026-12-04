"use client";

import { ArrowRight, LocateFixed } from "lucide-react";

import type { LocationChoice, LocationStatus } from "@/lib/location/types";

import { LocationSearch } from "./LocationSearch";

export function LocationGate({
  status,
  onUseLocation,
  onSelectLocation,
}: {
  status: LocationStatus;
  onUseLocation: () => void;
  onSelectLocation: (location: LocationChoice) => void;
}) {
  const requesting = status === "requesting";
  const feedback = status === "denied"
    ? "Location access is off. Search for a city below, or update your browser permission and try again."
    : status === "unavailable" || status === "error"
      ? "We could not find your location. Search for a city to continue."
      : null;

  return (
    <section className="location-gate" aria-labelledby="location-title">
      <div className="gate-kicker">Your weather, in motion</div>
      <h1 id="location-title">Step into the atmosphere around you.</h1>
      <p className="gate-copy">
        Explore the last 24 hours and the week ahead through a living weather scene.
        Your location is used once and is never continuously tracked.
      </p>
      <button
        className="primary-action"
        type="button"
        onClick={onUseLocation}
        disabled={requesting}
      >
        <LocateFixed aria-hidden="true" size={19} />
        <span>{requesting ? "Finding your location" : "Use my location"}</span>
        <ArrowRight aria-hidden="true" size={18} />
      </button>
      {feedback ? <p className="gate-feedback" role="status">{feedback}</p> : null}
      <div className="gate-divider"><span>or choose a place</span></div>
      <LocationSearch onSelectLocation={onSelectLocation} />
    </section>
  );
}
