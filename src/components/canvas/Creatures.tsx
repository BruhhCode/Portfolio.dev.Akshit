"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  CREATURES,
  CREATURE_STEP_MS,
  type Creature,
  type CreatureId,
} from "@/data/creatures";
import { useGameStore } from "@/store/useGameStore";
import { glowMaterial, haloTexture } from "./glow";
import { FACING_YAW, turnToward } from "./limbs";
import { OUTLINE, toon } from "./materials";
import { STEP_MS } from "./shared";

/** A wandering step is a slow amble; a follower keeps pace with you. */
const HOP_MS = 460;
const HOP_H = 0.32;
/** Creatures are modelled small; this sets their size next to people and the tall grass. */
const SIZE = 1.45;

function Line() {
  return <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />;
}

const G = {
  ball: new THREE.SphereGeometry(1, 20, 14),
  eye: new THREE.SphereGeometry(0.035, 8, 6),
  cone: new THREE.ConeGeometry(1, 1, 6),
  stick: new THREE.CylinderGeometry(1, 1, 1, 8),
  ring: new THREE.TorusGeometry(1, 0.18, 6, 16),
  key: new THREE.TorusGeometry(0.05, 0.016, 6, 12),
  wing: new THREE.CircleGeometry(1, 16),
  halo: new THREE.PlaneGeometry(1, 1),
};
const INK = "#1d2233";

/** Two shiny dot eyes at height `y`, `spread` apart, `z` forward. */
function Eyes({ y, z, spread }: { y: number; z: number; spread: number }) {
  return (
    <>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * spread, y, z]}>
          <mesh geometry={G.eye} material={toon(INK)} />
          <mesh
            geometry={G.eye}
            material={toon("#ffffff")}
            position={[0.012, 0.014, 0.025]}
            scale={0.35}
          />
        </group>
      ))}
    </>
  );
}

/** A soft green moss blob with a sprout on top. */
function Mossmop() {
  return (
    <>
      <mesh
        geometry={G.ball}
        material={toon("#5fa043")}
        position={[0, 0.2, 0]}
        scale={[0.27, 0.21, 0.25]}
        castShadow
      >
        <Line />
      </mesh>
      {[
        [-0.15, 0.3, 0.06],
        [0.12, 0.33, -0.08],
        [0.02, 0.12, 0.2],
      ].map(([x, y, z], i) => (
        <mesh
          key={i}
          geometry={G.ball}
          material={toon("#4a8a35")}
          position={[x, y, z]}
          scale={0.05}
        />
      ))}
      <mesh
        geometry={G.stick}
        material={toon("#4a8a35")}
        position={[0, 0.46, 0]}
        scale={[0.015, 0.1, 0.015]}
      />
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          geometry={G.ball}
          material={toon("#8ed16a")}
          position={[s * 0.06, 0.52, 0]}
          rotation-z={s * 0.6}
          scale={[0.07, 0.025, 0.04]}
        >
          <Line />
        </mesh>
      ))}
      <Eyes y={0.24} z={0.22} spread={0.08} />
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          geometry={G.ball}
          material={toon("#3f7a2c")}
          position={[s * 0.12, 0.03, 0.06]}
          scale={[0.07, 0.04, 0.09]}
        />
      ))}
    </>
  );
}

/** A woolly puffball with a dandelion seed head on top. */
function Dandefluff() {
  const wool = toon("#f6f4ee");
  return (
    <>
      {[
        [0, 0.27, 0, 0.2],
        [-0.14, 0.24, -0.05, 0.14],
        [0.14, 0.24, -0.05, 0.14],
        [0, 0.36, -0.08, 0.15],
        [0, 0.22, -0.16, 0.15],
      ].map(([x, y, z, r], i) => (
        <mesh
          key={i}
          geometry={G.ball}
          material={wool}
          position={[x, y, z]}
          scale={r}
          castShadow={i === 0}
        >
          <Line />
        </mesh>
      ))}
      <mesh
        geometry={G.ball}
        material={toon("#4a4752")}
        position={[0, 0.26, 0.15]}
        scale={[0.1, 0.11, 0.08]}
      >
        <Line />
      </mesh>
      <Eyes y={0.29} z={0.22} spread={0.045} />
      {[
        [-0.09, 0.08],
        [0.09, 0.08],
        [-0.09, -0.12],
        [0.09, -0.12],
      ].map(([x, z], i) => (
        <mesh
          key={i}
          geometry={G.stick}
          material={toon("#4a4752")}
          position={[x, 0.06, z]}
          scale={[0.025, 0.12, 0.025]}
        />
      ))}
      <mesh
        geometry={G.stick}
        material={toon("#7fae5a")}
        position={[0, 0.55, -0.05]}
        scale={[0.008, 0.16, 0.008]}
      />
      <mesh
        geometry={G.ball}
        material={toon("#ffffff")}
        position={[0, 0.65, -0.05]}
        scale={0.06}
      >
        <Line />
      </mesh>
    </>
  );
}

/** A brass wind-up bird with a cog collar and a key turning on its back. */
function Cogwhistle({
  keyRef,
}: {
  keyRef: React.RefObject<THREE.Group | null>;
}) {
  const brass = toon("#d9a441");
  return (
    <>
      <mesh
        geometry={G.ball}
        material={brass}
        position={[0, 0.26, 0]}
        scale={[0.17, 0.18, 0.2]}
        castShadow
      >
        <Line />
      </mesh>
      <mesh
        geometry={G.ring}
        material={toon("#a87a2c")}
        position={[0, 0.3, 0.02]}
        rotation-x={Math.PI / 2}
        scale={0.15}
      >
        <Line />
      </mesh>
      <mesh
        geometry={G.cone}
        material={toon("#e07a2f")}
        position={[0, 0.3, 0.22]}
        rotation-x={Math.PI / 2}
        scale={[0.04, 0.08, 0.04]}
      >
        <Line />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          geometry={G.ball}
          material={toon("#b8862f")}
          position={[s * 0.16, 0.26, -0.02]}
          rotation-z={s * 0.4}
          scale={[0.03, 0.09, 0.11]}
        >
          <Line />
        </mesh>
      ))}
      <Eyes y={0.36} z={0.15} spread={0.06} />
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          geometry={G.stick}
          material={toon("#8a5a2c")}
          position={[s * 0.06, 0.05, 0]}
          scale={[0.012, 0.1, 0.012]}
        />
      ))}
      <group ref={keyRef} position={[0, 0.3, -0.21]}>
        <mesh
          geometry={G.stick}
          material={toon("#c9c9d2")}
          rotation-x={Math.PI / 2}
          scale={[0.015, 0.07, 0.015]}
          position={[0, 0, -0.02]}
        />
        {[-1, 1].map((s) => (
          <mesh
            key={s}
            geometry={G.key}
            material={toon("#c9c9d2")}
            position={[s * 0.05, 0, -0.06]}
            rotation-y={Math.PI / 2}
          />
        ))}
      </group>
    </>
  );
}

/** Thistlehog's spines, rows merged into one shape per colour so they draw in two calls. */
function spineGeometry(rows: readonly number[]): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  for (const row of rows)
    for (let k = 0; k < 5; k++) {
      const a = -0.9 + k * 0.45;
      const tilt = 0.5 + row * 0.45;
      q.setFromEuler(new THREE.Euler(-tilt, 0, -a * 0.8));
      m.compose(
        new THREE.Vector3(
          Math.sin(a) * 0.16,
          0.22 + Math.cos(tilt) * 0.12,
          -0.04 - Math.sin(tilt) * 0.12,
        ),
        q,
        new THREE.Vector3(0.045, 0.14, 0.045),
      );
      parts.push(G.cone.clone().applyMatrix4(m));
    }
  return mergeGeometries(parts)!;
}
const SPINES_DARK = spineGeometry([0, 2]);
const SPINES_LIGHT = spineGeometry([1]);

/** A round hedgehog with soft purple thistle spines. */
function Thistlehog() {
  return (
    <>
      <mesh
        geometry={G.ball}
        material={toon("#8a5a3c")}
        position={[0, 0.19, 0]}
        scale={[0.22, 0.17, 0.24]}
        castShadow
      >
        <Line />
      </mesh>
      <mesh geometry={SPINES_DARK} material={toon("#7a4498")} />
      <mesh geometry={SPINES_LIGHT} material={toon("#9a5ab8")} />
      <mesh
        geometry={G.ball}
        material={toon("#e8c49a")}
        position={[0, 0.17, 0.2]}
        scale={[0.1, 0.08, 0.09]}
      >
        <Line />
      </mesh>
      <mesh
        geometry={G.ball}
        material={toon("#e87a8a")}
        position={[0, 0.18, 0.29]}
        scale={0.028}
      />
      <Eyes y={0.22} z={0.24} spread={0.065} />
    </>
  );
}

/** A snail whose shell is a little teapot that puffs steam. */
function Kettlesnail({
  steamRef,
}: {
  steamRef: React.RefObject<THREE.Mesh | null>;
}) {
  const body = toon("#b7c9a6");
  const pot = toon("#3d8f8a");
  return (
    <>
      <mesh
        geometry={G.ball}
        material={body}
        position={[0, 0.08, 0.04]}
        scale={[0.12, 0.08, 0.3]}
        castShadow
      >
        <Line />
      </mesh>
      <mesh
        geometry={G.ball}
        material={body}
        position={[0, 0.16, 0.26]}
        scale={[0.09, 0.09, 0.08]}
      >
        <Line />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.04, 0.3, 0.28]} rotation-z={-s * 0.25}>
          <mesh
            geometry={G.stick}
            material={body}
            position={[0, -0.05, 0]}
            scale={[0.012, 0.1, 0.012]}
          />
          <mesh geometry={G.eye} material={toon(INK)} scale={1.1} />
        </group>
      ))}
      <mesh
        geometry={G.ball}
        material={pot}
        position={[0, 0.27, -0.06]}
        scale={[0.17, 0.15, 0.17]}
        castShadow
      >
        <Line />
      </mesh>
      <mesh
        geometry={G.stick}
        material={toon("#2f7a73")}
        position={[0, 0.42, -0.06]}
        scale={[0.07, 0.03, 0.07]}
      >
        <Line />
      </mesh>
      <mesh
        geometry={G.ball}
        material={toon("#e9cf94")}
        position={[0, 0.47, -0.06]}
        scale={0.03}
      />
      <mesh
        geometry={G.stick}
        material={pot}
        position={[0, 0.33, -0.25]}
        rotation-x={-0.9}
        scale={[0.025, 0.14, 0.025]}
      >
        <Line />
      </mesh>
      <mesh
        geometry={G.ring}
        material={toon("#2f7a73")}
        position={[0.17, 0.28, -0.06]}
        rotation-y={Math.PI / 2}
        scale={0.06}
      />
      <mesh
        ref={steamRef}
        geometry={G.ball}
        material={glowMaterial("#ffffff", 0.55)}
        position={[0, 0.42, -0.34]}
        scale={0}
      />
    </>
  );
}

/** A little moth with lantern wings, floating above the grass. */
function Glimmoth({
  wingsRef,
}: {
  wingsRef: React.RefObject<THREE.Group | null>;
}) {
  return (
    <group position={[0, 0.42, 0]}>
      <mesh
        geometry={G.ball}
        material={toon("#6b5a8e")}
        scale={[0.07, 0.07, 0.13]}
        castShadow
      >
        <Line />
      </mesh>
      <mesh
        geometry={G.ball}
        material={toon("#d8cff0")}
        position={[0, 0.02, 0.12]}
        scale={0.06}
      >
        <Line />
      </mesh>
      <Eyes y={0.03} z={0.16} spread={0.03} />
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          geometry={G.stick}
          material={toon("#6b5a8e")}
          position={[s * 0.03, 0.1, 0.15]}
          rotation={[0.6, 0, -s * 0.4]}
          scale={[0.006, 0.1, 0.006]}
        />
      ))}
      <group ref={wingsRef}>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.05, 0.03, 0]}>
            <mesh
              geometry={G.wing}
              material={toon("#f2c14e")}
              position={[s * 0.13, 0, 0.02]}
              rotation-x={-Math.PI / 2}
              scale={[0.14, 0.11, 1]}
            >
              <Line />
            </mesh>
            <mesh
              geometry={G.wing}
              material={glowMaterial("#ffe08a", 0.6)}
              position={[s * 0.13, 0.01, 0.02]}
              rotation-x={-Math.PI / 2}
              scale={[0.08, 0.06, 1]}
            />
          </group>
        ))}
      </group>
      <mesh
        geometry={G.halo}
        material={halo()}
        position={[0, -0.38, 0]}
        rotation-x={-Math.PI / 2}
        scale={0.9}
      />
    </group>
  );
}

let haloMat: THREE.MeshBasicMaterial | null = null;
/** A soft warm light on the grass under the glimmoth. Shared. */
function halo(): THREE.MeshBasicMaterial {
  if (!haloMat)
    haloMat = new THREE.MeshBasicMaterial({
      map: haloTexture(),
      color: "#ffd77a",
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  return haloMat;
}

/** One creature: tweens between tiles, turns to face where it goes, hops when you say hello. */
function Critter({
  c,
  reducedMotion,
}: {
  c: Creature;
  reducedMotion: boolean;
}) {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const extra = useRef<THREE.Group | null>(null);
  const steam = useRef<THREE.Mesh | null>(null);
  const seen = useRef({
    step: 0,
    stepAt: 0,
    dur: CREATURE_STEP_MS,
    hop: 0,
    hopAt: -Infinity,
  });

  useFrame(({ clock }, dt) => {
    const s = useGameStore.getState();
    const me = s.creatures[c.id];
    const now = performance.now();
    const v = seen.current;
    if (me.stepId !== v.step) {
      v.step = me.stepId;
      v.stepAt = now;
      // Fix the step's length when it starts, so following stopping mid-step can't jerk it back.
      v.dur = reducedMotion ? 70 : me.follow > 0 ? STEP_MS : CREATURE_STEP_MS;
    }
    if (me.hop !== v.hop) {
      v.hop = me.hop;
      v.hopAt = now;
    }
    const t = Math.min(1, (now - v.stepAt) / v.dur);
    const r = root.current;
    const b = body.current;
    if (!r || !b) return;
    r.position.set(
      me.prev.x + (me.pos.x - me.prev.x) * t,
      0,
      me.prev.y + (me.pos.y - me.prev.y) * t,
    );
    r.rotation.y = turnToward(
      r.rotation.y,
      FACING_YAW[me.facing],
      10 * Math.min(dt, 0.1),
    );
    const time = clock.elapsedTime;
    const h = reducedMotion ? 1 : Math.min(1, (now - v.hopAt) / HOP_MS);
    const hop = h < 1 ? Math.sin(Math.PI * h) * HOP_H : 0;
    const walking = t < 1 && !reducedMotion;
    const bounce = walking ? Math.abs(Math.sin(t * Math.PI * 2)) * 0.06 : 0;
    const breathe = reducedMotion ? 0 : Math.sin(time * 2.2 + c.at.x) * 0.015;
    b.position.y = hop + bounce;
    b.scale.set(1 - breathe, 1 + breathe, 1 - breathe);
    if (reducedMotion) return;
    if (c.id === "cogwhistle" && extra.current)
      extra.current.rotation.z = time * 2.5;
    if (c.id === "glimmoth" && extra.current) {
      const flap = Math.sin(time * 14) * 0.5;
      const wings = extra.current.children;
      for (let i = 0; i < wings.length; i++)
        wings[i].rotation.z = (i ? -1 : 1) * flap;
      b.position.y += Math.sin(time * 2.4) * 0.06;
    }
    if (c.id === "kettlesnail" && steam.current) {
      const p = (time * 0.6 + 0.3) % 2;
      const on = p < 1;
      steam.current.scale.setScalar(on ? 0.04 + p * 0.06 : 0);
      steam.current.position.y = 0.42 + (on ? p * 0.18 : 0);
    }
  });

  return (
    <group ref={root} position={[c.at.x, 0, c.at.y]}>
      <group scale={SIZE}>
        <mesh
          rotation-x={-Math.PI / 2}
          position={[0, 0.05, 0]}
          scale={[1, 0.8, 1]}
        >
          <circleGeometry args={[0.22, 16]} />
          <meshBasicMaterial
            color="#1d2233"
            transparent
            opacity={0.22}
            depthWrite={false}
          />
        </mesh>
        <group ref={body}>
          {c.id === "mossmop" && <Mossmop />}
          {c.id === "dandefluff" && <Dandefluff />}
          {c.id === "cogwhistle" && <Cogwhistle keyRef={extra} />}
          {c.id === "thistlehog" && <Thistlehog />}
          {c.id === "kettlesnail" && <Kettlesnail steamRef={steam} />}
          {c.id === "glimmoth" && <Glimmoth wingsRef={extra} />}
        </group>
      </group>
    </group>
  );
}

/** The meadow's creatures. Each wanders on its own timer; reduced motion keeps them still. */
export function Creatures({ reducedMotion }: { reducedMotion: boolean }) {
  useEffect(() => {
    useGameStore.getState().setReducedMotion(reducedMotion);
    if (reducedMotion) return;
    const timers = CREATURES.map((c, i) =>
      setInterval(
        () => useGameStore.getState().creatureTick(c.id as CreatureId),
        1300 + i * 290,
      ),
    );
    return () => timers.forEach(clearInterval);
  }, [reducedMotion]);
  return (
    <>
      {CREATURES.map((c) => (
        <Critter key={c.id} c={c} reducedMotion={reducedMotion} />
      ))}
    </>
  );
}
