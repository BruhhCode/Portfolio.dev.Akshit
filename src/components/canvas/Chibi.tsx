"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LOOKS, type Look, type LookId } from "@/utils/palette";
import { limbSwing, turnToward } from "./limbs";
import { OUTLINE, toon } from "./materials";

/** What the owner sets every frame; the figure follows it. */
export type ChibiPose = {
  yaw: number;
  phase: number;
  moving: boolean;
  idleBob: number;
};

const HEAD_R = 0.27;
const HEAD_Y = 0.86;
const TURN_SPEED = 14; // radians per second
/** Chibis are drawn a bit larger than a tile so faces read from the tilted camera. */
const SCALE = 1.3;
/** Heads nod toward the camera so the face shows from above. */
const HEAD_TILT = -0.32;

function Line() {
  return <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />;
}

/** A pixel face: big eyes with a highlight, cheeks, a small mouth; glasses for the player. */
function makeFaceTexture(id: LookId): THREE.CanvasTexture {
  const look: Look = LOOKS[id];
  const accent = look.extraColor ?? "#3a3a48";
  const c = document.createElement("canvas");
  c.width = 34;
  c.height = 22;
  const g = c.getContext("2d")!;
  const px = (x: number, y: number, w: number, h: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  for (const x of [9, 22]) {
    px(x, 6, 3, 6, "#22203a");
    px(x, 6, 1, 2, "#ffffff");
  }
  if (look.extra === "glasses") {
    for (const x of [6, 19]) {
      px(x, 4, 9, 1, accent);
      px(x, 13, 9, 1, accent);
      px(x, 4, 1, 10, accent);
      px(x + 8, 4, 1, 10, accent);
    }
    px(15, 7, 4, 1, accent);
  }
  px(5, 15, 3, 2, "#f2a0a0");
  px(26, 15, 3, 2, "#f2a0a0");
  px(15, 16, 4, 1, "#9a4a3a");
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const GEO = {
  head: new THREE.SphereGeometry(HEAD_R, 24, 16),
  // Top of the hair, down to just above the eyes.
  hairTop: new THREE.SphereGeometry(
    HEAD_R + 0.018,
    24,
    12,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.3,
  ),
  // Back of the hair, down to the neck.
  hairBack: new THREE.SphereGeometry(
    HEAD_R + 0.014,
    24,
    12,
    Math.PI,
    Math.PI,
    0,
    Math.PI * 0.78,
  ),
  face: new THREE.SphereGeometry(
    HEAD_R + 0.004,
    16,
    8,
    Math.PI / 2 - 0.72,
    1.44,
    Math.PI * 0.26,
    Math.PI * 0.36,
  ),
  body: new RoundedBoxGeometry(0.36, 0.32, 0.26, 3, 0.09),
  coat: new RoundedBoxGeometry(0.4, 0.42, 0.3, 3, 0.1),
  limb: new THREE.CapsuleGeometry(0.06, 0.13, 4, 8),
  shoe: new RoundedBoxGeometry(0.13, 0.07, 0.18, 2, 0.03),
  pack: new RoundedBoxGeometry(0.28, 0.3, 0.14, 3, 0.05),
  bun: new THREE.SphereGeometry(0.1, 12, 8),
  brim: new RoundedBoxGeometry(0.34, 0.04, 0.2, 2, 0.02),
};
// Limbs hang down from their pivot.
GEO.limb.translate(0, -0.12, 0);

/** A chibi townsperson: big head, pixel face, stubby limbs that swing as they walk. */
export function Chibi({
  id,
  pose,
  sway,
}: {
  id: LookId;
  pose: RefObject<ChibiPose>;
  sway: boolean;
}) {
  const look: Look = LOOKS[id];
  const accent = look.extraColor ?? look.shirt;
  const face = useMemo(() => makeFaceTexture(id), [id]);
  const faceMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: face,
        transparent: true,
        alphaTest: 0.5,
      }),
    [face],
  );
  useEffect(
    () => () => {
      face.dispose();
      faceMat.dispose();
    },
    [face, faceMat],
  );

  const root = useRef<THREE.Group>(null);
  const figure = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);

  useFrame(({ clock }, dt) => {
    const p = pose.current;
    if (!p || !root.current || !figure.current) return;
    root.current.rotation.y = turnToward(
      root.current.rotation.y,
      p.yaw,
      TURN_SPEED * Math.min(dt, 0.1),
    );
    const s = limbSwing(p.phase, p.moving);
    armL.current?.rotation.set(s.armL, 0, 0.12);
    armR.current?.rotation.set(s.armR, 0, -0.12);
    legL.current?.rotation.set(s.legL, 0, 0);
    legR.current?.rotation.set(s.legR, 0, 0);
    const breathe =
      !p.moving && sway
        ? (Math.sin(clock.elapsedTime * 2.4 + p.idleBob) + 1) * 0.012
        : 0;
    figure.current.position.y = s.bob + breathe;
  });

  const coat = look.extra === "coat";
  return (
    <group ref={root} scale={SCALE}>
      <group ref={figure}>
        {/* Legs and shoes */}
        {[
          [legL, -0.09],
          [legR, 0.09],
        ].map(([ref, x]) => (
          <group
            key={x as number}
            ref={ref as RefObject<THREE.Group>}
            position={[x as number, 0.3, 0]}
          >
            <mesh geometry={GEO.limb} material={toon(look.pants)} castShadow>
              <Line />
            </mesh>
            <mesh
              geometry={GEO.shoe}
              material={toon(look.shoes)}
              position={[0, -0.27, 0.03]}
              castShadow
            >
              <Line />
            </mesh>
          </group>
        ))}
        {/* Body, or a lab coat over it */}
        <mesh
          geometry={coat ? GEO.coat : GEO.body}
          material={toon(coat ? accent : look.shirt)}
          position={[0, coat ? 0.42 : 0.46, 0]}
          castShadow
        >
          <Line />
        </mesh>
        {coat && (
          <mesh material={toon(look.shirt)} position={[0, 0.5, 0.151]}>
            <boxGeometry args={[0.08, 0.24, 0.01]} />
          </mesh>
        )}
        {/* Arms swing from the shoulders */}
        {[
          [armL, -0.22],
          [armR, 0.22],
        ].map(([ref, x]) => (
          <group
            key={x as number}
            ref={ref as RefObject<THREE.Group>}
            position={[x as number, 0.58, 0]}
          >
            <mesh
              geometry={GEO.limb}
              material={toon(coat ? accent : look.shirt)}
              castShadow
            >
              <Line />
            </mesh>
            <mesh material={toon(look.skin)} position={[0, -0.24, 0]}>
              <sphereGeometry args={[0.055, 10, 8]} />
            </mesh>
          </group>
        ))}
        {id === "player" && (
          <mesh
            geometry={GEO.pack}
            material={toon("#d9503f")}
            position={[0, 0.5, -0.19]}
            castShadow
          >
            <Line />
          </mesh>
        )}
        {/* Head */}
        <group position={[0, HEAD_Y, 0]} rotation-x={HEAD_TILT}>
          <mesh geometry={GEO.head} material={toon(look.skin)} castShadow>
            <Line />
          </mesh>
          <mesh geometry={GEO.face} material={faceMat} />
          {look.extra === "cap" ? (
            <>
              <mesh geometry={GEO.hairTop} material={toon(accent)} castShadow>
                <Line />
              </mesh>
              <mesh
                geometry={GEO.brim}
                material={toon(accent)}
                position={[0, 0.06, 0.24]}
                castShadow
              >
                <Line />
              </mesh>
            </>
          ) : (
            <mesh geometry={GEO.hairTop} material={toon(look.hair)} castShadow>
              <Line />
            </mesh>
          )}
          <mesh geometry={GEO.hairBack} material={toon(look.hair)}>
            <Line />
          </mesh>
          {look.extra === "bun" && (
            <mesh
              geometry={GEO.bun}
              material={toon(look.hair)}
              position={[0, 0.2, -0.2]}
              castShadow
            >
              <Line />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
}
