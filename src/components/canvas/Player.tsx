"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore, isLocked } from "@/store/useGameStore";
import { makeCharacterFrames, CHAR_H, CHAR_W } from "@/utils/pixelArtGenerator";
import { held } from "@/utils/input";
import {
  HOLD_DELAY_MS,
  SPRITE_TILT,
  STEP_MS,
  playerWorld,
  spriteGeometry,
  spriteMaterial,
} from "./shared";

const W = CHAR_W / 16;
const H = CHAR_H / 16;

/** A soft dark ellipse under a character. */
export function BlobShadow() {
  return (
    <mesh
      rotation-x={-Math.PI / 2}
      position={[0, 0.015, 0.05]}
      scale={[1, 0.6, 1]}
    >
      <circleGeometry args={[0.34, 16]} />
      <meshBasicMaterial
        color="#1a3a22"
        transparent
        opacity={0.28}
        depthWrite={false}
      />
    </mesh>
  );
}

export function Player({ reducedMotion }: { reducedMotion: boolean }) {
  const frames = useMemo(() => makeCharacterFrames("player"), []);
  const material = useMemo(() => spriteMaterial(frames.down[0]), [frames]);
  const group = useRef<THREE.Group>(null);
  const sprite = useRef<THREE.Mesh>(null);
  const step = useRef({ id: -1, start: 0, done: true });

  useEffect(
    () => () => {
      Object.values(frames).forEach((f) => f.forEach((t) => t.dispose()));
      material.dispose();
    },
    [frames, material],
  );

  useFrame(() => {
    const s = useGameStore.getState();
    const now = performance.now();
    const st = step.current;

    if (s.stepId !== st.id) {
      st.id = s.stepId;
      st.start = now;
      st.done = !s.moving;
    }

    const duration = reducedMotion ? 70 : STEP_MS;
    const t = s.moving ? Math.min(1, (now - st.start) / duration) : 1;
    const x = s.prev.x + (s.pos.x - s.prev.x) * t;
    const z = s.prev.y + (s.pos.y - s.prev.y) * t;

    if (group.current) group.current.position.set(x, 0, z);
    playerWorld.set(x, 0, z);

    // Two-frame walk: a step pose for most of the move, then the standing pose.
    const walking = s.moving && t < 0.75;
    const pose = walking ? (st.id % 2 ? 1 : 2) : 0;
    const map = frames[s.facing][pose];
    const mat = sprite.current?.material as THREE.MeshBasicMaterial | undefined;
    if (mat && mat.map !== map) mat.map = map;

    if (s.moving && t >= 1 && !st.done) {
      st.done = true;
      s.finishStep();
    }

    // Holding a direction keeps walking.
    const after = useGameStore.getState();
    if (
      held.dir &&
      !after.moving &&
      !isLocked(after) &&
      now - held.since > HOLD_DELAY_MS
    )
      after.tryMove(held.dir);
  });

  return (
    <group ref={group}>
      <BlobShadow />
      <mesh
        ref={sprite}
        geometry={spriteGeometry(W, H)}
        material={material}
        rotation-x={SPRITE_TILT}
        position={[0, 0, 0.12]}
      />
    </group>
  );
}
