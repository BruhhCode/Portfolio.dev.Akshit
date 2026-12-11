"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { INTERACTABLES, NPCS, BUILDINGS, type Npc } from "@/data/worldData";
import { useGameStore, isLocked } from "@/store/useGameStore";
import { ahead, sameTile } from "@/utils/grid";
import {
  CHAR_H,
  CHAR_W,
  makeBubbleTexture,
  makeCharacterFrames,
} from "@/utils/pixelArtGenerator";
import { BlobShadow } from "./Player";
import { SPRITE_TILT, spriteGeometry, spriteMaterial } from "./shared";

const IDLE_MS = 650;

function Person({ npc, reducedMotion }: { npc: Npc; reducedMotion: boolean }) {
  const frames = useMemo(() => makeCharacterFrames(npc.id), [npc.id]);
  const material = useMemo(
    () => spriteMaterial(frames[npc.facing][0]),
    [frames, npc.facing],
  );
  const sprite = useRef<THREE.Mesh>(null);

  useEffect(
    () => () => {
      Object.values(frames).forEach((f) => f.forEach((t) => t.dispose()));
      material.dispose();
    },
    [frames, material],
  );

  useFrame(({ clock }) => {
    const facing = useGameStore.getState().npcFacing[npc.id];
    const beat = reducedMotion
      ? 0
      : Math.floor((clock.elapsedTime * 1000) / IDLE_MS + npc.at.x) % 2;
    const m = sprite.current;
    if (!m) return;
    const mat = m.material as THREE.MeshBasicMaterial;
    const map = frames[facing][0];
    if (mat.map !== map) mat.map = map;
    // Idle: a one-pixel bob, like breathing.
    m.position.y = beat ? 1 / 16 : 0;
  });

  return (
    <group position={[npc.at.x, 0, npc.at.y]}>
      <BlobShadow />
      <mesh
        ref={sprite}
        geometry={spriteGeometry(CHAR_W / 16, CHAR_H / 16)}
        material={material}
        rotation-x={SPRITE_TILT}
        position={[0, 0, 0.12]}
      />
    </group>
  );
}

/** Heights above the ground where the "!" floats for each kind of thing. */
function hintHeight(x: number, y: number): number {
  if (NPCS.some((n) => n.at.x === x && n.at.y === y)) return 1.45;
  const b = BUILDINGS.find((b) => b.door.x === x && b.door.y === y);
  if (b) return 1.25;
  return 1.15;
}

/** A "!" over whatever the player is facing and can use. */
function InteractHint({ reducedMotion }: { reducedMotion: boolean }) {
  const texture = useMemo(() => makeBubbleTexture(), []);
  const material = useMemo(() => spriteMaterial(texture), [texture]);
  const mesh = useRef<THREE.Mesh>(null);

  useEffect(
    () => () => {
      texture.dispose();
      material.dispose();
    },
    [texture, material],
  );

  useFrame(({ clock }) => {
    const m = mesh.current;
    if (!m) return;
    const s = useGameStore.getState();
    const target = ahead(s.pos, s.facing);
    const usable =
      !s.moving &&
      !isLocked(s) &&
      (NPCS.some((n) => sameTile(n.at, target)) ||
        INTERACTABLES.some((i) => sameTile(i.at, target)));
    m.visible = usable;
    if (!usable) return;
    const bob = reducedMotion
      ? 0
      : Math.round(Math.sin(clock.elapsedTime * 5) * 1.5) / 16;
    // Lift along the sprite's lean so the bubble sits above the head on screen.
    const h = hintHeight(target.x, target.y) + bob;
    m.position.set(
      target.x,
      h * Math.cos(SPRITE_TILT),
      target.y + 0.12 + h * Math.sin(SPRITE_TILT),
    );
  });

  return (
    <mesh
      ref={mesh}
      geometry={spriteGeometry(12 / 16, 14 / 16)}
      material={material}
      rotation-x={SPRITE_TILT}
      visible={false}
    />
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
