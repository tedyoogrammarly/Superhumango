"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { ParamsRef } from "./util";

export default function Lighting({ paramsRef }: { paramsRef: ParamsRef }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const ambient = useRef<THREE.AmbientLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const flash = useRef<THREE.DirectionalLight>(null);
  const flashVal = useRef(0);

  useFrame((_, delta) => {
    const p = paramsRef.current;

    if (sun.current) {
      sun.current.position.set(
        p.sunDir[0] * 120,
        Math.max(2, p.sunDir[1] * 120),
        p.sunDir[2] * 120,
      );
      sun.current.color.setRGB(p.sunColor[0], p.sunColor[1], p.sunColor[2]);
      sun.current.intensity = p.sunIntensity;
    }
    if (ambient.current) {
      ambient.current.color.setRGB(
        p.ambientColor[0],
        p.ambientColor[1],
        p.ambientColor[2],
      );
      ambient.current.intensity = p.ambientIntensity;
    }
    if (hemi.current) {
      hemi.current.color.setRGB(p.skyTop[0], p.skyTop[1], p.skyTop[2]);
      hemi.current.groundColor.setRGB(
        p.groundColor[0],
        p.groundColor[1],
        p.groundColor[2],
      );
      hemi.current.intensity = 0.25 + 0.35 * p.daylight + p.moonIntensity;
    }

    // Lightning: occasional bright flashes during thunderstorms.
    if (flash.current) {
      if (p.lightning && Math.random() < delta * 0.6) {
        flashVal.current = 1;
      }
      flashVal.current *= Math.max(0, 1 - delta * 6);
      flash.current.intensity = flashVal.current * 5;
    }
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={0.5} />
      <hemisphereLight ref={hemi} intensity={0.5} />
      <directionalLight ref={sun} intensity={2} castShadow={false} />
      <directionalLight
        ref={flash}
        position={[0, 200, 20]}
        intensity={0}
        color={0xdfe8ff}
      />
    </>
  );
}
