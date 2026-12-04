"use client";

import { useCallback, useState } from "react";

import { BrowserLocationError, getBrowserLocation } from "@/lib/location/browser";
import type { LocationChoice, LocationStatus } from "@/lib/location/types";

type ReverseResult = { label: string; country: string };

export function useLocation(initialLocation: LocationChoice | null = null) {
  const [location, setLocation] = useState<LocationChoice | null>(initialLocation);
  const [status, setStatus] = useState<LocationStatus>(initialLocation ? "success" : "idle");

  const selectLocation = useCallback((choice: LocationChoice) => {
    setLocation(choice);
    setStatus("success");
  }, []);

  const requestCurrentLocation = useCallback(async () => {
    setStatus("requesting");
    try {
      const coordinates = await getBrowserLocation();
      let reverse: ReverseResult = { label: "Current location", country: "" };
      try {
        const response = await fetch(
          `/api/geocode/reverse?latitude=${coordinates.latitude}&longitude=${coordinates.longitude}`,
        );
        if (response.ok) reverse = await response.json() as ReverseResult;
      } catch {
        // Weather can still load without a human-readable place name.
      }
      selectLocation({
        ...coordinates,
        label: reverse.label,
        country: reverse.country,
        source: "browser",
      });
    } catch (error) {
      if (error instanceof BrowserLocationError) {
        setStatus(error.code === "denied" ? "denied" : "unavailable");
      } else {
        setStatus("error");
      }
    }
  }, [selectLocation]);

  return { location, status, requestCurrentLocation, selectLocation };
}
