"use client";

import { useEffect, useMemo } from "react";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { BUILDINGS, type Building } from "@/data/worldData";
import {
  WALLS,
  makeLabelTexture,
  makeRoofTexture,
} from "@/utils/pixelArtGenerator";
import { ROOFS } from "@/utils/palette";
import { facade } from "./buildingLayout";
import { glowMaterial } from "./glow";
import { OUTLINE, toon } from "./materials";

const OVERHANG = 0.22;
const INSET = 0.12;
const SLAB = 0.12;

const WINDOW = new THREE.MeshToonMaterial({
  color: "#ffe7a3",
  emissive: "#ffc65a",
  emissiveIntensity: 0.6,
});
const GLASS_DOOR = new THREE.MeshToonMaterial({
  color: "#9fd8f8",
  emissive: "#6fb8e8",
  emissiveIntensity: 0.25,
});

function Line() {
  return <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />;
}

/** A rounded toy building: stone base, walls, gable roof with shingles, glowing windows, sign. */
function House({ b }: { b: Building }) {
  const style = WALLS[b.id];
  const roof = ROOFS[b.roof];
  const cx = b.x + b.w / 2 - 0.5;
  const cz = b.y + b.d / 2 - 0.5;
  const bodyW = b.w - INSET;
  const bodyD = b.d - INSET;
  const front = cz + bodyD / 2;
  const rise = Math.min(b.d * 0.34, 0.95);
  const run = bodyD / 2 + OVERHANG;
  const slope = Math.hypot(run, rise);
  const angle = Math.atan2(rise, run);
  const f = facade(b);

  const parts = useMemo(() => {
    const body = new RoundedBoxGeometry(bodyW, b.h, bodyD, 3, 0.1);
    const gable = new THREE.ExtrudeGeometry(
      new THREE.Shape([
        new THREE.Vector2(-bodyD / 2, 0),
        new THREE.Vector2(bodyD / 2, 0),
        new THREE.Vector2(0, rise),
      ]),
      { depth: bodyW, bevelEnabled: false },
    );
    const shingles = makeRoofTexture(b.roof, b.w + OVERHANG * 2, slope);
    const roofMat = new THREE.MeshToonMaterial({
      map: shingles,
      gradientMap: toon("#fff").gradientMap,
    });
    const label = makeLabelTexture(b.label, style.board ?? "#8a5a2e");
    const boardMat = new THREE.MeshToonMaterial({
      map: label,
      gradientMap: toon("#fff").gradientMap,
    });
    return { body, gable, shingles, roofMat, label, boardMat };
  }, [b, bodyW, bodyD, rise, slope, style.board]);

  useEffect(
    () => () => {
      [parts.body, parts.gable].forEach((g) => g.dispose());
      [parts.shingles, parts.label].forEach((t) => t.dispose());
      [parts.roofMat, parts.boardMat].forEach((m) => m.dispose());
    },
    [parts],
  );

  const onWall = (depth: number) => front + depth / 2 - 0.01;
  const glassDoor = style.door === "glass";

  return (
    <group>
      {/* Stone base */}
      <mesh material={toon("#bdb5a4")} position={[cx, 0.07, cz]} receiveShadow>
        <boxGeometry args={[b.w - 0.02, 0.14, b.d - 0.02]} />
        <Line />
      </mesh>
      <mesh
        geometry={parts.body}
        material={toon(style.wall)}
        position={[cx, b.h / 2 + 0.1, cz]}
        castShadow
        receiveShadow
      >
        <Line />
      </mesh>
      {/* Trim under the eaves */}
      <mesh material={toon(style.trim)} position={[cx, b.h + 0.05, cz]}>
        <boxGeometry args={[bodyW + 0.04, 0.1, bodyD + 0.04]} />
      </mesh>
      <mesh
        geometry={parts.gable}
        material={toon(style.wall)}
        position={[cx - bodyW / 2, b.h + 0.1, cz]}
        rotation-y={Math.PI / 2}
        castShadow
      >
        <Line />
      </mesh>
      {/* Roof slopes and ridge cap */}
      {[1, -1].map((side) => (
        <mesh
          key={side}
          material={parts.roofMat}
          position={[
            cx,
            b.h + 0.1 + rise / 2 + SLAB / 2,
            cz + (side * run) / 2,
          ]}
          rotation-x={side * angle}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[b.w + OVERHANG * 2, SLAB, slope]} />
          <Line />
        </mesh>
      ))}
      <mesh
        material={toon(roof.dark)}
        position={[cx, b.h + 0.12 + rise + SLAB * 0.6, cz]}
        castShadow
      >
        <boxGeometry args={[b.w + OVERHANG * 2 + 0.02, 0.1, 0.2]} />
        <Line />
      </mesh>
      {b.id === "house" && (
        <mesh
          material={toon("#b5523b")}
          position={[cx + b.w / 4, b.h + rise * 0.75, cz - bodyD / 5]}
          castShadow
        >
          <boxGeometry args={[0.32, 0.7, 0.32]} />
          <Line />
        </mesh>
      )}

      {/* Door */}
      <mesh
        material={glassDoor ? GLASS_DOOR : toon("#a8703a")}
        position={[f.door.x, f.door.y + 0.1, onWall(0.08)]}
      >
        <boxGeometry args={[f.door.w, f.door.h, 0.08]} />
        <Line />
      </mesh>
      {glassDoor ? (
        <mesh
          material={toon("#2d3550")}
          position={[f.door.x, f.door.y + 0.1, onWall(0.1)]}
        >
          <boxGeometry args={[0.04, f.door.h, 0.1]} />
        </mesh>
      ) : (
        <mesh
          material={toon("#f2c14e")}
          position={[f.door.x + 0.18, f.door.y + 0.1, onWall(0.14)]}
        >
          <sphereGeometry args={[0.04, 8, 6]} />
        </mesh>
      )}

      {/* Windows glow warm */}
      {f.windows.map((w) => (
        <group key={`${w.x},${w.y}`} position={[w.x, w.y + 0.1, onWall(0.06)]}>
          <mesh material={WINDOW}>
            <boxGeometry args={[w.w, w.h, 0.06]} />
            <Line />
          </mesh>
          <mesh material={toon("#fbfbf4")} position={[0, 0, 0.035]}>
            <boxGeometry args={[0.04, w.h, 0.02]} />
          </mesh>
          <mesh material={toon("#fbfbf4")} position={[0, 0, 0.035]}>
            <boxGeometry args={[w.w, 0.04, 0.02]} />
          </mesh>
          {/* Soft light spilling from the window. */}
          <mesh
            material={glowMaterial("#ffcf70", 0.35)}
            position={[0, 0, 0.07]}
          >
            <planeGeometry args={[w.w * 2.2, w.h * 2.2]} />
          </mesh>
        </group>
      ))}

      {/* Pixel name board */}
      <mesh
        material={[
          ...Array<THREE.Material>(4).fill(toon(style.board ?? "#8a5a2e")),
          parts.boardMat,
          toon(style.board ?? "#8a5a2e"),
        ]}
        position={[f.board.x, f.board.y + 0.1, onWall(0.07)]}
      >
        <boxGeometry args={[f.board.w, f.board.h, 0.07]} />
        <Line />
      </mesh>
    </group>
  );
}

export function Buildings() {
  return (
    <>
      {BUILDINGS.map((b) => (
        <House key={b.id} b={b} />
      ))}
    </>
  );
}
