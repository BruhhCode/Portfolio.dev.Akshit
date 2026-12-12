import * as THREE from "three";

let gradient: THREE.DataTexture | null = null;

/** Three flat light bands: the cel-shaded look. */
export function toonGradient(): THREE.DataTexture {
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

/** A shared toon material per colour. Do not dispose: other meshes use it. Instanced meshes use
 * white and colour each copy. */
export function toon(color: string): THREE.MeshToonMaterial {
  let m = cache.get(color);
  if (!m) {
    m = new THREE.MeshToonMaterial({ color, gradientMap: toonGradient() });
    cache.set(color, m);
  }
  return m;
}

/** Faceted copy of a geometry: one normal per face, for the low-poly look under toon shading. */
export function faceted<T extends THREE.BufferGeometry>(
  g: T,
): THREE.BufferGeometry {
  const flat = g.index ? g.toNonIndexed() : g;
  flat.computeVertexNormals();
  return flat;
}

/** Outline colour, and width in device pixels (drei measures it on screen), for everything outlined. */
export const OUTLINE = { color: "#1d2233", thickness: 3 } as const;
