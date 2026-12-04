import type { CSSProperties } from "react";

import type { SceneSnapshot } from "@/lib/weather/types";
import type { SceneQuality } from "@/stores/weather-ui-store";

function particleStyles(index: number, wind: number, snow: boolean): CSSProperties {
  const left = (index * 37 + 13) % 103;
  const delay = -((index * 0.17) % 2.8);
  const duration = snow ? 3.4 + (index % 6) * 0.28 : 0.72 + (index % 5) * 0.09;
  return {
    left: `${left}%`,
    animationDelay: `${delay}s`,
    animationDuration: `${duration}s`,
    transform: `rotate(${Math.max(-24, Math.min(24, (wind - 180) / 5))}deg)`,
  };
}

export function AtmosphereScene({ scene, quality }: { scene: SceneSnapshot; quality: SceneQuality }) {
  const rainCount = quality === "low" ? 18 : quality === "medium" ? 38 : 64;
  const snowCount = quality === "low" ? 14 : quality === "medium" ? 30 : 48;
  const style = {
    "--sky-top": scene.skyTop,
    "--sky-bottom": scene.skyBottom,
    "--horizon": scene.horizon,
    "--ground-tint": scene.groundTint,
    "--cloud-opacity": scene.cloudOpacity,
    "--fog-opacity": scene.fogDensity,
    "--light-level": scene.lightLevel,
  } as CSSProperties;

  return (
    <div className={`atmosphere scene-${scene.kind}${scene.isDay ? " is-day" : " is-night"}`} style={style}>
      <div className="scene-glow" />
      <div className={scene.isDay ? "scene-sun" : "scene-moon"} />
      {!scene.isDay ? <div className="stars" /> : null}
      <div className="cloud cloud-one"><i /><i /><i /></div>
      <div className="cloud cloud-two"><i /><i /><i /></div>
      <div className="cloud cloud-three"><i /><i /><i /></div>
      <div className="mist mist-one" />
      <div className="mist mist-two" />
      <div className="terrain terrain-back" />
      <div className="terrain terrain-mid" />
      <div className="terrain terrain-front" />
      {scene.rainIntensity > 0 ? (
        <div className="precipitation rain" style={{ opacity: scene.rainIntensity }}>
          {Array.from({ length: rainCount }, (_, index) => (
            <i key={index} style={particleStyles(index, scene.windAngleDeg, false)} />
          ))}
        </div>
      ) : null}
      {scene.snowIntensity > 0 ? (
        <div className="precipitation snow" style={{ opacity: scene.snowIntensity }}>
          {Array.from({ length: snowCount }, (_, index) => (
            <i key={index} style={particleStyles(index, scene.windAngleDeg, true)} />
          ))}
        </div>
      ) : null}
      {scene.lightning ? <div className="lightning" /> : null}
      <div className="scene-vignette" />
    </div>
  );
}
