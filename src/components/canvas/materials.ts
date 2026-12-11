import * as THREE from "three";

let gradient: THREE.DataTexture | null = null;

/** Three flat light bands: the cel-shaded look. */
function toonGradient(): THREE.DataTexture {
  if (!gradient) {
    gradient = new THREE.DataTexture(
      new Uint8Array([110, 190, 255]),
      3,
      1,
      THREE.RedFormat,
    );
    gradient.minFilter = THREE.NearestFilter;
    gradient.magFilter = THREE.NearestFilter;
    gradient.needsUpdate = true;
  }
  return gradient;
}

const cache = new Map<string, THREE.MeshToonMaterial>();

/** A shared toon material per colour. Do not dispose: other meshes use it. */
export function toon(color: string): THREE.MeshToonMaterial {
  let m = cache.get(color);
  if (!m) {
    m = new THREE.MeshToonMaterial({ color, gradientMap: toonGradient() });
    cache.set(color, m);
  }
  return m;
}

/** Outline colour and width shared by everything outlined. */
export const OUTLINE = { color: "#1d2233", thickness: 0.035 } as const;
