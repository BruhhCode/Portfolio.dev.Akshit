"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, Outlines } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  CREATURES,
  CREATURE_STEP_MS,
  type Creature,
  type CreatureId,
} from "@/data/creatures";
import { CRYSTALS } from "@/data/cave";
import {
  useGameStore,
  wildHere,
  type BuddyState,
  type GameState,
} from "@/store/useGameStore";
import { makeBubbleTexture } from "@/utils/pixelArtGenerator";
import { ahead, sameTile } from "@/utils/grid";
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

/** A small walking mushroom whose cap glows teal. */
function Glimcap() {
  return (
    <>
      <mesh
        geometry={G.stick}
        material={toon("#efe2c4")}
        position={[0, 0.14, 0]}
        scale={[0.085, 0.26, 0.085]}
        castShadow
      >
        <Line />
      </mesh>
      <mesh
        geometry={G.ball}
        material={toon("#33b3a2")}
        position={[0, 0.3, 0]}
        scale={[0.25, 0.13, 0.25]}
        castShadow
      >
        <Line />
      </mesh>
      {[
        [-0.12, 0.36, 0.08],
        [0.1, 0.38, -0.06],
        [0.03, 0.4, 0.12],
        [-0.04, 0.41, -0.12],
      ].map(([x, y, z], i) => (
        <mesh
          key={i}
          geometry={G.ball}
          material={toon("#c9fff4")}
          position={[x, y, z]}
          scale={0.035}
        />
      ))}
      <mesh
        geometry={G.halo}
        material={glowMaterial("#5ff0d8", 0.55)}
        position={[0, 0.33, 0]}
        rotation-x={-Math.PI / 2}
        scale={0.75}
      />
      <Eyes y={0.16} z={0.085} spread={0.035} />
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          geometry={G.ball}
          material={toon("#d6c6a2")}
          position={[s * 0.06, 0.02, 0.03]}
          scale={[0.045, 0.025, 0.06]}
        />
      ))}
    </>
  );
}

/** A pill-bug in slate plates, with little crystals growing along its back. */
function Shardpill() {
  return (
    <>
      {[-0.13, 0, 0.13].map((z, i) => (
        <mesh
          key={z}
          geometry={G.ball}
          material={toon(i === 1 ? "#6a6f9c" : "#5b5f86")}
          position={[0, 0.13, z]}
          scale={[0.17, 0.12 + (i === 1 ? 0.02 : 0), 0.1]}
          castShadow
        >
          <Line />
        </mesh>
      ))}
      <mesh
        geometry={G.ball}
        material={toon("#474b6e")}
        position={[0, 0.1, 0.23]}
        scale={[0.1, 0.08, 0.07]}
      >
        <Line />
      </mesh>
      <Eyes y={0.12} z={0.28} spread={0.04} />
      {[
        [-0.06, 0.26, -0.12, "#b18cff", -0.3],
        [0.05, 0.29, 0, "#6ec8ff", 0.25],
        [-0.03, 0.26, 0.12, "#ff7eb6", -0.15],
      ].map(([x, y, z, c, tilt], i) => (
        <mesh
          key={i}
          geometry={G.cone}
          material={toon(c as string)}
          position={[x as number, y as number, z as number]}
          rotation-z={tilt as number}
          scale={[0.045, 0.13, 0.045]}
        >
          <Line />
        </mesh>
      ))}
      {[-1, 1].map((s) =>
        [-0.1, 0, 0.1].map((z) => (
          <mesh
            key={`${s}${z}`}
            geometry={G.stick}
            material={toon("#3a3d5a")}
            position={[s * 0.15, 0.03, z]}
            rotation-z={s * 0.9}
            scale={[0.012, 0.06, 0.012]}
          />
        )),
      )}
    </>
  );
}

/** A spirit of light from the cave pool: a floating drop with a wisp for a tail. */
function Tidelume({
  wispRef,
}: {
  wispRef: React.RefObject<THREE.Group | null>;
}) {
  return (
    <group position={[0, 0.42, 0]}>
      <mesh
        geometry={G.ball}
        material={toon("#86d6ff")}
        scale={[0.22, 0.24, 0.2]}
        castShadow
      >
        <Line />
      </mesh>
      <mesh
        geometry={G.ball}
        material={toon("#d8f4ff")}
        position={[0, -0.05, 0.12]}
        scale={[0.12, 0.11, 0.08]}
      />
      <group ref={wispRef} position={[0, 0.2, -0.04]}>
        <mesh
          geometry={G.cone}
          material={toon("#b9ecff")}
          rotation-x={-0.5}
          scale={[0.11, 0.26, 0.11]}
        >
          <Line />
        </mesh>
      </group>
      <Eyes y={0.04} z={0.19} spread={0.07} />
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          geometry={G.ball}
          material={toon("#86d6ff")}
          position={[s * 0.22, -0.04, 0.02]}
          rotation-z={s * 0.7}
          scale={[0.09, 0.04, 0.05]}
        >
          <Line />
        </mesh>
      ))}
      <mesh
        geometry={G.halo}
        material={glowMaterial("#7fd8ff", 0.7)}
        rotation-x={-Math.PI / 2}
        scale={1.1}
      />
      <mesh
        geometry={G.halo}
        material={glowMaterial("#7fd8ff", 0.5)}
        position={[0, -0.38, 0]}
        rotation-x={-Math.PI / 2}
        scale={1.3}
      />
    </group>
  );
}

/** A little frog wearing a lily pad for a hat. */
function Pondlet() {
  return (
    <>
      <mesh
        geometry={G.ball}
        material={toon("#5bb37a")}
        position={[0, 0.13, 0]}
        scale={[0.2, 0.13, 0.18]}
        castShadow
      >
        <Line />
      </mesh>
      <mesh
        geometry={G.ball}
        material={toon("#c9ecb0")}
        position={[0, 0.1, 0.08]}
        scale={[0.13, 0.08, 0.1]}
      />
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          geometry={G.ball}
          material={toon("#5bb37a")}
          position={[s * 0.09, 0.24, 0.07]}
          scale={0.06}
        >
          <Line />
        </mesh>
      ))}
      <Eyes y={0.25} z={0.12} spread={0.09} />
      <mesh
        geometry={G.stick}
        material={toon("#2f8f5a")}
        position={[0, 0.31, -0.02]}
        rotation-x={-0.15}
        scale={[0.2, 0.015, 0.2]}
        castShadow
      >
        <Line />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          geometry={G.ball}
          material={toon("#4a9a66")}
          position={[s * 0.15, 0.04, 0.02]}
          scale={[0.07, 0.035, 0.09]}
        />
      ))}
    </>
  );
}

/** A round bunny whose long ears have bark and rings, like a little tree. */
function Barkbun() {
  return (
    <>
      <mesh
        geometry={G.ball}
        material={toon("#efe6d6")}
        position={[0, 0.15, 0]}
        scale={[0.17, 0.15, 0.17]}
        castShadow
      >
        <Line />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          geometry={G.ball}
          material={toon("#8a5a36")}
          position={[s * 0.07, 0.39, -0.02]}
          rotation-z={-s * 0.2}
          scale={[0.045, 0.14, 0.035]}
          castShadow
        >
          <Line />
        </mesh>
      ))}
      <mesh
        geometry={G.ball}
        material={toon("#e48a9a")}
        position={[0, 0.15, 0.17]}
        scale={0.018}
      />
      <mesh
        geometry={G.ball}
        material={toon("#ffffff")}
        position={[0, 0.12, -0.17]}
        scale={0.06}
      >
        <Line />
      </mesh>
      <Eyes y={0.2} z={0.14} spread={0.065} />
    </>
  );
}

/** A small warm flame with a face; it floats and flickers. */
function Embermote({
  flameRef,
}: {
  flameRef: React.RefObject<THREE.Group | null>;
}) {
  return (
    <group position={[0, 0.2, 0]}>
      <group ref={flameRef}>
        <mesh
          geometry={G.ball}
          material={toon("#ff8a3d")}
          scale={[0.17, 0.16, 0.16]}
          castShadow
        >
          <Line />
        </mesh>
        <mesh
          geometry={G.cone}
          material={toon("#ff8a3d")}
          position={[0, 0.2, -0.02]}
          scale={[0.13, 0.26, 0.13]}
        >
          <Line />
        </mesh>
        <mesh
          geometry={G.cone}
          material={toon("#ffd36b")}
          position={[0, 0.14, 0.05]}
          scale={[0.07, 0.16, 0.07]}
        />
      </group>
      <mesh
        geometry={G.ball}
        material={toon("#ffd36b")}
        position={[0, -0.03, 0.1]}
        scale={[0.1, 0.09, 0.07]}
      />
      <Eyes y={0.02} z={0.155} spread={0.06} />
      <mesh
        geometry={G.halo}
        material={glowMaterial("#ffb347", 0.6)}
        position={[0, -0.18, 0]}
        rotation-x={-Math.PI / 2}
        scale={1.1}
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

/** The model for one creature. `extra` drives a moving part; `steam` the kettle's puff. */
function Model({
  id,
  extra,
  steam,
}: {
  id: CreatureId;
  extra: React.RefObject<THREE.Group | null>;
  steam: React.RefObject<THREE.Mesh | null>;
}) {
  switch (id) {
    case "mossmop":
      return <Mossmop />;
    case "dandefluff":
      return <Dandefluff />;
    case "cogwhistle":
      return <Cogwhistle keyRef={extra} />;
    case "thistlehog":
      return <Thistlehog />;
    case "kettlesnail":
      return <Kettlesnail steamRef={steam} />;
    case "glimmoth":
      return <Glimmoth wingsRef={extra} />;
    case "glimcap":
      return <Glimcap />;
    case "shardpill":
      return <Shardpill />;
    case "tidelume":
      return <Tidelume wispRef={extra} />;
    case "pondlet":
      return <Pondlet />;
    case "barkbun":
      return <Barkbun />;
    case "embermote":
      return <Embermote flameRef={extra} />;
    case "gearbolt":
      // Never in the world: it only appears in the battle window.
      return null;
  }
}

/** What a walker reads from the store each frame. */
type Pose = Pick<BuddyState, "pos" | "prev" | "stepId" | "facing" | "hop">;

/**
 * One creature on the ground: tweens between tiles, turns to face where it goes, and hops when
 * you say hello. `read` says where it is; `shown` whether it is there at all; `fast` that it
 * keeps pace with you rather than ambling.
 */
function Walker({
  c,
  read,
  shown,
  fast,
  reducedMotion,
  children,
}: {
  c: Creature;
  read: (s: GameState) => Pose;
  shown: (s: GameState) => boolean;
  fast: (s: GameState) => boolean;
  reducedMotion: boolean;
  children?: React.ReactNode;
}) {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const extra = useRef<THREE.Group | null>(null);
  const steam = useRef<THREE.Mesh | null>(null);
  const seen = useRef({
    step: -1,
    stepAt: 0,
    dur: CREATURE_STEP_MS,
    hop: 0,
    hopAt: -Infinity,
    shown: false,
    shownAt: -Infinity,
  });

  useFrame(({ clock }, dt) => {
    const s = useGameStore.getState();
    const me = read(s);
    const now = performance.now();
    const v = seen.current;
    const r = root.current;
    const b = body.current;
    if (!r || !b) return;
    const on = shown(s);
    r.visible = on;
    if (on !== v.shown) {
      v.shown = on;
      v.shownAt = now;
    }
    if (!on) return;
    if (me.stepId !== v.step) {
      // The first frame it is seen it is already standing there: no tween from elsewhere.
      v.dur =
        v.step < 0
          ? 0
          : reducedMotion
            ? 70
            : fast(s)
              ? STEP_MS
              : CREATURE_STEP_MS;
      v.step = me.stepId;
      v.stepAt = now;
    }
    if (me.hop !== v.hop) {
      v.hop = me.hop;
      v.hopAt = now;
    }
    const t = v.dur ? Math.min(1, (now - v.stepAt) / v.dur) : 1;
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
    // Tidelume rises out of the pool the first time it appears, and only that once.
    let rise = 0;
    if (c.hiddenUntil === "finale" && !reducedMotion && !risen.done) {
      const k = Math.min(1, (now - v.shownAt) / RISE_MS);
      rise = (k - 1) * 0.7;
      if (k >= 1) risen.done = true;
    }
    b.position.y = hop + bounce + rise;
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
    if (c.id === "tidelume") {
      b.position.y += Math.sin(time * 1.8) * 0.07;
      if (extra.current) extra.current.rotation.z = Math.sin(time * 3) * 0.25;
    }
    if (c.id === "embermote") {
      b.position.y += 0.05 + Math.sin(time * 2.2) * 0.05;
      if (extra.current) {
        extra.current.rotation.z = Math.sin(time * 7) * 0.12;
        extra.current.scale.y = 1 + Math.sin(time * 9) * 0.08;
      }
    }
    if (c.id === "kettlesnail" && steam.current) {
      const p = (time * 0.6 + 0.3) % 2;
      const on = p < 1;
      steam.current.scale.setScalar(on ? 0.04 + p * 0.06 : 0);
      steam.current.position.y = 0.42 + (on ? p * 0.18 : 0);
    }
  });

  return (
    <group ref={root} position={[c.at.x, 0, c.at.y]} visible={false}>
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
          <Model id={c.id} extra={extra} steam={steam} />
        </group>
      </group>
      {children}
    </group>
  );
}

/** How long Tidelume takes to rise out of the pool. */
const RISE_MS = 1400;
/** Set once Tidelume has risen, so coming back to the cave doesn't replay it. */
const risen = { done: false };

const wild = (id: CreatureId) => (s: GameState) => s.creatures[id];
const isWild = (id: CreatureId) => (s: GameState) => wildHere(s).includes(id);
const following = (id: CreatureId) => (s: GameState) =>
  s.creatures[id].follow > 0;

/**
 * The wild creatures of one place: the meadow or the cave. Each wanders on its own timer;
 * reduced motion keeps them still. Your partner is drawn by `Buddy` instead.
 */
export function Creatures({
  reducedMotion,
  place,
}: {
  reducedMotion: boolean;
  place: "town" | "cave";
}) {
  const here = useMemo(
    () => CREATURES.filter((c) => c.place === place),
    [place],
  );
  useEffect(() => {
    useGameStore.getState().setReducedMotion(reducedMotion);
    if (reducedMotion) return;
    const timers = here.map((c, i) =>
      setInterval(
        () => useGameStore.getState().creatureTick(c.id),
        1300 + i * 290,
      ),
    );
    return () => timers.forEach(clearInterval);
  }, [reducedMotion, here]);
  return (
    <>
      {here.map((c) => (
        <Walker
          key={c.id}
          c={c}
          read={wild(c.id)}
          shown={isWild(c.id)}
          fast={following(c.id)}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

const buddy = (s: GameState) => s.buddy;
const always = () => true;

/** Tiles away a crystal can be for your partner to notice it. */
const NOTICE = 3;

/** Your partner's "!" when an unrung crystal is near: it can sense them. */
function Notice({ reducedMotion }: { reducedMotion: boolean }) {
  const texture = useMemo(() => makeBubbleTexture(), []);
  const material = useMemo(
    () => new THREE.MeshBasicMaterial({ map: texture, alphaTest: 0.5 }),
    [texture],
  );
  useEffect(
    () => () => {
      texture.dispose();
      material.dispose();
    },
    [texture, material],
  );
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    const s = useGameStore.getState();
    const b = s.buddy.pos;
    // Hidden while you face your partner: the talk bubble is already there.
    g.visible =
      s.place === "cave" &&
      !sameTile(ahead(s.pos, s.facing), b) &&
      CRYSTALS.some(
        (c) =>
          s.crystals[c.id] === 0 &&
          Math.abs(c.at.x - b.x) + Math.abs(c.at.y - b.y) <= NOTICE,
      );
    const bob = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 6) * 0.05;
    g.position.y = 1.65 + bob;
  });
  return (
    <group ref={group} visible={false}>
      <Billboard>
        <mesh material={material} scale={0.75}>
          <planeGeometry args={[0.42, 0.49]} />
        </mesh>
      </Billboard>
    </group>
  );
}

/** Your partner: walks one tile behind you in every place. */
export function Buddy({ reducedMotion }: { reducedMotion: boolean }) {
  const partner = useGameStore((s) => s.partner);
  if (!partner) return null;
  const c = CREATURES.find((c) => c.id === partner)!;
  return (
    <Walker
      key={partner}
      c={c}
      read={buddy}
      shown={always}
      fast={always}
      reducedMotion={reducedMotion}
    >
      <Notice reducedMotion={reducedMotion} />
    </Walker>
  );
}
