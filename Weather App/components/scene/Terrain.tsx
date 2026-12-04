"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { ParamsRef } from "./util";

// Deterministic, cheap "noise" from summed sines so terrain is stable between
// reloads and needs no external noise library.
function height(x: number, z: number): number {
  const r = Math.sqrt(x * x + z * z);
  const basin = Math.max(0, 1 - Math.exp(-r * r * 0.0009)); // flatten the middle
  const h =
    Math.sin(x * 0.06) * Math.cos(z * 0.05) * 3.2 +
    Math.sin(x * 0.021 + 1.3) * 4.5 +
    Math.cos(z * 0.017 - 0.7) * 4.0 +
    Math.sin((x + z) * 0.04) * 1.5;
  return h * basin;
}

export default function Terrain({ paramsRef }: { paramsRef: ParamsRef }) {
  const groundColor = useRef(new THREE.Color(0.29, 0.43, 0.27));

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(600, 600, 120, 120);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, height(pos.getX(i), pos.getZ(i)));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const groundMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0x4a6e44,
        roughness: 1,
        metalness: 0,
        flatShading: true,
      }),
    [],
  );

  // Low-poly trees as two instanced meshes (trunks + cones).
  const { trunks, cones, coneMat } = useMemo(() => {
    const count = 90;
    const trunkGeo = new THREE.CylinderGeometry(0.16, 0.24, 1.4, 5);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5b4636 });
    const coneGeo = new THREE.ConeGeometry(1.5, 3.6, 7);
    const coneMaterial = new THREE.MeshStandardMaterial({
      color: 0x3f6b3a,
      flatShading: true,
    });
    const t = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
    const c = new THREE.InstancedMesh(coneGeo, coneMaterial, count);
    const m = new THREE.Matrix4();
    let placed = 0;
    let guard = 0;
    while (placed < count && guard < count * 20) {
      guard++;
      const angle = Math.random() * Math.PI * 2;
      const rad = 14 + Math.random() * 130;
      const x = Math.cos(angle) * rad;
      const z = Math.sin(angle) * rad;
      const y = height(x, z);
      const s = 0.7 + Math.random() * 1.6;
      m.makeScale(s, s, s);
      m.setPosition(x, y + 0.7 * s, z);
      t.setMatrixAt(placed, m);
      m.setPosition(x, y + 3.2 * s, z);
      c.setMatrixAt(placed, m);
      placed++;
    }
    t.count = placed;
    c.count = placed;
    t.instanceMatrix.needsUpdate = true;
    c.instanceMatrix.needsUpdate = true;
    return { trunks: t, cones: c, coneMat: coneMaterial };
  }, []);

  useFrame((_, delta) => {
    const p = paramsRef.current;
    const k = Math.min(1, delta * 2);

    groundColor.current.lerp(
      new THREE.Color(p.groundColor[0], p.groundColor[1], p.groundColor[2]),
      k,
    );
    groundMat.color.copy(groundColor.current);

    // Foliage greens in mild weather, whitens with snow, dims at night.
    const foliage = new THREE.Color(0.25, 0.42, 0.23);
    foliage.lerp(new THREE.Color(0.9, 0.94, 0.98), p.snowCover);
    foliage.multiplyScalar(0.5 + 0.7 * p.daylight);
    coneMat.color.lerp(foliage, k);
  });

  return (
    <group>
      <mesh geometry={geometry} material={groundMat} />
      <primitive object={trunks} />
      <primitive object={cones} />
    </group>
  );
}
