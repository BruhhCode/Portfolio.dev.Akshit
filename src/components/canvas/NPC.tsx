"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import * as THREE from "three";
import { INTERACTABLES, NPCS, BUILDINGS, type Npc } from "@/data/worldData";
import { useGameStore, isLocked } from "@/store/useGameStore";
import { ahead, sameTile } from "@/utils/grid";
import { makeBubbleTexture } from "@/utils/pixelArtGenerator";
import { Chibi, type ChibiPose } from "./Chibi";
import { FACING_YAW } from "./limbs";
import { BlobShadow } from "./Player";

function Person({ npc, reducedMotion }: { npc: Npc; reducedMotion: boolean }) {
  const pose = useRef<ChibiPose>({
    yaw: FACING_YAW[npc.facing],
    phase: 0,
    moving: false,
    idleBob: npc.at.x * 1.7,
  });
  useFrame(() => {
    pose.current.yaw = FACING_YAW[useGameStore.getState().npcFacing[npc.id]];
  });
  return (
    <group position={[npc.at.x, 0, npc.at.y]}>
      <BlobShadow />
      <Chibi id={npc.id} pose={pose} sway={!reducedMotion} />
    </group>
  );
}

/** Heights above the ground where the "!" floats for each kind of thing. */
function hintHeight(x: number, y: number): number {
  if (NPCS.some((n) => n.at.x === x && n.at.y === y)) return 1.95;
  const b = BUILDINGS.find((b) => b.door.x === x && b.door.y === y);
  if (b) return 1.55;
  return 1.25;
}

/** A "!" bubble over whatever the player is facing and can use. Always faces the camera. */
function InteractHint({ reducedMotion }: { reducedMotion: boolean }) {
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
    const usable =
      !s.moving &&
      !isLocked(s) &&
      (NPCS.some((n) => sameTile(n.at, target)) ||
        INTERACTABLES.some((i) => sameTile(i.at, target)));
    g.visible = usable;
    if (!usable) return;
    const bob = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 5) * 0.05;
    g.position.set(target.x, hintHeight(target.x, target.y) + bob, target.y);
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
  return (
    <>
      {NPCS.map((n) => (
        <Person key={n.id} npc={n} reducedMotion={reducedMotion} />
      ))}
      <InteractHint reducedMotion={reducedMotion} />
    </>
  );
}
