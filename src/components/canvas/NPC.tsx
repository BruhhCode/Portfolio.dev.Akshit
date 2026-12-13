"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import * as THREE from "three";
import { NPCS, BUILDINGS, type Npc } from "@/data/worldData";
import { useGameStore, isLocked, thingAt } from "@/store/useGameStore";
import { ahead, type Vec2 } from "@/utils/grid";
import { LEADER_AT } from "@/data/interiors";
import { makeBubbleTexture } from "@/utils/pixelArtGenerator";
import { Character, type CharacterPose } from "./Character";
import { FACING_YAW, stepPhase } from "./limbs";
import { BlobShadow } from "./Player";

/** How long a townsperson takes to step one tile: a stroll, slower than the player. */
const NPC_STEP_MS = 420;

/** A townsperson: walks between tiles like the player, limbs swinging, and faces whoever talks. */
function Person({ npc, reducedMotion }: { npc: Npc; reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const step = useRef({ id: 0, start: 0 });
  const pose = useRef<CharacterPose>({
    yaw: FACING_YAW[npc.facing],
    phase: 0,
    moving: false,
    idleBob: npc.at.x * 1.7,
  });
  useFrame(() => {
    const s = useGameStore.getState();
    const me = s.npcs[npc.id];
    const now = performance.now();
    if (me.stepId !== step.current.id) {
      step.current.id = me.stepId;
      step.current.start = now;
    }
    const t = Math.min(1, (now - step.current.start) / NPC_STEP_MS);
    const x = me.prev.x + (me.pos.x - me.prev.x) * t;
    const z = me.prev.y + (me.pos.y - me.prev.y) * t;
    group.current?.position.set(x, 0, z);
    const p = pose.current;
    p.yaw = FACING_YAW[s.npcFacing[npc.id]];
    p.moving = t < 1 && !reducedMotion;
    p.phase = stepPhase(t, me.stepId);
  });
  return (
    <group ref={group} position={[npc.at.x, 0, npc.at.y]}>
      <BlobShadow />
      <Character id={npc.id} pose={pose} sway={!reducedMotion} />
    </group>
  );
}

/** The Gym Leader: stands behind the stands in the Project Gym, facing the door. */
export function Leader({ reducedMotion }: { reducedMotion: boolean }) {
  const pose = useRef<CharacterPose>({
    yaw: FACING_YAW.down,
    phase: 0,
    moving: false,
    idleBob: 0.4,
  });
  return (
    <group position={[LEADER_AT.x, 0, LEADER_AT.y]}>
      <BlobShadow />
      <Character id="leader" pose={pose} sway={!reducedMotion} />
    </group>
  );
}

/** Heights above the ground where the "!" floats for each kind of thing. */
function hintHeight(
  { x, y }: Vec2,
  kind:
    "npc" | "creature" | "buddy" | "thing" | "object" | "crystal" | "leader",
): number {
  if (kind === "npc" || kind === "leader") return 1.95;
  if (kind === "crystal") return 1.7;
  if (kind === "creature" || kind === "buddy") return 1.15;
  // Room furniture carries a name sign; the bubble sits above it.
  if (kind === "object") return 2.15;
  const b = BUILDINGS.find((b) => b.door.x === x && b.door.y === y);
  if (b) return 1.55;
  return 1.25;
}

/** A "!" bubble over whatever the player is facing and can use. Always faces the camera. */
export function InteractHint({ reducedMotion }: { reducedMotion: boolean }) {
  const texture = useMemo(() => makeBubbleTexture(), []);
  const material = useMemo(
    () => new THREE.MeshBasicMaterial({ map: texture, alphaTest: 0.5 }),
    [texture],
  );
  const group = useRef<THREE.Group>(null);

  useEffect(
    () => () => {
      texture.dispose();
      material.dispose();
    },
    [texture, material],
  );

  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    const s = useGameStore.getState();
    const target = ahead(s.pos, s.facing);
    const hit = s.moving || isLocked(s) ? undefined : thingAt(s, target);
    g.visible = hit !== undefined;
    if (!hit) return;
    const bob = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 5) * 0.05;
    g.position.set(target.x, hintHeight(target, hit.kind) + bob, target.y);
  });

  return (
    <group ref={group} visible={false}>
      <Billboard>
        <mesh material={material}>
          <planeGeometry args={[0.42, 0.49]} />
        </mesh>
      </Billboard>
    </group>
  );
}

export function NPCs({ reducedMotion }: { reducedMotion: boolean }) {
  // Each townsperson takes a step every couple of seconds, out of step with the others.
  useEffect(() => {
    if (reducedMotion) return;
    const timers = NPCS.map((n, i) =>
      setInterval(() => useGameStore.getState().npcTick(n.id), 1900 + i * 530),
    );
    return () => timers.forEach(clearInterval);
  }, [reducedMotion]);
  return (
    <>
      {NPCS.map((n) => (
        <Person key={n.id} npc={n} reducedMotion={reducedMotion} />
      ))}
    </>
  );
}
