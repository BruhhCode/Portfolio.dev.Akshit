"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { MAP_H, MAP_W, TILE_ROWS } from "@/data/worldData";
import {
  makeFenceTexture,
  makeGroundTexture,
  makeMailboxTexture,
  makePostBoxTexture,
  makeSignTexture,
  makeTreeTexture,
  rand,
} from "@/utils/pixelArtGenerator";
import { SPRITE_TILT, spriteGeometry, spriteMaterial } from "./shared";

const FRAME_MS = 520;

/** The ground: one plane, one baked texture, two frames for water and flowers. */
function Ground({ animate }: { animate: boolean }) {
  const frames = useMemo(
    () => [makeGroundTexture(0), makeGroundTexture(1)] as const,
    [],
  );
  const material = useMemo(
    () => new THREE.MeshBasicMaterial({ map: frames[0] }),
    [frames],
  );
  const current = useRef(0);
  const mesh = useRef<THREE.Mesh>(null);

  useEffect(
    () => () => {
      frames.forEach((t) => t.dispose());
      material.dispose();
    },
    [frames, material],
  );

  useFrame(({ clock }) => {
    const f = animate
      ? Math.floor((clock.elapsedTime * 1000) / FRAME_MS) % 2
      : 0;
    if (f !== current.current && mesh.current) {
      current.current = f;
      (mesh.current.material as THREE.MeshBasicMaterial).map = frames[f];
    }
  });

  return (
    <mesh
      ref={mesh}
      material={material}
      rotation-x={-Math.PI / 2}
      position={[MAP_W / 2 - 0.5, 0, MAP_H / 2 - 0.5]}
    >
      <planeGeometry args={[MAP_W, MAP_H]} />
    </mesh>
  );
}

type Cell = { x: number; y: number };

function cellsOf(chars: string): Cell[] {
  const out: Cell[] = [];
  TILE_ROWS.forEach((row, y) =>
    [...row].forEach((c, x) => chars.includes(c) && out.push({ x, y })),
  );
  return out;
}

/** Many copies of one upright sprite, drawn in a single call. */
function SpriteField({
  cells,
  texture,
  w,
  h,
  dz = 0,
}: {
  cells: Cell[];
  texture: THREE.Texture;
  w: number;
  h: number;
  dz?: number;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const material = useMemo(() => spriteMaterial(texture), [texture]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new THREE.Object3D();
    cells.forEach((c, i) => {
      o.position.set(c.x, 0, c.y + dz);
      o.rotation.set(SPRITE_TILT, 0, 0);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [cells, dz]);

  useEffect(() => () => material.dispose(), [material]);

  return (
    <instancedMesh
      ref={ref}
      args={[spriteGeometry(w, h), material, cells.length]}
      frustumCulled={false}
    />
  );
}

/** Trees, fences, signs, the mailbox and the post box. */
function Props() {
  const textures = useMemo(
    () => ({
      oak: makeTreeTexture("oak"),
      pine: makeTreeTexture("pine"),
      fence: makeFenceTexture(),
      sign: makeSignTexture(),
      mailbox: makeMailboxTexture(),
      post: makePostBoxTexture(),
    }),
    [],
  );
  useEffect(
    () => () => Object.values(textures).forEach((t) => t.dispose()),
    [textures],
  );

  const { oaks, pines } = useMemo(() => {
    const trees = cellsOf("T");
    const edge = (c: Cell) =>
      c.x < 2 || c.y < 2 || c.x > MAP_W - 3 || c.y > MAP_H - 3;
    return {
      pines: trees.filter((c) => edge(c) && rand(c.x, c.y, 5) > 0.45),
      oaks: trees.filter((c) => !(edge(c) && rand(c.x, c.y, 5) > 0.45)),
    };
  }, []);

  return (
    <>
      <SpriteField cells={oaks} texture={textures.oak} w={1.5} h={2} dz={0.2} />
      <SpriteField
        cells={pines}
        texture={textures.pine}
        w={1.5}
        h={2}
        dz={0.2}
      />
      <SpriteField cells={cellsOf("f")} texture={textures.fence} w={1} h={1} />
      <SpriteField
        cells={cellsOf("s")}
        texture={textures.sign}
        w={1}
        h={1}
        dz={0.1}
      />
      <SpriteField
        cells={cellsOf("m")}
        texture={textures.mailbox}
        w={1}
        h={1}
        dz={0.1}
      />
      <SpriteField
        cells={cellsOf("p")}
        texture={textures.post}
        w={1}
        h={1.25}
        dz={0.1}
      />
    </>
  );
}

export function WorldMap({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <>
      <Ground animate={!reducedMotion} />
      <Props />
    </>
  );
}
