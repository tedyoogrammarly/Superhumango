import type { LocationChoice } from "@/lib/location/types";
import type { SceneSnapshot } from "@/lib/weather/types";
import type { SceneQuality } from "@/stores/weather-ui-store";

import { AtmosphereScene } from "./AtmosphereScene";
import { MapboxScene } from "./MapboxScene";

export function WeatherScene({
  location,
  scene,
  quality,
  children,
}: {
  location: LocationChoice;
  scene: SceneSnapshot;
  quality: SceneQuality;
  children: React.ReactNode;
}) {
  return (
    <section className="weather-scene" aria-label="Atmospheric weather scene">
      <MapboxScene location={location} scene={scene} />
      <AtmosphereScene scene={scene} quality={quality} />
      <div className="scene-content">{children}</div>
      <div className="scene-badge">
        <span className="live-dot" />
        {process.env.NEXT_PUBLIC_MAPBOX_TOKEN ? "3D terrain" : "Atmospheric view"}
      </div>
    </section>
  );
}
