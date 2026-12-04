"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useAppStore } from "@/store/useAppStore";
import { sampleTimeline, scrubMin } from "@/lib/timeline";
import { sunState } from "@/lib/sun";
import { defaultSceneParams, sceneParamsFromWeather } from "@/lib/scene-map";
import { ParamsRef } from "./util";
import SkyDome from "./SkyDome";
import StarField from "./StarField";
import Lighting from "./Lighting";
import Terrain from "./Terrain";
import CloudLayer from "./CloudLayer";
import Precipitation from "./Precipitation";

// Predictable, hand-authored colors: skip color management + tone mapping.
THREE.ColorManagement.enabled = false;

// How fast "play" advances time: ~6.7 simulated hours per real second, so the
// full ~8 day range plays through in roughly half a minute.
const PLAYBACK_MS_PER_SEC = 24_000_000;

/** Advances time, samples weather, and pushes params into the shared ref. */
function SceneDriver({
  paramsRef,
  lat,
  lng,
}: {
  paramsRef: ParamsRef;
  lat: number;
  lng: number;
}) {
  const timeRef = useRef<number>(useAppStore.getState().currentTime);
  const pushAccum = useRef(0);

  useFrame((state, delta) => {
    const st = useAppStore.getState();
    const tl = st.timeline;
    if (!tl) return;

    let t: number;
    if (st.isPlaying) {
      timeRef.current += delta * PLAYBACK_MS_PER_SEC;
      if (timeRef.current > tl.endMs) timeRef.current = scrubMin(tl); // loop
      t = timeRef.current;
      pushAccum.current += delta;
      if (pushAccum.current > 0.05) {
        st.setCurrentTime(t); // throttled UI sync (~20Hz)
        pushAccum.current = 0;
      }
    } else {
      t = st.currentTime;
      timeRef.current = t;
    }

    const frame = sampleTimeline(tl, t);
    const sun = sunState(t, lat, lng);
    paramsRef.current = sceneParamsFromWeather(frame, sun);

    // Scene-level atmosphere.
    const p = paramsRef.current;
    const scene = state.scene;
    if (!scene.fog) scene.fog = new THREE.Fog(0x000000, 10, 200);
    const fog = scene.fog as THREE.Fog;
    fog.color.setRGB(p.fogColor[0], p.fogColor[1], p.fogColor[2]);
    fog.near = p.fogNear;
    fog.far = p.fogFar;
    if (!(scene.background instanceof THREE.Color)) {
      scene.background = new THREE.Color();
    }
    (scene.background as THREE.Color).setRGB(
      p.skyBottom[0],
      p.skyBottom[1],
      p.skyBottom[2],
    );
  });

  return null;
}

function SceneRoot() {
  const location = useAppStore((s) => s.location);
  const paramsRef = useRef(defaultSceneParams());

  if (!location) return null;

  return (
    <>
      <SceneDriver paramsRef={paramsRef} lat={location.lat} lng={location.lng} />
      <SkyDome paramsRef={paramsRef} />
      <StarField paramsRef={paramsRef} />
      <Lighting paramsRef={paramsRef} />
      <Terrain paramsRef={paramsRef} />
      <CloudLayer paramsRef={paramsRef} />
      <Precipitation paramsRef={paramsRef} />
      <OrbitControls
        makeDefault
        target={[0, 6, 0]}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={14}
        maxDistance={90}
        maxPolarAngle={Math.PI * 0.495}
        autoRotate
        autoRotateSpeed={0.25}
      />
    </>
  );
}

export default function WeatherCanvas() {
  const quality = useAppStore((s) => s.quality);
  const dpr = useMemo<[number, number]>(
    () => (quality === "lite" ? [1, 1] : [1, 1.75]),
    [quality],
  );

  return (
    <Canvas
      flat
      dpr={dpr}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 10, 32], fov: 55, near: 0.1, far: 1400 }}
    >
      <SceneRoot />
    </Canvas>
  );
}
