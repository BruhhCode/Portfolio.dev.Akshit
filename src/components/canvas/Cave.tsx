"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import {
  CAVE_EXIT,
  CAVE_H,
  CAVE_ROWS,
  CAVE_W,
  CRYSTALS,
  type Crystal,
} from "@/data/cave";
import { useGameStore } from "@/store/useGameStore";
import { rand } from "@/utils/pixelArtGenerator";
import { GEO, Instanced, place, type Part } from "./Props";
import { OUTLINE, faceted, toon, toonGradient } from "./materials";
import { glowMaterial } from "./glow";

const ROCK = ["#565a82", "#4c5076", "#62679a"];
const STONE = ["#9a9fb4", "#8a8fa6", "#a8adc2"];
const SHARD = faceted(new THREE.OctahedronGeometry(1, 0));
const FLASH_MS = 1400;
const CRYSTAL_SIZE = 1.6;

/** True once every crystal has rung at least once. */
function allRung(r: Record<string, number>): boolean {
  // A plain loop: this runs every frame for every crystal.
  for (let i = 0; i < CRYSTALS.length; i++)
    if (!(r[CRYSTALS[i].id] > 0)) return false;
  return true;
}

/** Stone floor with darker cracks and a deep-blue pool, 16 px per tile. */
function makeFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = CAVE_W * 16;
  c.height = CAVE_H * 16;
  const g = c.getContext("2d")!;
  for (let y = 0; y < CAVE_H; y++)
    for (let x = 0; x < CAVE_W; x++) {
      const pool = CAVE_ROWS[y][x] === "w";
      g.fillStyle = pool
        ? "#21407f"
        : rand(x, y, 3) > 0.5
          ? "#4b4f76"
          : "#474b70";
      g.fillRect(x * 16, y * 16, 16, 16);
      for (let k = 0; k < 6; k++) {
        const px = Math.floor(rand(x, y, 10 + k) * 15);
        const py = Math.floor(rand(x, y, 20 + k) * 15);
        g.fillStyle = pool
          ? k % 2
            ? "#4b74c8"
            : "#30559e"
          : k % 2
            ? "#383b5c"
            : "#5d628c";
        g.fillRect(x * 16 + px, y * 16 + py, pool ? 3 : 2, 1);
      }
    }
  // A pale lip where the pool meets the floor, so it reads as water from above.
  g.fillStyle = "#8fb4ff";
  for (let y = 0; y < CAVE_H; y++)
    for (let x = 0; x < CAVE_W; x++) {
      if (CAVE_ROWS[y][x] !== "w") continue;
      const dry = (dx: number, dy: number) =>
        CAVE_ROWS[y + dy]?.[x + dx] !== "w";
      if (dry(0, -1)) g.fillRect(x * 16, y * 16, 16, 2);
      if (dry(0, 1)) g.fillRect(x * 16, y * 16 + 14, 16, 2);
      if (dry(-1, 0)) g.fillRect(x * 16, y * 16, 2, 16);
      if (dry(1, 0)) g.fillRect(x * 16 + 14, y * 16, 2, 16);
    }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Rock walls: tall at the back, lower toward the open front so the cave stays visible. */
function rockParts(): { rocks: Part[]; shards: Part[] } {
  const rocks: Part[] = [];
  const shards: Part[] = [];
  const floorNear = (x: number, y: number) =>
    [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].some(([dx, dy]) => {
      const c = CAVE_ROWS[y + dy]?.[x + dx];
      return c === "." || c === "w";
    });
  for (let y = 0; y < CAVE_H; y++)
    for (let x = 0; x < CAVE_W; x++) {
      if (CAVE_ROWS[y][x] !== "#") continue;
      const front = y === CAVE_H - 1;
      const h = front
        ? 0.45
        : y >= CAVE_H - 3
          ? 1.1
          : 1.7 + rand(x, y, 1) * 0.8;
      const w = 0.62 + rand(x, y, 2) * 0.12;
      rocks.push({
        matrix: place(x, h * 0.42, y, w, h * 0.5, w, rand(x, y, 3) * 6),
        color: ROCK[Math.floor(rand(x, y, 4) * ROCK.length)],
      });
      // Little glinting crystals tucked against the walls that face the floor.
      if (!front && floorNear(x, y) && rand(x, y, 5) > 0.72) {
        const s = 0.08 + rand(x, y, 6) * 0.05;
        shards.push({
          matrix: place(
            x + (rand(x, y, 7) - 0.5) * 0.5,
            0.15,
            y + 0.35,
            s,
            s * 2.4,
            s,
          ),
          color: CRYSTALS[Math.floor(rand(x, y, 8) * CRYSTALS.length)].color,
        });
      }
    }
  return { rocks, shards };
}

/** One crystal cluster: four shards, a halo on the floor and its own light. Flashes when rung. */
function CrystalCluster({
  c,
  reducedMotion,
  lights,
}: {
  c: Crystal;
  reducedMotion: boolean;
  /** False on the light tier: no point light, the crystal glows on its own instead. */
  lights: boolean;
}) {
  const mat = useMemo(
    () =>
      new THREE.MeshToonMaterial({
        color: c.color,
        emissive: c.color,
        emissiveIntensity: 0.35,
        gradientMap: toonGradient(),
      }),
    [c.color],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  const group = useRef<THREE.Group>(null);
  const main = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.PointLight>(null);
  const halo = useRef<THREE.Mesh>(null);
  const seen = useRef({ rings: -1, at: -Infinity });

  useFrame(() => {
    const s = useGameStore.getState();
    const rings = s.crystals[c.id];
    const v = seen.current;
    const now = performance.now();
    if (v.rings < 0) v.rings = rings;
    if (rings !== v.rings) {
      v.rings = rings;
      v.at = now;
    }
    const f = Math.max(0, 1 - (now - v.at) / FLASH_MS);
    const base = (allRung(s.crystals) ? 0.7 : 0.35) + (lights ? 0 : 0.3);
    // Every shard shares one material; reach it through a mesh so the render stays pure.
    const m = main.current?.material as THREE.MeshToonMaterial | undefined;
    if (m) m.emissiveIntensity = base + f * 1.1;
    if (light.current) light.current.intensity = 2.2 + base * 2 + f * 6;
    // Under reduced motion the glow only brightens; it doesn't grow.
    if (halo.current)
      halo.current.scale.setScalar(1.5 + (reducedMotion ? 0 : f * 0.9));
    if (group.current) {
      const wobble = reducedMotion ? 0 : f * 0.12 * Math.sin((now - v.at) / 45);
      group.current.scale.setScalar(CRYSTAL_SIZE * (1 + wobble));
    }
  });

  const shards = [
    { x: 0, z: 0, h: 0.62, r: 0.17, tilt: 0 },
    { x: -0.2, z: 0.08, h: 0.42, r: 0.13, tilt: -0.35 },
    { x: 0.2, z: 0.05, h: 0.36, r: 0.12, tilt: 0.4 },
    { x: 0.05, z: 0.22, h: 0.26, r: 0.1, tilt: 0.2 },
  ];
  return (
    <group position={[c.at.x, 0, c.at.y]}>
      <group ref={group} scale={CRYSTAL_SIZE}>
        {shards.map((s, i) => (
          <mesh
            key={i}
            ref={i === 0 ? main : undefined}
            geometry={SHARD}
            material={mat}
            position={[s.x, s.h * 0.9, s.z]}
            rotation={[s.tilt * 0.5, i * 0.7, s.tilt]}
            scale={[s.r, s.h, s.r]}
            castShadow={i === 0}
          >
            {i === 0 && (
              <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
            )}
          </mesh>
        ))}
      </group>
      <mesh
        ref={halo}
        rotation-x={-Math.PI / 2}
        position={[0, 0.02, 0]}
        material={glowMaterial(c.color, 0.55)}
      >
        <planeGeometry args={[1, 1]} />
      </mesh>
      {lights && (
        <pointLight
          ref={light}
          color={c.color}
          intensity={3}
          distance={4.5}
          decay={1.6}
          position={[0, 0.9, 0.35]}
        />
      )}
    </group>
  );
}

/** The pool in the middle of the cave: dark until every crystal has rung, then it glows. */
function PoolGlow({ lights }: { lights: boolean }) {
  const cells = useMemo(() => {
    const out: { x: number; y: number }[] = [];
    CAVE_ROWS.forEach((row, y) =>
      [...row].forEach((ch, x) => ch === "w" && out.push({ x, y })),
    );
    return out;
  }, []);
  const cx = cells.reduce((a, c) => a + c.x, 0) / cells.length;
  const cz = cells.reduce((a, c) => a + c.y, 0) / cells.length;
  const glow = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.PointLight>(null);
  const level = useRef(0);
  useFrame((_, dt) => {
    const on = allRung(useGameStore.getState().crystals);
    level.current = Math.min(
      1,
      Math.max(0, level.current + (on ? dt : -dt) * 0.8),
    );
    const l = level.current;
    if (glow.current) glow.current.visible = l > 0.01;
    if (glow.current)
      (glow.current.material as THREE.MeshBasicMaterial).opacity = 0.7 * l;
    if (light.current) light.current.intensity = 6 * l;
  });
  const mat = useMemo(() => glowMaterial("#7fe8ff", 0.7).clone(), []);
  useEffect(() => () => mat.dispose(), [mat]);
  return (
    <group position={[cx, 0, cz]}>
      <mesh
        ref={glow}
        rotation-x={-Math.PI / 2}
        position={[0, 0.03, 0]}
        material={mat}
      >
        <planeGeometry args={[5.5, 4.5]} />
      </mesh>
      {lights && (
        <pointLight
          ref={light}
          color="#8feaff"
          intensity={0}
          distance={7}
          decay={1.4}
          position={[0, 0.6, 0]}
        />
      )}
    </group>
  );
}

/** Stone steps climbing south out of the cave, with daylight spilling in from above. */
function StairsUp() {
  const { x, y } = CAVE_EXIT;
  return (
    <group position={[x, 0, y]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[0, 0.06 + i * 0.12, -0.3 + i * 0.25]}
          material={toon(i % 2 ? "#8a8fa8" : "#9aa0b8")}
          receiveShadow
        >
          <boxGeometry args={[0.9, 0.12 + i * 0.24, 0.26]} />
        </mesh>
      ))}
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, 0.5, 0.2]}
        material={glowMaterial("#ffe8b0", 0.45)}
      >
        <planeGeometry args={[1.8, 1.8]} />
      </mesh>
    </group>
  );
}

/**
 * The crystal cave under the Wild Meadow: rock walls, a stone floor, five singing crystals.
 * `lights` adds a point light per crystal and one in the pool; the light tier leaves them out.
 */
export function Cave({
  reducedMotion,
  lights,
}: {
  reducedMotion: boolean;
  lights: boolean;
}) {
  const floor = useMemo(() => makeFloorTexture(), []);
  useEffect(() => () => floor.dispose(), [floor]);
  const { rocks, shards } = useMemo(() => rockParts(), []);
  const cx = (CAVE_W - 1) / 2;
  const cz = (CAVE_H - 1) / 2;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[cx, -0.02, cz]}>
        <planeGeometry args={[80, 80]} />
        <meshBasicMaterial color="#0e1020" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[cx, 0, cz]} receiveShadow>
        <planeGeometry args={[CAVE_W, CAVE_H]} />
        <meshToonMaterial map={floor} gradientMap={toonGradient()} />
      </mesh>
      <Instanced geometry={GEO.blob} parts={rocks} />
      <Instanced
        geometry={SHARD}
        parts={shards}
        outline={false}
        castShadow={false}
      />
      {CRYSTALS.map((c) => (
        <CrystalCluster
          key={c.id}
          c={c}
          reducedMotion={reducedMotion}
          lights={lights}
        />
      ))}
      <PoolGlow lights={lights} />
      <StairsUp />
    </group>
  );
}

/**
 * Builds the cave's shaders while the loading card covers the screen, so the first trip down
 * doesn't stall on arrival. The copy sits far off-screen and goes away once you arrive.
 */
export function CavePreload({ lights }: { lights: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const { gl, camera, scene } = useThree();
  useEffect(() => {
    if (ref.current) gl.compile(ref.current, camera, scene);
  }, [gl, camera, scene]);
  return (
    <group ref={ref} position={[1000, 0, 1000]}>
      <Cave reducedMotion lights={lights} />
    </group>
  );
}

/** The stone steps in the meadow: a rim of stones around a dark stairwell with a faint glow. */
export function CaveSteps({ at }: { at: { x: number; y: number } }) {
  const parts = useMemo(() => {
    const rim: Part[] = [];
    // Stones round the back and sides only, so the steps stay in view from the front.
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.9 + (i / 6) * 1.2);
      const s = 0.12 + rand(at.x, i, 1) * 0.04;
      rim.push({
        matrix: place(
          at.x + Math.cos(a) * 0.52,
          s * 0.6,
          at.y + Math.sin(a) * 0.5,
          s * 1.3,
          s,
          s,
          a,
        ),
        color: STONE[i % STONE.length],
      });
    }
    return rim;
  }, [at.x, at.y]);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[at.x, 0.03, at.y]}>
        <circleGeometry args={[0.48, 20]} />
        <meshBasicMaterial color="#141625" />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          rotation-x={-Math.PI / 2}
          position={[at.x, 0.04, at.y - 0.22 + i * 0.2]}
          material={toon(["#9aa0b8", "#6c718c", "#454962"][i])}
        >
          <planeGeometry args={[0.62 - i * 0.08, 0.14]} />
        </mesh>
      ))}
      <Instanced geometry={GEO.blob} parts={parts} />
      <mesh
        rotation-x={-Math.PI / 2}
        position={[at.x, 0.06, at.y + 0.1]}
        material={glowMaterial("#b18cff", 0.35)}
      >
        <planeGeometry args={[1.2, 1.2]} />
      </mesh>
    </group>
  );
}
