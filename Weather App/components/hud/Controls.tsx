"use client";

import { useAppStore } from "@/store/useAppStore";

export default function Controls() {
  const units = useAppStore((s) => s.units);
  const setUnits = useAppStore((s) => s.setUnits);
  const quality = useAppStore((s) => s.quality);
  const setQuality = useAppStore((s) => s.setQuality);
  const clearLocation = useAppStore((s) => s.clearLocation);

  return (
    <div className="controls">
      <div className="toggle" role="group" aria-label="Units">
        <button
          className={units === "metric" ? "active" : ""}
          onClick={() => setUnits("metric")}
        >
          °C
        </button>
        <button
          className={units === "imperial" ? "active" : ""}
          onClick={() => setUnits("imperial")}
        >
          °F
        </button>
      </div>

      <button
        className="chip"
        onClick={() => setQuality(quality === "high" ? "lite" : "high")}
        title="Toggle rendering quality"
      >
        {quality === "high" ? "◆ High" : "◇ Lite"}
      </button>

      <button className="chip" onClick={clearLocation}>
        ⤺ Change
      </button>
    </div>
  );
}
