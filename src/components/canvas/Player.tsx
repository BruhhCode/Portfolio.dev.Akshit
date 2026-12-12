"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore, isLocked } from "@/store/useGameStore";
import { held } from "@/utils/input";
import { Character, type CharacterPose } from "./Character";
import { FACING_YAW, stepPhase } from "./limbs";
import { HOLD_DELAY_MS, STEP_MS, playerWorld } from "./shared";

/** A soft dark ellipse under a character, so they sit on the ground. */
export function BlobShadow() {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.06, 0]} scale={[1, 0.8, 1]}>
      <circleGeometry args={[0.3, 20]} />
      <meshBasicMaterial
        color="#1a3a22"
        transparent
        opacity={0.3}
        depthWrite={false}
      />
    </mesh>
  );
}

export function Player({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const step = useRef({ id: -1, start: 0, done: true });
  const pose = useRef<CharacterPose>({
    yaw: 0,
    phase: 0,
    moving: false,
    idleBob: 0,
  });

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

    const p = pose.current;
    p.yaw = FACING_YAW[s.facing];
    p.moving = s.moving && t < 1 && !reducedMotion;
    p.phase = stepPhase(t, st.id);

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
      <Character id="player" pose={pose} sway={!reducedMotion} />
    </group>
  );
}
