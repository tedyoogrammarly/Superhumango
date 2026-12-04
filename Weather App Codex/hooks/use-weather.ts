"use client";

import { useQuery } from "@tanstack/react-query";

import type { LocationChoice } from "@/lib/location/types";
import { createDemoTimeline } from "@/lib/weather/demo-data";
import type { WeatherTimeline } from "@/lib/weather/types";

async function fetchWeather(location: LocationChoice): Promise<WeatherTimeline> {
  const params = new URLSearchParams({
    latitude: location.latitude.toFixed(5),
    longitude: location.longitude.toFixed(5),
    label: location.label,
  });
  const response = await fetch(`/api/weather?${params}`);
  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: "Weather request failed" })) as { error?: string };
    throw new Error(`HTTP ${response.status}: ${body.error ?? "Weather request failed"}`);
  }
  return response.json() as Promise<WeatherTimeline>;
}

export function useWeather(location: LocationChoice | null, demo = false) {
  return useQuery({
    queryKey: demo
      ? ["weather", "demo"]
      : ["weather", location?.latitude.toFixed(2), location?.longitude.toFixed(2)],
    queryFn: () => demo ? Promise.resolve(createDemoTimeline()) : fetchWeather(location!),
    enabled: demo || location !== null,
    staleTime: demo ? Number.POSITIVE_INFINITY : 10 * 60 * 1_000,
  });
}
