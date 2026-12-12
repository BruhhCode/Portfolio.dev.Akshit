import * as THREE from "three";

let halo: THREE.CanvasTexture | null = null;

/** A soft round glow, white in the middle and clear at the edge. Shared; never disposed. */
export function haloTexture(): THREE.CanvasTexture {
  if (!halo) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.35, "rgba(255,255,255,0.45)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
    halo = new THREE.CanvasTexture(c);
  }
  return halo;
}

const mats = new Map<string, THREE.MeshBasicMaterial>();

/** Additive glow material in a colour: light that adds to whatever is behind it. Shared. */
export function glowMaterial(
  color: string,
  opacity = 0.5,
): THREE.MeshBasicMaterial {
  const key = `${color}/${opacity}`;
  let m = mats.get(key);
  if (!m) {
    m = new THREE.MeshBasicMaterial({
      map: haloTexture(),
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    mats.set(key, m);
  }
  return m;
}
