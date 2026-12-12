"use client";

import { useEffect, useMemo } from "react";
import { Billboard, Outlines } from "@react-three/drei";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { rand } from "@/utils/pixelArtGenerator";
import { glowMaterial } from "./glow";
import { propLayout } from "./layout";
import { OUTLINE, faceted, toon } from "./materials";
import { LEVELS } from "./pondMask";
import { GEO, Instanced, place, type Part } from "./Props";
import type { Tier } from "./quality";

const STONE = ["#a8a59c", "#b9b6ad", "#96938b"];
const BUSH = ["#3a8f45", "#44a04e", "#358640"];
const TUFT = ["#5fae4a", "#6dbb55", "#57a443"];
const TALL = ["#4a9a3c", "#5aaa46", "#3f8c35", "#68b850"];
const WOOD = "#a8703c";
const WOOD_DARK = "#7a4a24";
const IRON = "#3a3f4f";

const pick = (list: string[], x: number, y: number, seed: number) =>
  list[Math.floor(rand(x, y, seed) * list.length)];

const SHAPES = {
  tuft: faceted(new THREE.ConeGeometry(1, 1, 4)),
  disc: new THREE.CylinderGeometry(1, 1, 1, 12),
  plank: new THREE.BoxGeometry(1, 1, 1),
};

/** Rocks, bushes and tall grass: many copies, one draw call per kind. */
function Nature({ tier }: { tier: Tier }) {
  const parts = useMemo(() => {
    const l = propLayout();
    const rocks: Part[] = [];
    const bushes: Part[] = [];
    const tufts: Part[] = [];
    for (const { x, y } of l.rocks) {
      rocks.push({
        matrix: place(x, 0.16, y, 0.38, 0.28, 0.34, rand(x, y, 1) * 6),
        color: pick(STONE, x, y, 2),
      });
      rocks.push({
        matrix: place(
          x + 0.28,
          0.08,
          y + 0.18,
          0.2,
          0.15,
          0.18,
          rand(x, y, 3) * 6,
        ),
        color: pick(STONE, x, y, 4),
      });
    }
    for (const { x, y } of l.bushes)
      for (const [dx, dz, s] of [
        [0, 0, 0.42],
        [0.24, 0.12, 0.3],
        [-0.22, 0.1, 0.32],
      ])
        bushes.push({
          matrix: place(x + dx, s * 0.8, y + dz, s, s * 0.85, s, rand(x, y, 5)),
          color: pick(BUSH, x + dx, y, 6),
        });
    const every = tier.level === "low" ? 3 : 1;
    l.tufts.forEach(({ x, y }, i) => {
      if (i % every) return;
      for (let k = 0; k < 3; k++) {
        const px = x + (rand(x, y, k + 50) - 0.5) * 0.7;
        const pz = y + (rand(x, y, k + 60) - 0.5) * 0.7;
        const h = 0.16 + rand(x, y, k + 70) * 0.12;
        tufts.push({
          matrix: place(px, h / 2, pz, 0.05, h, 0.05, rand(x, y, k) * 6),
          color: pick(TUFT, x, y, k + 80),
        });
      }
    });
    // Tall grass: a thick clump of blades on every meadow grass tile.
    const tall: Part[] = [];
    const blades = tier.level === "low" ? 5 : 12;
    for (const { x, y } of l.tallGrass)
      for (let k = 0; k < blades; k++) {
        const px = x + (rand(x, y, k + 90) - 0.5) * 1.0;
        const pz = y + (rand(x, y, k + 100) - 0.5) * 1.0;
        const h = 0.36 + rand(x, y, k + 110) * 0.26;
        tall.push({
          matrix: place(px, h / 2, pz, 0.08, h, 0.08, rand(x, y, k + 120) * 6),
          color: pick(TALL, x, y, k + 130),
        });
      }
    return { rocks, bushes, tufts, tall };
  }, [tier.level]);
  return (
    <>
      <Instanced geometry={GEO.blob} parts={parts.rocks} />
      <Instanced geometry={GEO.blob} parts={parts.bushes} />
      <Instanced
        geometry={SHAPES.tuft}
        parts={parts.tufts}
        outline={false}
        castShadow={false}
      />
      <Instanced
        geometry={SHAPES.tuft}
        parts={parts.tall}
        outline={false}
        castShadow={false}
      />
    </>
  );
}

/** Iron lamp posts with a warm bulb and a soft halo. */
function Lamps() {
  const lamps = useMemo(() => propLayout().lamps, []);
  return (
    <>
      {lamps.map(({ x, y }) => (
        <group key={`${x},${y}`} position={[x, 0, y]}>
          <mesh material={toon(IRON)} position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.17, 0.12, 8]} />
            <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
          </mesh>
          <mesh material={toon(IRON)} position={[0, 0.75, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.05, 1.4, 6]} />
            <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
          </mesh>
          <mesh material={toon(IRON)} position={[0, 1.6, 0]}>
            <coneGeometry args={[0.2, 0.16, 4]} />
            <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
          </mesh>
          <mesh position={[0, 1.44, 0]}>
            <boxGeometry args={[0.18, 0.2, 0.18]} />
            <meshBasicMaterial color="#fff1b8" />
            <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
          </mesh>
          <Billboard position={[0, 1.44, 0]}>
            <mesh material={glowMaterial("#ffd27a", 0.55)}>
              <planeGeometry args={[1.1, 1.1]} />
            </mesh>
          </Billboard>
        </group>
      ))}
    </>
  );
}

/** Wooden benches facing the street. */
function Benches() {
  const parts = useMemo(() => {
    const planks: Part[] = [];
    const legs: Part[] = [];
    for (const { x, y } of propLayout().benches) {
      for (const dz of [-0.08, 0.08])
        planks.push({ matrix: place(x, 0.36, y + dz, 0.86, 0.05, 0.13) });
      for (const h of [0.56, 0.7])
        planks.push({ matrix: place(x, h, y - 0.2, 0.86, 0.08, 0.04) });
      for (const dx of [-0.36, 0.36]) {
        legs.push({ matrix: place(x + dx, 0.18, y + 0.08, 0.05, 0.36, 0.05) });
        legs.push({ matrix: place(x + dx, 0.38, y - 0.2, 0.05, 0.76, 0.05) });
      }
    }
    return { planks, legs };
  }, []);
  return (
    <>
      <Instanced geometry={GEO.box} color={WOOD} parts={parts.planks} />
      <Instanced
        geometry={GEO.box}
        color={IRON}
        parts={parts.legs}
        outline={false}
      />
    </>
  );
}

/** Crates and a barrel outside the shops. */
function Crates() {
  const tiles = useMemo(() => propLayout().crates, []);
  const crate = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 2, 0.06), []);
  useEffect(() => () => crate.dispose(), [crate]);
  return (
    <>
      {tiles.map(({ x, y }, i) =>
        i % 2 ? (
          <group key={`${x},${y}`} position={[x, 0, y]}>
            <mesh material={toon("#b0703a")} position={[0, 0.3, 0]} castShadow>
              <cylinderGeometry args={[0.26, 0.24, 0.6, 12]} />
              <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
            </mesh>
            {[0.12, 0.48].map((h) => (
              <mesh key={h} material={toon(IRON)} position={[0, h, 0]}>
                <cylinderGeometry args={[0.265, 0.265, 0.04, 12]} />
              </mesh>
            ))}
          </group>
        ) : (
          <group
            key={`${x},${y}`}
            position={[x, 0, y]}
            rotation-y={rand(x, y, 9) - 0.5}
          >
            <mesh
              geometry={crate}
              material={toon(WOOD)}
              position={[0, 0.25, 0]}
              scale={0.5}
              castShadow
            >
              <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
            </mesh>
            <mesh
              geometry={crate}
              material={toon("#c4884c")}
              position={[0.08, 0.66, -0.04]}
              rotation-y={0.4}
              scale={0.32}
              castShadow
            >
              <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
            </mesh>
          </group>
        ),
      )}
    </>
  );
}

/** A stone well with a little roof and a bucket. */
function Well() {
  const [at] = useMemo(() => propLayout().wells, []);
  if (!at) return null;
  return (
    <group position={[at.x, 0, at.y]}>
      <mesh material={toon("#a9a59a")} position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.4, 0.44, 0.44, 10, 1, true]} />
        <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
      </mesh>
      <mesh
        material={toon("#c9c4b8")}
        position={[0, 0.45, 0]}
        rotation-x={Math.PI / 2}
      >
        <torusGeometry args={[0.4, 0.05, 6, 16]} />
      </mesh>
      <mesh
        material={toon("#2c5d8a")}
        position={[0, 0.3, 0]}
        rotation-x={-Math.PI / 2}
      >
        <circleGeometry args={[0.37, 16]} />
      </mesh>
      {[-0.36, 0.36].map((dx) => (
        <mesh
          key={dx}
          material={toon(WOOD_DARK)}
          position={[dx, 0.72, 0]}
          castShadow
        >
          <boxGeometry args={[0.07, 0.6, 0.07]} />
          <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          material={toon("#c4392e")}
          position={[0, 1.08, side * 0.16]}
          rotation-x={side * 0.6}
          castShadow
        >
          <boxGeometry args={[0.9, 0.05, 0.42]} />
          <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
        </mesh>
      ))}
      <mesh material={toon(WOOD)} position={[0.12, 0.62, 0]}>
        <cylinderGeometry args={[0.08, 0.06, 0.12, 8]} />
        <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />
      </mesh>
    </group>
  );
}

/** Lily pads on the pond (some in flower) and a wooden dock you can walk out on. */
function PondLife() {
  const parts = useMemo(() => {
    const l = propLayout();
    const pads: Part[] = [];
    const flowers: Part[] = [];
    for (const { x, y } of l.lilies) {
      const px = x + (rand(x, y, 1) - 0.5) * 0.5;
      const pz = y + (rand(x, y, 2) - 0.5) * 0.5;
      const s = 0.16 + rand(x, y, 3) * 0.08;
      pads.push({
        matrix: place(px, LEVELS.water + 0.01, pz, s, 0.01, s),
        color: rand(x, y, 4) > 0.5 ? "#4f9e3f" : "#5aab48",
      });
      if (rand(x, y, 5) > 0.5)
        flowers.push({
          matrix: place(px + 0.04, LEVELS.water + 0.05, pz, 0.06),
          color: "#ff9ecf",
        });
    }
    const planks: Part[] = [];
    const posts: Part[] = [];
    for (const { x, y } of l.dock) {
      for (let i = -2; i <= 2; i++)
        planks.push({
          matrix: place(x + i * 0.2, -0.03, y, 0.17, 0.06, 0.9),
          color: i % 2 ? "#b07a45" : "#c08a52",
        });
      for (const dz of [-0.4, 0.4])
        posts.push({ matrix: place(x + 0.45, -0.12, y + dz, 0.08, 0.3, 0.08) });
    }
    return { pads, flowers, planks, posts };
  }, []);
  return (
    <>
      <Instanced
        geometry={SHAPES.disc}
        parts={parts.pads}
        outline={false}
        castShadow={false}
      />
      <Instanced
        geometry={GEO.flower}
        parts={parts.flowers}
        outline={false}
        castShadow={false}
      />
      <Instanced geometry={SHAPES.plank} parts={parts.planks} />
      <Instanced geometry={GEO.box} color={WOOD_DARK} parts={parts.posts} />
    </>
  );
}

/** Everything added to make the town feel lived in. */
export function Decor({ tier }: { tier: Tier }) {
  return (
    <>
      <Nature tier={tier} />
      <Lamps />
      <Benches />
      <Crates />
      <Well />
      <PondLife />
    </>
  );
}
