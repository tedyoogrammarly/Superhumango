"use client";

import { create } from "zustand";
import { GeoLocation, Timeline, Units } from "@/lib/types";
import { clamp } from "@/lib/timeline";

export type Status = "idle" | "locating" | "loading" | "ready" | "error";
export type Quality = "high" | "lite";

const LS_KEY = "weather3d.location";

export function loadSavedLocation(): GeoLocation | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as GeoLocation) : null;
  } catch {
    return null;
  }
}

function saveLocation(loc: GeoLocation) {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(loc));
  } catch {
    /* ignore quota / private mode errors */
  }
}

interface AppState {
  status: Status;
  error: string | null;
  location: GeoLocation | null;
  timeline: Timeline | null;
  currentTime: number; // epoch ms being viewed (driven by the scrubber)
  isPlaying: boolean;
  units: Units;
  quality: Quality;

  setStatus: (s: Status, error?: string | null) => void;
  setCurrentTime: (t: number) => void;
  togglePlay: () => void;
  setPlaying: (p: boolean) => void;
  setUnits: (u: Units) => void;
  setQuality: (q: Quality) => void;
  resetToNow: () => void;
  clearLocation: () => void;
  loadWeather: (loc: GeoLocation) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  status: "idle",
  error: null,
  location: null,
  timeline: null,
  currentTime: Date.now(),
  isPlaying: false,
  units: "metric",
  quality: "high",

  setStatus: (status, error = null) => set({ status, error }),
  setCurrentTime: (t) => {
    const tl = get().timeline;
    const clamped = tl ? clamp(t, tl.startMs, tl.endMs) : t;
    set({ currentTime: clamped });
  },
  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setPlaying: (isPlaying) => set({ isPlaying }),
  setUnits: (units) => set({ units }),
  setQuality: (quality) => set({ quality }),
  resetToNow: () => {
    const tl = get().timeline;
    if (tl) set({ currentTime: tl.nowMs, isPlaying: false });
  },
  clearLocation: () => {
    try {
      window.localStorage.removeItem(LS_KEY);
    } catch {
      /* ignore */
    }
    set({
      status: "idle",
      location: null,
      timeline: null,
      isPlaying: false,
      error: null,
    });
  },

  loadWeather: async (loc) => {
    set({ status: "loading", error: null, location: loc, isPlaying: false });
    try {
      const params = new URLSearchParams({
        lat: String(loc.lat),
        lng: String(loc.lng),
        name: loc.name,
      });
      const res = await fetch(`/api/weather?${params.toString()}`);
      if (!res.ok) throw new Error(`weather ${res.status}`);
      const timeline = (await res.json()) as Timeline;
      // Keep the friendly name we already resolved.
      timeline.location = { ...timeline.location, name: loc.name };
      const start = clamp(timeline.nowMs, timeline.startMs, timeline.endMs);
      set({
        timeline,
        location: timeline.location,
        currentTime: start,
        status: "ready",
      });
      saveLocation(timeline.location);
    } catch (err) {
      console.error(err);
      set({
        status: "error",
        error: "Could not load the forecast. Please try again.",
      });
    }
  },
}));
