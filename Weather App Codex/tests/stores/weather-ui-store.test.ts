import { createWeatherUiStore } from "@/stores/weather-ui-store";

describe("weather UI store", () => {
  it("updates and restores the selected time", () => {
    const store = createWeatherUiStore(() => 1_000);

    store.getState().setSelectedTime(2_000);
    expect(store.getState().selectedTimeMs).toBe(2_000);

    store.getState().returnToNow();
    expect(store.getState().selectedTimeMs).toBe(1_000);
  });

  it("toggles display units", () => {
    const store = createWeatherUiStore(() => 1_000);

    expect(store.getState().units).toBe("metric");
    store.getState().toggleUnits();
    expect(store.getState().units).toBe("imperial");
    store.getState().toggleUnits();
    expect(store.getState().units).toBe("metric");
  });

  it("updates playback and quality preferences", () => {
    const store = createWeatherUiStore(() => 1_000);

    store.getState().setPlaying(true);
    store.getState().setSceneQuality("low");

    expect(store.getState().isPlaying).toBe(true);
    expect(store.getState().sceneQuality).toBe("low");
  });
});
