"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { ParamsRef } from "./util";

const VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uBottom;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  uniform float uSunGlow;
  varying vec3 vDir;
  void main() {
    float h = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 col = mix(uBottom, uTop, pow(h, 0.75));
    float d = max(dot(normalize(vDir), normalize(uSunDir)), 0.0);
    float disk = smoothstep(0.9977, 0.9995, d);
    float glow = pow(d, 7.0) * uSunGlow;
    col += uSunColor * (glow + disk * 2.5);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function SkyDome({ paramsRef }: { paramsRef: ParamsRef }) {
  const mesh = useMemo(() => {
    const geo = new THREE.SphereGeometry(600, 32, 16);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTop: { value: new THREE.Color(0.15, 0.4, 0.8) },
        uBottom: { value: new THREE.Color(0.7, 0.85, 1) },
        uSunColor: { value: new THREE.Color(1, 0.96, 0.9) },
        uSunDir: { value: new THREE.Vector3(0.3, 0.8, 0.4) },
        uSunGlow: { value: 0.6 },
      },
      vertexShader: VERT,
      fragmentShader: FRAG,
    });
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = -10;
    m.frustumCulled = false;
    return m;
  }, []);

  useFrame(() => {
    const p = paramsRef.current;
    const u = (mesh.material as THREE.ShaderMaterial).uniforms;
    (u.uTop.value as THREE.Color).setRGB(p.skyTop[0], p.skyTop[1], p.skyTop[2]);
    (u.uBottom.value as THREE.Color).setRGB(
      p.skyBottom[0],
      p.skyBottom[1],
      p.skyBottom[2],
    );
    (u.uSunColor.value as THREE.Color).setRGB(
      p.sunColor[0],
      p.sunColor[1],
      p.sunColor[2],
    );
    (u.uSunDir.value as THREE.Vector3).set(
      p.sunDir[0],
      p.sunDir[1],
      p.sunDir[2],
    );
    u.uSunGlow.value = p.sunGlow;
  });

  return <primitive object={mesh} />;
}
