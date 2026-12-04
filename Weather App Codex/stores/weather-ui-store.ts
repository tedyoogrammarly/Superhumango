import { create } from "zustand";
import { createStore, type StateCreator } from "zustand/vanilla";

export type DisplayUnits = "metric" | "imperial";
export type SceneQuality = "low" | "medium" | "high";

export type WeatherUiState = {
  selectedTimeMs: number;
  isPlaying: boolean;
  units: DisplayUnits;
  sceneQuality: SceneQuality;
  setSelectedTime: (timeMs: number) => void;
  returnToNow: () => void;
  setPlaying: (playing: boolean) => void;
  toggleUnits: () => void;
  setSceneQuality: (quality: SceneQuality) => void;
};

function initializer(clock: () => number): StateCreator<WeatherUiState> {
  return (set) => ({
    selectedTimeMs: clock(),
    isPlaying: false,
    units: "metric",
    sceneQuality: "high",
    setSelectedTime: (selectedTimeMs) => set({ selectedTimeMs }),
    returnToNow: () => set({ selectedTimeMs: clock(), isPlaying: false }),
    setPlaying: (isPlaying) => set({ isPlaying }),
    toggleUnits: () => set((state) => ({ units: state.units === "metric" ? "imperial" : "metric" })),
    setSceneQuality: (sceneQuality) => set({ sceneQuality }),
  });
}

export function createWeatherUiStore(clock: () => number = Date.now) {
  return createStore<WeatherUiState>(initializer(clock));
}

export const useWeatherUiStore = create<WeatherUiState>(initializer(Date.now));
