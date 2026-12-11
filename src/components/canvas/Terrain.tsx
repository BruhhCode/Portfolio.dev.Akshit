"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { MAP_H, MAP_W, TILE_ROWS } from "@/data/worldData";
import { rand } from "@/utils/pixelArtGenerator";
import { propLayout } from "./layout";
import { toon } from "./materials";
import type { Tier } from "./quality";

const PX = 16;
const PATH_H = 0.05;

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

/** Grass with pixel tufts and flower dots; a darker bank around the pond. Pixel accents. */
function makeGrassTexture(): THREE.CanvasTexture {
  const c = canvas(MAP_W * PX, MAP_H * PX);
  const g = c.getContext("2d")!;
  TILE_ROWS.forEach((row, ty) =>
    [...row].forEach((ch, tx) => {
      const nearWater = [-1, 0, 1].some((dy) =>
        [-1, 0, 1].some((dx) => TILE_ROWS[ty + dy]?.[tx + dx] === "~"),
      );
      g.fillStyle = ch === "~" ? "#3f7d3a" : nearWater ? "#6cb24c" : "#7cc55a";
      g.fillRect(tx * PX, ty * PX, PX, PX);
      for (let i = 0; i < 5; i++) {
        const x = tx * PX + Math.floor(rand(tx, ty, i) * 14) + 1;
        const y = ty * PX + Math.floor(rand(tx, ty, i + 9) * 13) + 2;
        g.fillStyle = i % 2 ? "#5fa844" : "#9bd874";
        g.fillRect(x, y, 1, 2);
        g.fillRect(x + 1, y - 1, 1, 2);
      }
      if (ch === ",") {
        for (let i = 0; i < 4; i++) {
          const x = tx * PX + Math.floor(rand(tx, ty, i + 20) * 13) + 1;
          const y = ty * PX + Math.floor(rand(tx, ty, i + 30) * 13) + 1;
          g.fillStyle = "#4f9a3c";
          g.fillRect(x, y, 2, 2);
        }
      }
    }),
  );
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** One tile of packed dirt with pebbles, repeated on every path slab. */
function makeDirtTexture(): THREE.CanvasTexture {
  const c = canvas(PX, PX);
  const g = c.getContext("2d")!;
  g.fillStyle = "#e9cf94";
  g.fillRect(0, 0, PX, PX);
  for (let i = 0; i < 7; i++) {
    g.fillStyle = i % 3 ? "#d6b778" : "#f6e2b0";
    g.fillRect(
      Math.floor(rand(i, 1, 3) * 15),
      Math.floor(rand(i, 2, 4) * 15),
      1 + (i % 2),
      1,
    );
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Ground() {
  const grass = useMemo(() => makeGrassTexture(), []);
  const material = useMemo(
    () =>
      new THREE.MeshToonMaterial({
        map: grass,
        gradientMap: toon("#fff").gradientMap,
      }),
    [grass],
  );
  useEffect(
    () => () => {
      grass.dispose();
      material.dispose();
    },
    [grass, material],
  );
  return (
    <>
      <mesh
        material={material}
        rotation-x={-Math.PI / 2}
        position={[MAP_W / 2 - 0.5, 0, MAP_H / 2 - 0.5]}
        receiveShadow
      >
        <planeGeometry args={[MAP_W, MAP_H]} />
      </mesh>
      {/* Forest floor beyond the town, under the border trees. */}
      <mesh
        material={toon("#3d7a3a")}
        rotation-x={-Math.PI / 2}
        position={[MAP_W / 2 - 0.5, -0.02, MAP_H / 2 - 0.5]}
        receiveShadow
      >
        <planeGeometry args={[MAP_W + 40, MAP_H + 40]} />
      </mesh>
    </>
  );
}

/** Raised dirt paths: one slab per tile, drawn in a single call. */
function Paths() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const tiles = useMemo(() => propLayout().paths, []);
  const dirt = useMemo(() => makeDirtTexture(), []);
  const material = useMemo(
    () =>
      new THREE.MeshToonMaterial({
        map: dirt,
        gradientMap: toon("#fff").gradientMap,
      }),
    [dirt],
  );
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new THREE.Object3D();
    tiles.forEach((t, i) => {
      o.position.set(t.x, PATH_H / 2, t.y);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [tiles]);
  useEffect(
    () => () => {
      dirt.dispose();
      material.dispose();
    },
    [dirt, material],
  );
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, material, tiles.length]}
      receiveShadow
    >
      <boxGeometry args={[1, PATH_H, 1]} />
    </instancedMesh>
  );
}

const WATER_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const WATER_FRAG = /* glsl */ `
  uniform sampler2D uMask;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    float m = texture2D(uMask, vUv).r;
    if (m < 0.42) discard;
    float inner = smoothstep(0.42, 0.8, m);
    vec3 deep = vec3(0.20, 0.50, 0.86);
    vec3 shallow = vec3(0.40, 0.74, 0.96);
    vec3 col = mix(shallow, deep, inner);
    float ring = sin((1.0 - m) * 42.0 - uTime * 2.4);
    float foam = step(0.55, ring) * (1.0 - inner);
    float glint = step(0.985, sin(vUv.x * 70.0 + uTime * 0.9) * sin(vUv.y * 55.0 - uTime * 0.6)) * inner;
    float rim = 1.0 - smoothstep(0.42, 0.5, m);
    col = mix(col, vec3(1.0), clamp(foam * 0.75 + glint * 0.6 + rim * 0.9, 0.0, 1.0));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

/** The pond: a soft-edged shader surface with rings of foam moving toward the shore. */
function Pond({ animate }: { animate: boolean }) {
  const water = useMemo(() => propLayout().water, []);
  const box = useMemo(() => {
    const xs = water.map((w) => w.x);
    const ys = water.map((w) => w.y);
    return {
      x0: Math.min(...xs) - 1,
      x1: Math.max(...xs) + 1,
      y0: Math.min(...ys) - 1,
      y1: Math.max(...ys) + 1,
    };
  }, [water]);
  const material = useMemo(() => {
    const S = 8;
    const w = box.x1 - box.x0 + 1;
    const h = box.y1 - box.y0 + 1;
    const c = canvas(w * S, h * S);
    const g = c.getContext("2d")!;
    g.filter = "blur(3px)";
    g.fillStyle = "#fff";
    for (const t of water)
      g.fillRect((t.x - box.x0) * S, (t.y - box.y0) * S, S, S);
    const mask = new THREE.CanvasTexture(c);
    mask.minFilter = THREE.LinearFilter;
    return new THREE.ShaderMaterial({
      uniforms: { uMask: { value: mask }, uTime: { value: 0 } },
      vertexShader: WATER_VERT,
      fragmentShader: WATER_FRAG,
    });
  }, [box, water]);
  const mesh = useRef<THREE.Mesh>(null);

  useEffect(
    () => () => {
      (material.uniforms.uMask.value as THREE.Texture).dispose();
      material.dispose();
    },
    [material],
  );
  useFrame(({ clock }) => {
    const m = mesh.current?.material as THREE.ShaderMaterial | undefined;
    if (m && animate) m.uniforms.uTime.value = clock.elapsedTime;
  });

  const w = box.x1 - box.x0 + 1;
  const h = box.y1 - box.y0 + 1;
  return (
    <mesh
      ref={mesh}
      material={material}
      rotation-x={-Math.PI / 2}
      position={[box.x0 + w / 2 - 0.5, 0.02, box.y0 + h / 2 - 0.5]}
    >
      <planeGeometry args={[w, h]} />
    </mesh>
  );
}

/** Grass, paths, the pond, and drifting pollen on capable devices. */
export function Terrain({
  tier,
  reducedMotion,
}: {
  tier: Tier;
  reducedMotion: boolean;
}) {
  return (
    <>
      <Ground />
      <Paths />
      <Pond animate={!reducedMotion} />
      {tier.sparkles && (
        <Sparkles
          count={70}
          scale={[MAP_W, 2.5, MAP_H]}
          position={[MAP_W / 2 - 0.5, 1.4, MAP_H / 2 - 0.5]}
          size={2.2}
          speed={0.25}
          opacity={0.7}
          color="#fff3b0"
        />
      )}
    </>
  );
}
