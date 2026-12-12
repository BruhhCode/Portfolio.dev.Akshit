"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import { Billboard, Outlines } from "@react-three/drei";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  INTERIORS,
  ROOM_H,
  ROOM_W,
  type InteriorId,
  type RoomObject,
} from "@/data/interiors";
import { detailTitle } from "@/data/details";
import { makeLabelTexture } from "@/utils/pixelArtGenerator";
import { OUTLINE, toon } from "./materials";
import { glowMaterial } from "./glow";

const WALL_H = 2.3;

/** Each room's paint, floor and the colour of its signs. */
const STYLE: Record<
  InteriorId,
  { wall: string; trim: string; floor: string; floorLine: string; sign: string }
> = {
  house: {
    wall: "#f6e8c8",
    trim: "#b98a56",
    floor: "#c89a64",
    floorLine: "#a87a48",
    sign: "#8a5a2e",
  },
  cottage: {
    wall: "#e9d2ac",
    trim: "#8a5a2e",
    floor: "#9c7650",
    floorLine: "#7e5a38",
    sign: "#3c7a46",
  },
  gym: {
    wall: "#eeeef4",
    trim: "#8a8aa0",
    floor: "#d8d8e4",
    floorLine: "#b8b8ca",
    sign: "#c8382f",
  },
  mart: {
    wall: "#e6f0fa",
    trim: "#6a88b8",
    floor: "#eef2f6",
    floorLine: "#cdd6e2",
    sign: "#2f5fc0",
  },
  post: {
    wall: "#f4ecdc",
    trim: "#1f7a73",
    floor: "#b88a5c",
    floorLine: "#97693f",
    sign: "#1f7a73",
  },
};

/** Long planks (or tiles), drawn once per room at 16 px per tile. */
function makeFloorTexture(base: string, line: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = ROOM_W * 16;
  c.height = ROOM_H * 16;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = line;
  for (let y = 0; y < c.height; y += 8) {
    g.fillRect(0, y, c.width, 1);
    const off = ((y / 8) % 2) * 24;
    for (let x = off; x < c.width; x += 48) g.fillRect(x, y, 1, 8);
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Sign text in the pixel font, which only has letters and spaces. */
export function signText(title: string): string {
  return title
    .replace(/&/g, " AND ")
    .replace(/[^A-Za-z ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

function Box({
  size,
  at,
  color,
  outline = true,
  radius = 0.05,
}: {
  size: [number, number, number];
  at: [number, number, number];
  color: string;
  outline?: boolean;
  radius?: number;
}) {
  const geo = useMemo(
    () => new RoundedBoxGeometry(size[0], size[1], size[2], 2, radius),
    [size, radius],
  );
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh
      geometry={geo}
      material={toon(color)}
      position={at}
      castShadow
      receiveShadow
    >
      {outline && <Outlines {...OUTLINE} />}
    </mesh>
  );
}

const S = (a: number, b: number, c: number): [number, number, number] => [
  a,
  b,
  c,
];

/** The piece of furniture for one detail, standing on its tile. */
function Furniture({ o, accent }: { o: RoomObject; accent: string }) {
  let body: ReactNode;
  switch (o.kind) {
    case "desk":
      body = (
        <>
          <Box size={S(0.95, 0.08, 0.6)} at={S(0, 0.72, 0)} color="#8a5a2e" />
          <Box size={S(0.08, 0.7, 0.5)} at={S(-0.4, 0.35, 0)} color="#6e4524" />
          <Box size={S(0.08, 0.7, 0.5)} at={S(0.4, 0.35, 0)} color="#6e4524" />
          <Box
            size={S(0.6, 0.4, 0.05)}
            at={S(0, 1.02, -0.12)}
            color="#1d2233"
          />
          <mesh position={[0, 1.02, -0.09]}>
            <planeGeometry args={[0.52, 0.32]} />
            <meshBasicMaterial color="#7fe0ff" toneMapped={false} />
          </mesh>
          <mesh
            position={[0, 1.02, -0.07]}
            material={glowMaterial("#7fe0ff", 0.35)}
          >
            <planeGeometry args={[1.1, 0.8]} />
          </mesh>
        </>
      );
      break;
    case "stand":
      body = (
        <>
          <Box size={S(0.75, 0.55, 0.75)} at={S(0, 0.28, 0)} color="#eeeef4" />
          <Box size={S(0.85, 0.08, 0.85)} at={S(0, 0.58, 0)} color={accent} />
          <Box size={S(0.6, 0.45, 0.06)} at={S(0, 0.92, 0)} color="#fffaf0" />
          <Box
            size={S(0.4, 0.06, 0.07)}
            at={S(0, 1.0, 0.01)}
            color={accent}
            outline={false}
          />
        </>
      );
      break;
    case "shelf":
    case "bookcase": {
      const colors =
        o.kind === "shelf"
          ? ["#e85d4a", "#f2c14e", "#4ea45e", "#4a7ad8"]
          : ["#7a3e2a", "#2f5fc0", "#3c7a46", "#b0602a"];
      body = (
        <>
          <Box size={S(0.9, 1.5, 0.45)} at={S(0, 0.75, -0.1)} color="#a87a48" />
          {[0.35, 0.8, 1.25].map((y, r) =>
            [-0.25, 0, 0.25].map((x, i) => (
              <Box
                key={`${r}-${i}`}
                size={S(0.18, 0.26, 0.2)}
                at={S(x, y, 0.08)}
                color={colors[(r + i + o.detail.index) % colors.length]}
                outline={false}
                radius={0.03}
              />
            )),
          )}
        </>
      );
      break;
    }
    case "board":
      body = (
        <>
          <Box
            size={S(0.08, 1.2, 0.08)}
            at={S(-0.35, 0.6, 0)}
            color="#6e4524"
          />
          <Box size={S(0.08, 1.2, 0.08)} at={S(0.35, 0.6, 0)} color="#6e4524" />
          <Box size={S(0.9, 0.7, 0.06)} at={S(0, 1.05, 0.04)} color="#c89a64" />
          <Box
            size={S(0.22, 0.16, 0.02)}
            at={S(-0.18, 1.12, 0.08)}
            color="#fffaf0"
            outline={false}
          />
          <Box
            size={S(0.22, 0.16, 0.02)}
            at={S(0.16, 0.98, 0.08)}
            color="#f2c14e"
            outline={false}
          />
        </>
      );
      break;
    case "globe":
      body = (
        <>
          <Box size={S(0.5, 0.6, 0.5)} at={S(0, 0.3, 0)} color="#8a5a2e" />
          <mesh position={[0, 0.95, 0]} material={toon("#4a9ad8")} castShadow>
            <icosahedronGeometry args={[0.32, 1]} />
            <Outlines {...OUTLINE} />
          </mesh>
        </>
      );
      break;
    case "counter":
      body = (
        <>
          <Box size={S(0.95, 0.85, 0.6)} at={S(0, 0.43, 0)} color="#f4ecdc" />
          <Box size={S(1.0, 0.08, 0.66)} at={S(0, 0.88, 0)} color={accent} />
          <Box
            size={S(0.3, 0.2, 0.22)}
            at={S(0.22, 1.02, -0.05)}
            color="#f2c14e"
            radius={0.03}
          />
        </>
      );
      break;
  }
  return <group position={[o.at.x, 0, o.at.y]}>{body}</group>;
}

/** A small hanging name sign over a piece of furniture. */
function Sign({ o, color }: { o: RoomObject; color: string }) {
  const text = signText(detailTitle(o.detail));
  const tex = useMemo(() => makeLabelTexture(text, color), [text, color]);
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthTest: false,
      }),
    [tex],
  );
  useEffect(
    () => () => {
      tex.dispose();
      mat.dispose();
    },
    [tex, mat],
  );
  const w = (text.length * 4 + 5) / 9;
  // Long names shrink so a sign never reaches past its neighbours.
  const scale = Math.min(0.22, 1.7 / w);
  return (
    <Billboard position={[o.at.x, 1.75, o.at.y]}>
      <mesh material={mat} renderOrder={10}>
        <planeGeometry args={[w * scale, scale]} />
      </mesh>
    </Billboard>
  );
}

/** The inside of a building: plank floor, three walls open toward the camera, and furniture. */
export function Room({ id }: { id: InteriorId }) {
  const room = INTERIORS[id];
  const style = STYLE[id];
  const floor = useMemo(
    () => makeFloorTexture(style.floor, style.floorLine),
    [style.floor, style.floorLine],
  );
  useEffect(() => () => floor.dispose(), [floor]);

  const cx = (ROOM_W - 1) / 2;
  const cz = (ROOM_H - 1) / 2;

  return (
    <group>
      {/* Dark surroundings so the room reads as a lit box. */}
      <mesh rotation-x={-Math.PI / 2} position={[cx, -0.02, cz]}>
        <planeGeometry args={[60, 60]} />
        <meshBasicMaterial color="#1d2233" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[cx, 0, cz]} receiveShadow>
        <planeGeometry args={[ROOM_W - 2, ROOM_H - 2]} />
        <meshToonMaterial map={floor} />
      </mesh>
      {/* Back and side walls sit on the border tiles; the front is a low skirting with the doorway. */}
      <Box
        size={S(ROOM_W - 1.2, WALL_H, 0.4)}
        at={S(cx, WALL_H / 2, 0.3)}
        color={style.wall}
      />
      <Box
        size={S(ROOM_W - 2, 0.22, 0.06)}
        at={S(cx, 0.11, 0.53)}
        color={style.trim}
        outline={false}
      />
      <Box
        size={S(0.4, WALL_H, ROOM_H - 1.6)}
        at={S(0.3, WALL_H / 2, cz - 0.2)}
        color={style.wall}
      />
      <Box
        size={S(0.4, WALL_H, ROOM_H - 1.6)}
        at={S(ROOM_W - 1.3, WALL_H / 2, cz - 0.2)}
        color={style.wall}
      />
      {[0, 1].map((side) => {
        const left = room.exit.x - 0.5;
        const right = room.exit.x + 0.5;
        const from = side === 0 ? 0.5 : right;
        const to = side === 0 ? left : ROOM_W - 1.5;
        return (
          <Box
            key={side}
            size={S(to - from, 0.35, 0.25)}
            at={S((from + to) / 2, 0.18, ROOM_H - 1.4)}
            color={style.trim}
          />
        );
      })}
      {/* The doorway: a patch of floor and the red exit mat. */}
      <mesh
        rotation-x={-Math.PI / 2}
        position={[room.exit.x, 0, room.exit.y - 0.25]}
      >
        <planeGeometry args={[1, 0.5]} />
        <meshToonMaterial color={style.floor} />
      </mesh>
      <mesh
        rotation-x={-Math.PI / 2}
        position={[room.exit.x, 0.01, room.exit.y - 0.2]}
      >
        <planeGeometry args={[0.8, 0.7]} />
        <meshToonMaterial color="#c4392e" />
      </mesh>
      {room.objects.map((o) => (
        <Furniture key={`${o.at.x},${o.at.y}`} o={o} accent={style.sign} />
      ))}
      {room.objects.map((o) => (
        <Sign key={`s${o.at.x},${o.at.y}`} o={o} color={style.sign} />
      ))}
      <pointLight
        position={[cx, 2.6, cz]}
        intensity={6}
        distance={12}
        color="#ffe2b0"
      />
    </group>
  );
}
