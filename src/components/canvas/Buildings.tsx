"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BUILDINGS, MATS, type Building } from "@/data/worldData";
import { makeRoofTexture, makeWallTexture } from "@/utils/pixelArtGenerator";
import { ROOFS } from "@/utils/palette";

const OVERHANG = 0.18;

function House({ b }: { b: Building }) {
  const left = b.x - 0.5;
  const back = b.y - 0.5;
  const front = b.y + b.d - 0.5;
  const cx = left + b.w / 2;
  const ridgeZ = back + b.d / 2;
  const rise = Math.min(b.d * 0.3, 0.85);
  const run = b.d / 2 + OVERHANG;
  const slope = Math.hypot(run, rise);
  const angle = Math.atan2(rise, run);

  const parts = useMemo(() => {
    const wall = makeWallTexture(b);
    const roof = makeRoofTexture(b.roof, b.w + OVERHANG * 2, slope);
    return {
      wall: new THREE.MeshBasicMaterial({ map: wall }),
      roofFront: new THREE.MeshBasicMaterial({ map: roof }),
      // The far slope is in shade.
      roofBack: new THREE.MeshBasicMaterial({ map: roof, color: "#b8b8c8" }),
      body: new THREE.MeshBasicMaterial({
        color: ROOFS[b.roof].dark,
        side: THREE.DoubleSide,
      }),
      textures: [wall, roof],
    };
  }, [b, slope]);

  useEffect(
    () => () => {
      parts.textures.forEach((t) => t.dispose());
      [parts.wall, parts.roofFront, parts.roofBack, parts.body].forEach((m) =>
        m.dispose(),
      );
    },
    [parts],
  );

  return (
    <group>
      {/* Body behind the facade, so the sides read as solid. */}
      <mesh material={parts.body} position={[cx, b.h / 2, back + b.d / 2]}>
        <boxGeometry args={[b.w - 0.02, b.h, b.d - 0.02]} />
      </mesh>
      <mesh material={parts.wall} position={[cx, b.h / 2, front + 0.001]}>
        <planeGeometry args={[b.w, b.h]} />
      </mesh>
      {/* Gable ends fill the triangles between the slopes. */}
      {[left + 0.001, left + b.w - 0.001].map((x) => (
        <mesh
          key={x}
          material={parts.body}
          position={[x, b.h, ridgeZ]}
          rotation-y={Math.PI / 2}
        >
          <shapeGeometry
            args={[
              new THREE.Shape([
                new THREE.Vector2(-b.d / 2, 0),
                new THREE.Vector2(b.d / 2, 0),
                new THREE.Vector2(0, rise),
              ]),
            ]}
          />
        </mesh>
      ))}
      <mesh
        material={parts.roofFront}
        position={[cx, b.h + rise / 2, ridgeZ + run / 2]}
        rotation-x={-(Math.PI / 2 - angle)}
      >
        <planeGeometry args={[b.w + OVERHANG * 2, slope]} />
      </mesh>
      <mesh
        material={parts.roofBack}
        position={[cx, b.h + rise / 2, ridgeZ - run / 2]}
        rotation-x={-(Math.PI / 2 + angle)}
        rotation-z={Math.PI}
      >
        <planeGeometry args={[b.w + OVERHANG * 2, slope]} />
      </mesh>
    </group>
  );
}

/** A soft glow on the Project Gym's mat, so the entrance invites a step. */
function MatGlow({ animate }: { animate: boolean }) {
  const material = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(({ clock }) => {
    if (material.current)
      material.current.opacity = animate
        ? 0.22 + Math.sin(clock.elapsedTime * 3) * 0.14
        : 0.28;
  });
  return (
    <>
      {MATS.map((m) => (
        <mesh
          key={`${m.at.x},${m.at.y}`}
          position={[m.at.x, 0.02, m.at.y]}
          rotation-x={-Math.PI / 2}
        >
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            ref={material}
            color="#ffc06a"
            transparent
            opacity={0.3}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </>
  );
}

export function Buildings({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <>
      {BUILDINGS.map((b) => (
        <House key={b.id} b={b} />
      ))}
      <MatGlow animate={!reducedMotion} />
    </>
  );
}
