"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { ParamsRef } from "./util";

const COUNT = 1400;

export default function StarField({ paramsRef }: { paramsRef: ParamsRef }) {
  const opacityRef = useRef(0);

  const points = useMemo(() => {
    const positions = new Float32Array(COUNT * 3);
    const sizes = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      // Distribute over the upper hemisphere at a fixed radius.
      const u = Math.random();
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.05 + u * 0.95); // bias toward the top
      const r = 560;
      const y = Math.abs(Math.cos(phi)) * r;
      const s = Math.sin(phi) * r;
      positions[i * 3] = Math.cos(theta) * s;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(theta) * s;
      sizes[i] = 0.6 + Math.random() * 1.8;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
    const mat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1.7,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false,
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    return pts;
  }, []);

  useFrame((_, delta) => {
    const target = paramsRef.current.starsIntensity;
    // Ease opacity so stars fade in/out smoothly as the sun sets/rises.
    opacityRef.current += (target - opacityRef.current) * Math.min(1, delta * 2);
    const mat = points.material as THREE.PointsMaterial;
    mat.opacity = opacityRef.current;
    points.visible = opacityRef.current > 0.01;
    points.rotation.y += delta * 0.005;
  });

  return <primitive object={points} />;
}
