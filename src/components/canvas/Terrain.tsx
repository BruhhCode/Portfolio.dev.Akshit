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
import {
  LEVELS,
  POND_MASK_GLSL,
  makePondMask,
  pondBox,
  pondRect,
  type PondBox,
} from "./pondMask";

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
      g.fillStyle =
        ch === "~"
          ? "#3f7d3a"
          : ch === "g"
            ? "#6aae4f"
            : nearWater
              ? "#6cb24c"
              : "#7cc55a";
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

/** A flat square ring: 20 tiles of forest floor around the town, open over the town itself. */
function forestRing(): THREE.ShapeGeometry {
  const ow = MAP_W / 2 + 20;
  const oh = MAP_H / 2 + 20;
  const shape = new THREE.Shape()
    .moveTo(-ow, -oh)
    .lineTo(ow, -oh)
    .lineTo(ow, oh)
    .lineTo(-ow, oh)
    .closePath();
  const iw = MAP_W / 2;
  const ih = MAP_H / 2;
  shape.holes.push(
    new THREE.Path()
      .moveTo(-iw, -ih)
      .lineTo(-iw, ih)
      .lineTo(iw, ih)
      .lineTo(iw, -ih)
      .closePath(),
  );
  return new THREE.ShapeGeometry(shape);
}

type PondMask = { mask: THREE.Texture; rect: THREE.Vector4; box: PondBox };

/** Grass with the pond's shape cut out of it, so the water can sit lower. */
function Ground({ pond }: { pond: PondMask }) {
  const grass = useMemo(() => makeGrassTexture(), []);
  const ring = useMemo(() => forestRing(), []);
  useEffect(() => () => ring.dispose(), [ring]);
  const material = useMemo(() => {
    const m = new THREE.MeshToonMaterial({
      map: grass,
      gradientMap: toon("#fff").gradientMap,
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uPondMask = { value: pond.mask };
      shader.uniforms.uPondRect = { value: pond.rect };
      shader.vertexShader = shader.vertexShader
        .replace("void main() {", "varying vec3 vGroundWorld;\nvoid main() {")
        .replace(
          "#include <project_vertex>",
          "#include <project_vertex>\nvGroundWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;",
        );
      shader.fragmentShader = shader.fragmentShader.replace(
        "void main() {",
        `varying vec3 vGroundWorld;
${POND_MASK_GLSL}
void main() {
  if (pondMaskAt(vGroundWorld) >= ${LEVELS.waterCut.toFixed(2)}) discard;`,
      );
    };
    return m;
  }, [grass, pond]);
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
      {/* Forest floor beyond the town, under the border trees. A ring, so it never covers the
          sunken pond. */}
      <mesh
        geometry={ring}
        material={toon("#3d7a3a")}
        rotation-x={-Math.PI / 2}
        position={[MAP_W / 2 - 0.5, -0.02, MAP_H / 2 - 0.5]}
        receiveShadow
      />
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

const BANK_FRAG = /* glsl */ `
  uniform sampler2D uMask;
  varying vec2 vUv;
  void main() {
    float m = texture2D(uMask, vUv).r;
    if (m < ${LEVELS.bankCut.toFixed(2)}) discard;
    // Lighter at the shore wall, darker under the water.
    // Packed earth, darker deeper in, like a shaded bank.
    vec3 col = mix(vec3(0.55, 0.40, 0.25), vec3(0.36, 0.25, 0.15), smoothstep(${LEVELS.bankCut.toFixed(2)}, ${LEVELS.waterCut.toFixed(2)}, m));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

const WATER_FRAG = /* glsl */ `
  uniform sampler2D uMask;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    float m = texture2D(uMask, vUv).r;
    if (m < ${LEVELS.waterCut.toFixed(2)}) discard;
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

/** The pond, sunk below the grass: an earth bank, then a soft-edged water surface with rings of
 * foam moving toward the shore. */
function Pond({ pond, animate }: { pond: PondMask; animate: boolean }) {
  const { water, bank } = useMemo(
    () => ({
      water: new THREE.ShaderMaterial({
        uniforms: { uMask: { value: pond.mask }, uTime: { value: 0 } },
        vertexShader: WATER_VERT,
        fragmentShader: WATER_FRAG,
      }),
      bank: new THREE.ShaderMaterial({
        uniforms: { uMask: { value: pond.mask } },
        vertexShader: WATER_VERT,
        fragmentShader: BANK_FRAG,
      }),
    }),
    [pond],
  );
  useEffect(
    () => () => {
      water.dispose();
      bank.dispose();
    },
    [water, bank],
  );
  const surface = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const m = surface.current?.material as THREE.ShaderMaterial | undefined;
    if (m && animate) m.uniforms.uTime.value = clock.elapsedTime;
  });

  const { x, y: z, z: w, w: h } = pond.rect;
  const centre = [x + w / 2, 0, z + h / 2] as const;
  return (
    <>
      <mesh
        material={bank}
        rotation-x={-Math.PI / 2}
        position={[centre[0], LEVELS.bank, centre[2]]}
      >
        <planeGeometry args={[w, h]} />
      </mesh>
      <mesh
        ref={surface}
        material={water}
        rotation-x={-Math.PI / 2}
        position={[centre[0], LEVELS.water, centre[2]]}
      >
        <planeGeometry args={[w, h]} />
      </mesh>
    </>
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
  const pond = useMemo<PondMask>(() => {
    const water = propLayout().water;
    const box = pondBox(water);
    return { mask: makePondMask(water, box), rect: pondRect(box), box };
  }, []);
  useEffect(() => () => pond.mask.dispose(), [pond]);
  return (
    <>
      <Ground pond={pond} />
      <Paths />
      <Pond pond={pond} animate={!reducedMotion} />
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
