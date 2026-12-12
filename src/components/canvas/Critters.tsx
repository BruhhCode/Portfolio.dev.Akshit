"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import { BUILDINGS, MAP_H, MAP_W } from "@/data/worldData";
import { useGameStore } from "@/store/useGameStore";
import { birdShouldFlee, butterflyPath } from "@/utils/critters";
import { rand } from "@/utils/pixelArtGenerator";
import { chimneyTop } from "./buildingLayout";
import { propLayout, tilesWhere } from "./layout";
import { OUTLINE, toon } from "./materials";
import type { Tier } from "./quality";
import { playerWorld } from "./shared";

const WING_COLORS = ["#ffd84d", "#ff9ecf", "#ffffff", "#8fd3ff"];

/** Butterflies looping over the flower beds, wings flapping. Two wings per butterfly. */
function Butterflies() {
  const homes = useMemo(
    () => propLayout().flowers.filter(({ x, y }) => rand(x, y, 91) > 0.6),
    [],
  );
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.24, 0.18);
    g.translate(0.12, 0, 0); // hinge at the body
    return g;
  }, []);
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
    [],
  );
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const c = new THREE.Color();
    homes.forEach(({ x, y }, i) => {
      c.set(WING_COLORS[Math.floor(rand(x, y, 92) * WING_COLORS.length)]);
      mesh.setColorAt(i * 2, c);
      mesh.setColorAt(i * 2 + 1, c);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [homes]);

  const o = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    homes.forEach((home, i) => {
      const seed = i * 1.7;
      const p = butterflyPath(t, seed, home);
      const ahead = butterflyPath(t + 0.05, seed, home);
      const heading = Math.atan2(ahead.x - p.x, ahead.z - p.z);
      const flap = 0.2 + Math.abs(Math.sin(t * 14 + seed)) * 1.1;
      for (const side of [0, 1]) {
        o.position.set(p.x, p.y, p.z);
        o.rotation.set(0, heading + (side ? Math.PI : 0), 0);
        o.rotateZ(side ? -flap : flap);
        o.rotateX(-Math.PI / 2);
        o.updateMatrix();
        mesh.setMatrixAt(i * 2 + side, o.matrix);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={ref}
      args={[geo, mat, homes.length * 2]}
      frustumCulled={false}
    />
  );
}

type BirdState = { flee: number; hop: number; turn: number };

/** Little birds pecking on the grass. They fly off when the player comes close, then come back. */
function Birds({ animate }: { animate: boolean }) {
  const homes = useMemo(
    () =>
      tilesWhere(".")
        .filter(({ x, y }) => rand(x, y, 97) > 0.93)
        .slice(0, 6),
    [],
  );
  const groups = useRef<(THREE.Group | null)[]>([]);
  const state = useRef<BirdState[]>(
    homes.map(() => ({ flee: -1, hop: 0, turn: 0 })),
  );

  useFrame(({ clock }, dt) => {
    if (!animate) return;
    const t = clock.elapsedTime;
    const player = {
      x: Math.round(playerWorld.x),
      y: Math.round(playerWorld.z),
    };
    homes.forEach((home, i) => {
      const g = groups.current[i];
      const s = state.current[i];
      if (!g) return;
      if (s.flee < 0 && birdShouldFlee(home, player)) s.flee = 0;
      if (s.flee >= 0) {
        // Fly up and away for 3 s, then wait off screen, land again after 6 s.
        s.flee += dt;
        const k = Math.min(s.flee / 3, 1);
        const away = Math.atan2(home.x - player.x || 1, home.y - player.y || 1);
        g.position.set(
          home.x + Math.sin(away) * k * 6,
          k * 5 + Math.sin(s.flee * 30) * 0.03,
          home.y + Math.cos(away) * k * 6,
        );
        g.rotation.y = away;
        g.visible = k < 1;
        if (s.flee > 6 && !birdShouldFlee(home, player)) {
          s.flee = -1;
          g.visible = true;
        }
        return;
      }
      // Peck and hop about.
      s.hop = Math.max(0, Math.sin(t * 3 + i * 2));
      if (rand(i, Math.floor(t * 0.7), 5) > 0.7) s.turn += dt * 3;
      g.position.set(home.x, s.hop * 0.06, home.y);
      g.rotation.y = s.turn + i;
      g.children[0].rotation.x = Math.sin(t * 6 + i) > 0.6 ? 0.5 : 0;
    });
  });

  return (
    <>
      {homes.map(({ x, y }, i) => (
        <group
          key={`${x},${y}`}
          ref={(el) => {
            groups.current[i] = el;
          }}
          position={[x, 0, y]}
          scale={1.6}
        >
          {/* Head and beak tip forward together when pecking. */}
          <group position={[0, 0.13, 0.06]}>
            <mesh material={toon("#7a5a44")}>
              <sphereGeometry args={[0.055, 8, 6]} />
              <Outlines thickness={2} color={OUTLINE.color} />
            </mesh>
            <mesh
              material={toon("#f2a33a")}
              position={[0, -0.01, 0.06]}
              rotation-x={Math.PI / 2}
            >
              <coneGeometry args={[0.018, 0.05, 4]} />
            </mesh>
          </group>
          <mesh
            material={toon("#9a7458")}
            position={[0, 0.08, 0]}
            scale={[1, 0.85, 1.3]}
          >
            <sphereGeometry args={[0.07, 8, 6]} />
            <Outlines thickness={2} color={OUTLINE.color} />
          </mesh>
        </group>
      ))}
    </>
  );
}

/** Soft cloud shadows drifting across the town. */
function CloudShadows() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    g.filter = "blur(14px)";
    g.fillStyle = "#000";
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.ellipse(
        30 + rand(i, 1, 1) * 196,
        30 + rand(i, 2, 2) * 196,
        28 + rand(i, 3, 3) * 26,
        18 + rand(i, 4, 4) * 14,
        rand(i, 5, 5) * 3,
        0,
        Math.PI * 2,
      );
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }, []);
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
        color: "#0b1e33",
      }),
    [tex],
  );
  useEffect(
    () => () => {
      tex.dispose();
      mat.dispose();
    },
    [tex, mat],
  );
  const mesh = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    const m = mesh.current?.material as THREE.MeshBasicMaterial | undefined;
    if (m?.map) {
      m.map.offset.x += dt * 0.006;
      m.map.offset.y += dt * 0.003;
    }
  });
  return (
    <mesh
      ref={mesh}
      material={mat}
      rotation-x={-Math.PI / 2}
      position={[MAP_W / 2 - 0.5, 0.075, MAP_H / 2 - 0.5]}
      renderOrder={1}
    >
      <planeGeometry args={[MAP_W + 12, MAP_H + 12]} />
    </mesh>
  );
}

/** Puffs of smoke curling up from the house chimney. */
function ChimneySmoke() {
  const house = BUILDINGS.find((b) => b.id === "house");
  const top = house ? chimneyTop(house) : null;
  const puffs = useRef<(THREE.Mesh | null)[]>([]);
  const mats = useMemo(
    () =>
      [0, 1, 2, 3].map(
        () =>
          new THREE.MeshBasicMaterial({
            color: "#f4f1ea",
            transparent: true,
            depthWrite: false,
          }),
      ),
    [],
  );
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);
  useFrame(({ clock }) => {
    if (!top) return;
    const t = clock.elapsedTime;
    puffs.current.forEach((p, i) => {
      if (!p) return;
      const k = (t * 0.35 + i / 4) % 1;
      p.position.set(
        top.x + Math.sin(k * 5 + i) * 0.12 + k * 0.4,
        top.y + k * 1.6,
        top.z,
      );
      p.scale.setScalar(0.12 + k * 0.28);
      mats[i].opacity = 0.75 * (1 - k);
    });
  });
  if (!top) return null;
  return (
    <>
      {mats.map((m, i) => (
        <mesh
          key={i}
          ref={(el) => {
            puffs.current[i] = el;
          }}
          material={m}
        >
          <icosahedronGeometry args={[1, 1]} />
        </mesh>
      ))}
    </>
  );
}

/** Little dust clouds kicked up at the player's feet on each step. */
function Dust() {
  const puffs = useRef<(THREE.Mesh | null)[]>([]);
  const mats = useMemo(
    () =>
      [0, 1, 2].map(
        () =>
          new THREE.MeshBasicMaterial({
            color: "#efe2c0",
            transparent: true,
            opacity: 0,
            depthWrite: false,
          }),
      ),
    [],
  );
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);
  const last = useRef({ id: -1, at: 0, x: 0, z: 0 });
  useFrame(({ clock }) => {
    const s = useGameStore.getState();
    const t = clock.elapsedTime;
    const l = last.current;
    if (s.moving && s.stepId !== l.id) {
      l.id = s.stepId;
      l.at = t;
      l.x = s.prev.x;
      l.z = s.prev.y;
    }
    const k = (t - l.at) / 0.45;
    puffs.current.forEach((p, i) => {
      if (!p) return;
      const a = (i / 3) * Math.PI * 2 + l.id;
      p.position.set(
        l.x + Math.cos(a) * (0.1 + k * 0.18),
        0.06 + k * 0.12,
        l.z + Math.sin(a) * (0.1 + k * 0.18),
      );
      p.scale.setScalar(0.05 + k * 0.06);
      mats[i].opacity = k < 1 ? 0.7 * (1 - k) : 0;
    });
  });
  return (
    <>
      {mats.map((m, i) => (
        <mesh
          key={i}
          ref={(el) => {
            puffs.current[i] = el;
          }}
          material={m}
        >
          <icosahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </>
  );
}

/** The town's moving life. Reduced motion keeps only the birds, sitting still. */
export function Critters({
  tier,
  reducedMotion,
}: {
  tier: Tier;
  reducedMotion: boolean;
}) {
  return (
    <>
      <Birds animate={!reducedMotion} />
      {!reducedMotion && (
        <>
          <ChimneySmoke />
          <Dust />
          {tier.level === "high" && (
            <>
              <Butterflies />
              <CloudShadows />
            </>
          )}
        </>
      )}
    </>
  );
}
