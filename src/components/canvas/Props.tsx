"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { MATS } from "@/data/worldData";
import type { Vec2 } from "@/utils/grid";
import { rand } from "@/utils/pixelArtGenerator";
import { propLayout, tilesWhere, type TreeSpot } from "./layout";
import { OUTLINE, faceted, toon } from "./materials";
import { swayMatrix, swayTilt } from "./sway";

/** One copy: where it goes, its colour, and for tree crowns the trunk foot it leans about. */
export type Part = {
  matrix: THREE.Matrix4;
  color?: string;
  pivot?: { x: number; z: number; phase: number };
};

const tmp = new THREE.Object3D();
export function place(
  x: number,
  y: number,
  z: number,
  sx = 1,
  sy = sx,
  sz = sx,
  rotY = 0,
): THREE.Matrix4 {
  tmp.position.set(x, y, z);
  tmp.rotation.set(0, rotY, 0);
  tmp.scale.set(sx, sy, sz);
  tmp.updateMatrix();
  return tmp.matrix.clone();
}

const TILT = { x: 0, z: 0 };
const SWAYED = new THREE.Matrix4();

/** Many copies of one shape in one draw call, optionally coloured per copy and outlined. */
export function Instanced({
  geometry,
  color = "#ffffff",
  parts,
  outline = true,
  castShadow = true,
  sway = false,
}: {
  geometry: THREE.BufferGeometry;
  color?: string;
  parts: Part[];
  outline?: boolean;
  castShadow?: boolean;
  /** Lean parts that have a pivot in a gentle breeze. */
  sway?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!sway || !mesh) return;
    const t = clock.elapsedTime;
    parts.forEach((p, i) => {
      if (!p.pivot) return;
      swayTilt(t, p.pivot.phase, TILT);
      mesh.setMatrixAt(
        i,
        swayMatrix(p.matrix, p.pivot.x, p.pivot.z, TILT, SWAYED),
      );
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const c = new THREE.Color();
    parts.forEach((p, i) => {
      mesh.setMatrixAt(i, p.matrix);
      if (p.color) mesh.setColorAt(i, c.set(p.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    // Re-run when sway turns off so leaning crowns stand straight again.
  }, [parts, sway]);
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, toon(color), parts.length]}
      castShadow={castShadow}
      receiveShadow
    >
      {outline && (
        <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
      )}
    </instancedMesh>
  );
}

// Shared shapes, unit-sized and scaled per copy.
export const GEO = {
  blob: faceted(new THREE.IcosahedronGeometry(1, 1)),
  cone: faceted(new THREE.ConeGeometry(1, 1, 7)),
  trunk: new THREE.CylinderGeometry(0.1, 0.14, 1, 7),
  box: new THREE.BoxGeometry(1, 1, 1),
  flower: faceted(new THREE.IcosahedronGeometry(1, 0)),
};

const LEAF = ["#3f9a4a", "#4aa852", "#57b65c"];
const LEAF_LIGHT = ["#6cc86a", "#78d070", "#62bf63"];
const PINE = ["#2f7d4a", "#358a50", "#2b7345"];

function treeParts(spots: TreeSpot[]) {
  const trunk: Part[] = [];
  const blobs: Part[] = [];
  const cones: Part[] = [];
  for (const t of spots) {
    const { x, y } = t.at;
    const s = t.scale;
    const pick = (list: string[], seed: number) =>
      list[Math.floor(rand(x, y, seed) * list.length)];
    const pivot = { x, z: y, phase: rand(x, y, 21) * Math.PI * 2 };
    trunk.push({
      matrix: place(x, 0.25 * s, y, s, 0.5 * s, s),
      color: "#8a5a34",
    });
    if (t.kind === "round") {
      blobs.push({
        matrix: place(x, 0.82 * s, y, 0.56 * s, 0.5 * s, 0.56 * s, t.turn),
        color: pick(LEAF, 1),
        pivot,
      });
      blobs.push({
        matrix: place(
          x + 0.12 * s,
          1.18 * s,
          y - 0.06 * s,
          0.44 * s,
          0.4 * s,
          0.44 * s,
          t.turn,
        ),
        color: pick(LEAF_LIGHT, 2),
        pivot,
      });
      blobs.push({
        matrix: place(
          x - 0.06 * s,
          1.48 * s,
          y + 0.04 * s,
          0.28 * s,
          0.26 * s,
          0.28 * s,
          t.turn,
        ),
        color: pick(LEAF_LIGHT, 3),
        pivot,
      });
    } else {
      const c = pick(PINE, 4);
      cones.push({
        matrix: place(x, 0.7 * s, y, 0.62 * s, 0.75 * s, 0.62 * s, t.turn),
        color: c,
        pivot,
      });
      cones.push({
        matrix: place(x, 1.12 * s, y, 0.48 * s, 0.65 * s, 0.48 * s, t.turn),
        color: c,
        pivot,
      });
      cones.push({
        matrix: place(x, 1.5 * s, y, 0.32 * s, 0.55 * s, 0.32 * s, t.turn),
        color: c,
        pivot,
      });
    }
  }
  return { trunk, blobs, cones };
}

function Trees({ sway }: { sway: boolean }) {
  const parts = useMemo(() => {
    const l = propLayout();
    return { town: treeParts(l.trees), border: treeParts(l.border) };
  }, []);
  return (
    <>
      <Instanced geometry={GEO.trunk} parts={parts.town.trunk} />
      <Instanced geometry={GEO.blob} parts={parts.town.blobs} sway={sway} />
      <Instanced geometry={GEO.cone} parts={parts.town.cones} sway={sway} />
      {/* The forest beyond the town: no outlines, no shadows, to save work. */}
      <Instanced
        geometry={GEO.trunk}
        parts={parts.border.trunk}
        outline={false}
        castShadow={false}
      />
      <Instanced
        geometry={GEO.blob}
        parts={parts.border.blobs}
        outline={false}
        castShadow={false}
      />
      <Instanced
        geometry={GEO.cone}
        parts={parts.border.cones}
        outline={false}
        castShadow={false}
      />
    </>
  );
}

/** White picket fences that join up with their neighbours. */
function Fences() {
  const { pickets, rails } = useMemo(() => {
    const pickets: Part[] = [];
    const rails: Part[] = [];
    for (const f of propLayout().fences) {
      const { x, y } = f.at;
      const alongX = f.east || f.west || !(f.north || f.south);
      const alongZ = f.north || f.south;
      for (const o of [-0.33, 0, 0.33]) {
        if (alongX)
          pickets.push({ matrix: place(x + o, 0.24, y, 0.1, 0.48, 0.06) });
        if (alongZ && !(alongX && o === 0))
          pickets.push({ matrix: place(x, 0.24, y + o, 0.06, 0.48, 0.1) });
      }
      for (const h of [0.14, 0.32]) {
        if (f.east)
          rails.push({ matrix: place(x + 0.25, h, y, 0.5, 0.05, 0.04) });
        if (f.west)
          rails.push({ matrix: place(x - 0.25, h, y, 0.5, 0.05, 0.04) });
        if (f.north)
          rails.push({ matrix: place(x, h, y - 0.25, 0.04, 0.05, 0.5) });
        if (f.south)
          rails.push({ matrix: place(x, h, y + 0.25, 0.04, 0.05, 0.5) });
      }
    }
    return { pickets, rails };
  }, []);
  return (
    <>
      <Instanced geometry={GEO.box} color="#fbfbf4" parts={pickets} />
      <Instanced
        geometry={GEO.box}
        color="#fbfbf4"
        parts={rails}
        outline={false}
      />
    </>
  );
}

const BLOSSOM = ["#ff6b6b", "#ffffff", "#ffd84d", "#ff9ecf"];

function Flowers() {
  const parts = useMemo(() => {
    const out: Part[] = [];
    for (const { x, y } of propLayout().flowers)
      for (let i = 0; i < 5; i++) {
        const px = x + (rand(x, y, i) - 0.5) * 0.75;
        const pz = y + (rand(x, y, i + 7) - 0.5) * 0.75;
        out.push({
          matrix: place(px, 0.08, pz, 0.075),
          color: BLOSSOM[Math.floor(rand(x, y, i + 3) * BLOSSOM.length)],
        });
      }
    return out;
  }, []);
  return (
    <Instanced
      geometry={GEO.flower}
      parts={parts}
      outline={false}
      castShadow={false}
    />
  );
}

/** A plank board with a little pixel arrow: the town's signposts. */
function makeBoardTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 16;
  c.height = 10;
  const g = c.getContext("2d")!;
  g.fillStyle = "#c88a4a";
  g.fillRect(0, 0, 16, 10);
  g.fillStyle = "#a96f35";
  g.fillRect(0, 3, 16, 1);
  g.fillRect(0, 7, 16, 1);
  g.fillStyle = "#6b4220";
  [
    [4, 5, 8, 1],
    [3, 4, 2, 3],
  ].forEach(([x, y, w, h]) => g.fillRect(x, y, w, h));
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Signs() {
  const signs = useMemo(() => tilesWhere("s"), []);
  const board = useMemo(() => {
    const map = makeBoardTexture();
    return new THREE.MeshToonMaterial({
      map,
      gradientMap: toon("#fff").gradientMap,
    });
  }, []);
  const boardGeo = useMemo(
    () => new RoundedBoxGeometry(0.72, 0.42, 0.08, 2, 0.03),
    [],
  );
  useEffect(
    () => () => {
      board.map?.dispose();
      board.dispose();
      boardGeo.dispose();
    },
    [board, boardGeo],
  );
  return (
    <>
      {signs.map(({ x, y }) => (
        <group key={`${x},${y}`} position={[x, 0, y]}>
          <mesh
            geometry={GEO.box}
            material={toon("#7a4a24")}
            position={[0, 0.3, 0]}
            scale={[0.1, 0.6, 0.1]}
            castShadow
          >
            <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
          </mesh>
          <mesh
            geometry={boardGeo}
            material={board}
            position={[0, 0.62, 0.02]}
            castShadow
          >
            <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function Mailbox() {
  const [at] = useMemo(() => tilesWhere("m"), []);
  const body = useMemo(
    () => new RoundedBoxGeometry(0.34, 0.3, 0.5, 3, 0.1),
    [],
  );
  useEffect(() => () => body.dispose(), [body]);
  if (!at) return null;
  return (
    <group position={[at.x, 0, at.y]}>
      <mesh
        geometry={GEO.box}
        material={toon("#7a4a24")}
        position={[0, 0.27, 0]}
        scale={[0.09, 0.54, 0.09]}
        castShadow
      >
        <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
      </mesh>
      <mesh
        geometry={body}
        material={toon("#3f68b0")}
        position={[0, 0.66, 0]}
        castShadow
      >
        <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
      </mesh>
      <mesh
        geometry={GEO.box}
        material={toon("#e0473a")}
        position={[0.2, 0.78, -0.08]}
        scale={[0.03, 0.22, 0.1]}
      >
        <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
      </mesh>
    </group>
  );
}

function PostBox() {
  const [at] = useMemo(() => tilesWhere("p"), []);
  if (!at) return null;
  return (
    <group position={[at.x, 0, at.y]}>
      <mesh material={toon("#d9412f")} position={[0, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.28, 0.76, 16]} />
        <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
      </mesh>
      <mesh material={toon("#d9412f")} position={[0, 0.76, 0]} castShadow>
        <sphereGeometry args={[0.26, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
      </mesh>
      <mesh material={toon("#2a1d1a")} position={[0, 0.6, 0.265]}>
        <boxGeometry args={[0.24, 0.05, 0.02]} />
      </mesh>
      <mesh material={toon("#f4e6c8")} position={[0, 0.4, 0.27]}>
        <boxGeometry args={[0.16, 0.12, 0.02]} />
      </mesh>
    </group>
  );
}

/** The glowing orb pedestal on the gym mat: step on it to see the projects. */
function OrbPedestal({ at, animate }: { at: Vec2; animate: boolean }) {
  const orb = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!animate) return;
    const t = clock.elapsedTime;
    if (orb.current) {
      orb.current.position.y = 1.3 + Math.sin(t * 2) * 0.06;
      orb.current.rotation.y = t * 0.8;
    }
    const m = halo.current?.material as THREE.MeshBasicMaterial | undefined;
    if (m) m.opacity = 0.45 + Math.sin(t * 2.6) * 0.15;
  });
  return (
    <group position={[at.x, 0, at.y]}>
      <mesh
        material={toon("#c9c3b5")}
        position={[0, 0.07, 0]}
        receiveShadow
        castShadow
      >
        <cylinderGeometry args={[0.44, 0.48, 0.14, 6]} />
        <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
      </mesh>
      <mesh material={toon("#f2c14e")} position={[0, 0.145, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.02, 6]} />
      </mesh>
      <mesh ref={halo} rotation-x={-Math.PI / 2} position={[0, 0.16, 0]}>
        <ringGeometry args={[0.36, 0.6, 32]} />
        <meshBasicMaterial
          color="#ffe38a"
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <group ref={orb} position={[0, 1.3, 0]}>
        <mesh>
          <icosahedronGeometry args={[0.15, 2]} />
          <meshBasicMaterial color="#fff2b8" />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.26, 2]} />
          <meshBasicMaterial
            color="#ffd45e"
            transparent
            opacity={0.35}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}

/** Everything that stands on the grass, except buildings and people. */
export function Props({
  reducedMotion,
  sway,
}: {
  reducedMotion: boolean;
  sway: boolean;
}) {
  return (
    <>
      <Trees sway={sway} />
      <Fences />
      <Flowers />
      <Signs />
      <Mailbox />
      <PostBox />
      {MATS.filter((m) => m.enter !== "cave").map(({ at }) => (
        <OrbPedestal key={`${at.x},${at.y}`} at={at} animate={!reducedMotion} />
      ))}
    </>
  );
}
