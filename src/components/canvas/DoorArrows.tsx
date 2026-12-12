"use client";

import { useEffect, useMemo, useRef } from "react";
import { Billboard } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BUILDINGS } from "@/data/worldData";
import { useGameStore, isLocked } from "@/store/useGameStore";
import { ahead, sameTile } from "@/utils/grid";
import { facade } from "./buildingLayout";

const INSET = 0.12;

/** A chunky downward arrow drawn on a small canvas: yellow with an ink outline. */
function makeArrowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 16;
  const g = c.getContext("2d")!;
  const rows = [
    "....######....",
    "....#oooo#....",
    "....#oooo#....",
    "....#oooo#....",
    "#####oooo#####",
    "#oooooooooooo#",
    ".#oooooooooo#.",
    "..#oooooooo#..",
    "...#oooooo#...",
    "....#oooo#....",
    ".....#oo#.....",
    "......##......",
  ];
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch === ".") return;
      g.fillStyle = ch === "#" ? "#1d2233" : "#ffd23f";
      g.fillRect(x + 1, y + 2, 1, 1);
    }),
  );
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Bouncing arrows over every door, so first-time visitors know the buildings can be entered. */
export function DoorArrows({ reducedMotion }: { reducedMotion: boolean }) {
  const texture = useMemo(() => makeArrowTexture(), []);
  const material = useMemo(
    () => new THREE.MeshBasicMaterial({ map: texture, alphaTest: 0.5 }),
    [texture],
  );
  const spots = useMemo(
    () =>
      BUILDINGS.map((b) => {
        const f = facade(b);
        const front = b.y + b.d / 2 - 0.5 + (b.d - INSET) / 2;
        return {
          door: b.door,
          x: b.door.x,
          y: f.board.y + 0.75,
          z: front + 0.3,
        };
      }),
    [],
  );
  const refs = useRef<(THREE.Group | null)[]>([]);

  useEffect(
    () => () => {
      texture.dispose();
      material.dispose();
    },
    [texture, material],
  );

  useFrame(({ clock }) => {
    const s = useGameStore.getState();
    const target = ahead(s.pos, s.facing);
    const bob = reducedMotion
      ? 0
      : Math.abs(Math.sin(clock.elapsedTime * 3)) * 0.18;
    spots.forEach((p, i) => {
      const g = refs.current[i];
      if (!g) return;
      // The "!" bubble takes over once the player is facing this door.
      g.visible = s.started && !isLocked(s) && !sameTile(target, p.door);
      g.position.set(p.x, p.y + bob, p.z);
    });
  });

  return (
    <>
      {spots.map((p, i) => (
        <group
          key={`${p.x}-${p.z}`}
          ref={(g) => {
            refs.current[i] = g;
          }}
        >
          <Billboard>
            <mesh material={material}>
              <planeGeometry args={[0.45, 0.45]} />
            </mesh>
          </Billboard>
        </group>
      ))}
    </>
  );
}
