import * as THREE from "three";
import { SceneParams } from "@/lib/scene-map";

/** All scene components read the current params from this shared mutable ref. */
export type ParamsRef = { current: SceneParams };

export function setColor(c: THREE.Color, rgb: [number, number, number]) {
  c.setRGB(rgb[0], rgb[1], rgb[2]);
}

/** A soft round alpha blob, drawn once to a canvas and reused as a texture. */
export function softCircleTexture(size = 128): THREE.Texture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.5, "rgba(255,255,255,0.75)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** A vertical rain streak sprite (soft, tapered top and bottom). */
export function rainStreakTexture(): THREE.Texture {
  const w = 16;
  const h = 64;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.5, "rgba(255,255,255,0.9)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(w / 2 - 2, 0, 4, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** A puffy cloud blob built from several overlapping soft circles. */
export function cloudTexture(size = 256): THREE.Texture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const blob = (cx: number, cy: number, r: number, a: number) => {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, `rgba(255,255,255,${a})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  };
  const c = size / 2;
  blob(c, c, size * 0.32, 0.9);
  blob(c - size * 0.2, c + size * 0.05, size * 0.24, 0.8);
  blob(c + size * 0.2, c + size * 0.06, size * 0.26, 0.8);
  blob(c - size * 0.05, c - size * 0.12, size * 0.22, 0.75);
  blob(c + size * 0.12, c - size * 0.05, size * 0.2, 0.7);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
