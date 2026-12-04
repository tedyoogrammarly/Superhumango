"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { ParamsRef, rainStreakTexture, softCircleTexture } from "./util";

const SPAN = 55; // half-width of the box around the camera
const TOP = 60;

interface Config {
  max: number;
  fall: number; // downward speed (units/s)
  size: number;
  color: number;
  texture: () => THREE.Texture;
  windScale: number;
  sway: number;
}

const RAIN: Config = {
  max: 6500,
  fall: 34,
  size: 1.1,
  color: 0xbcd2ff,
  texture: rainStreakTexture,
  windScale: 6,
  sway: 0,
};

const SNOW: Config = {
  max: 2600,
  fall: 3.4,
  size: 0.7,
  color: 0xffffff,
  texture: softCircleTexture,
  windScale: 4,
  sway: 1.4,
};

function Precip({
  paramsRef,
  kind,
}: {
  paramsRef: ParamsRef;
  kind: "rain" | "snow";
}) {
  const cfg = kind === "rain" ? RAIN : SNOW;
  const phase = useRef(0);

  const { points, velocities } = useMemo(() => {
    const positions = new Float32Array(cfg.max * 3);
    const vel = new Float32Array(cfg.max);
    for (let i = 0; i < cfg.max; i++) {
      positions[i * 3] = (Math.random() - 0.5) * SPAN * 2;
      positions[i * 3 + 1] = Math.random() * TOP;
      positions[i * 3 + 2] = (Math.random() - 0.5) * SPAN * 2;
      vel[i] = cfg.fall * (0.75 + Math.random() * 0.5);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      map: cfg.texture(),
      color: cfg.color,
      size: cfg.size,
      transparent: true,
      opacity: kind === "rain" ? 0.6 : 0.9,
      depthWrite: false,
      sizeAttenuation: true,
      fog: false,
      blending: THREE.NormalBlending,
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    pts.visible = false;
    return { points: pts, velocities: vel };
  }, [cfg, kind]);

  useFrame((state, delta) => {
    const p = paramsRef.current;
    const rate = kind === "rain" ? p.rainRate : p.snowRate;
    const active = Math.floor(cfg.max * THREE.MathUtils.clamp(rate, 0, 1));
    points.visible = active > 0;
    if (active === 0) return;

    const geo = points.geometry as THREE.BufferGeometry;
    geo.setDrawRange(0, active);
    // Keep the particle box centered on the camera so rain always surrounds view.
    const cam = state.camera;
    points.position.set(cam.position.x, 0, cam.position.z);

    const arr = (geo.attributes.position as THREE.BufferAttribute)
      .array as Float32Array;
    phase.current += delta;
    const wx = p.windVector[0] * cfg.windScale;
    const wz = p.windVector[2] * cfg.windScale;
    const dt = Math.min(delta, 0.05);

    for (let i = 0; i < active; i++) {
      const ix = i * 3;
      arr[ix + 1] -= velocities[i] * dt;
      arr[ix] += (wx + (cfg.sway ? Math.sin(phase.current + i) * cfg.sway : 0)) * dt;
      arr[ix + 2] += wz * dt;

      if (arr[ix + 1] < 0) {
        arr[ix + 1] = TOP;
        arr[ix] = (Math.random() - 0.5) * SPAN * 2;
        arr[ix + 2] = (Math.random() - 0.5) * SPAN * 2;
      }
      // Wrap horizontally so wind never blows the field empty.
      if (arr[ix] > SPAN) arr[ix] -= SPAN * 2;
      else if (arr[ix] < -SPAN) arr[ix] += SPAN * 2;
      if (arr[ix + 2] > SPAN) arr[ix + 2] -= SPAN * 2;
      else if (arr[ix + 2] < -SPAN) arr[ix + 2] += SPAN * 2;
    }
    (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });

  return <primitive object={points} />;
}

export default function Precipitation({ paramsRef }: { paramsRef: ParamsRef }) {
  return (
    <>
      <Precip paramsRef={paramsRef} kind="rain" />
      <Precip paramsRef={paramsRef} kind="snow" />
    </>
  );
}
