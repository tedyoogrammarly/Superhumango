"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { cloudTexture, ParamsRef } from "./util";

const COUNT = 26;
const AREA = 170;

interface Cloud {
  sprite: THREE.Sprite;
  base: THREE.Vector2; // xz base position before drift
  opacity: number;
}

export default function CloudLayer({ paramsRef }: { paramsRef: ParamsRef }) {
  const driftRef = useRef(new THREE.Vector2(0, 0));

  const { group, clouds } = useMemo(() => {
    const tex = cloudTexture();
    const g = new THREE.Group();
    const list: Cloud[] = [];
    for (let i = 0; i < COUNT; i++) {
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        fog: false,
      });
      const sprite = new THREE.Sprite(mat);
      const angle = Math.random() * Math.PI * 2;
      const rad = 25 + Math.random() * AREA;
      const x = Math.cos(angle) * rad;
      const z = Math.sin(angle) * rad;
      const scale = 26 + Math.random() * 46;
      sprite.scale.set(scale, scale * 0.62, 1);
      sprite.position.set(x, 60 + Math.random() * 34, z);
      g.add(sprite);
      list.push({ sprite, base: new THREE.Vector2(x, z), opacity: 0 });
    }
    return { group: g, clouds: list };
  }, []);

  useFrame((_, delta) => {
    const p = paramsRef.current;
    const wind = p.windVector;
    driftRef.current.x += wind[0] * delta * 3.5;
    driftRef.current.y += wind[2] * delta * 3.5;

    const visible = Math.round(THREE.MathUtils.clamp(p.cloudCover, 0, 1) * COUNT);
    const k = Math.min(1, delta * 1.5);

    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      // Wrap position within a square so clouds keep flowing with the wind.
      let x = c.base.x + driftRef.current.x;
      let z = c.base.y + driftRef.current.y;
      const span = AREA * 2;
      x = ((((x + AREA) % span) + span) % span) - AREA;
      z = ((((z + AREA) % span) + span) % span) - AREA;
      c.sprite.position.x = x;
      c.sprite.position.z = z;

      const targetOpacity = i < visible ? 0.7 : 0;
      c.opacity += (targetOpacity - c.opacity) * k;
      const mat = c.sprite.material as THREE.SpriteMaterial;
      mat.opacity = c.opacity;
      mat.color.setRGB(p.cloudColor[0], p.cloudColor[1], p.cloudColor[2]);
    }
  });

  return <primitive object={group} />;
}
