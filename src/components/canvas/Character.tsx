"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LOOKS, type Look, type LookId } from "@/utils/palette";
import { FIGURE as F, FIGURE_SCALE } from "./figure";
import { limbSwing, turnToward } from "./limbs";
import { OUTLINE, toon } from "./materials";

/** What the owner sets every frame; the figure follows it. */
export type CharacterPose = {
  yaw: number;
  phase: number;
  moving: boolean;
  idleBob: number;
};

const TURN_SPEED = 14; // radians per second
/** Heads nod toward the camera so the face shows from above. */
const HEAD_TILT = -0.26;
const BELT = "#2a2430";

function Line() {
  return <Outlines thickness={OUTLINE.thickness} color={OUTLINE.color} />;
}

/** A pixel face: eyes with a highlight, brows, cheeks, a small mouth; glasses where the look has them. */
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
    px(x - 1, 4, 5, 1, look.hair);
    px(x, 7, 3, 5, "#22203a");
    px(x, 7, 1, 2, "#ffffff");
  }
  if (look.extra === "glasses") {
    for (const x of [6, 19]) {
      px(x, 5, 9, 1, accent);
      px(x, 13, 9, 1, accent);
      px(x, 5, 1, 9, accent);
      px(x + 8, 5, 1, 9, accent);
    }
    px(15, 8, 4, 1, accent);
  }
  px(5, 15, 3, 2, "#f2a0a0");
  px(26, 15, 3, 2, "#f2a0a0");
  px(14, 17, 6, 1, "#9a4a3a");
  px(15, 18, 4, 1, "#9a4a3a");
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const R = F.headR;
const SLEEVE = 0.24; // shoulder to elbow
const GEO = {
  head: new THREE.SphereGeometry(R, 32, 24),
  ear: new THREE.SphereGeometry(0.045, 10, 8),
  nose: new THREE.SphereGeometry(0.026, 8, 6),
  // Top of the hair, down to the brow.
  hairTop: new THREE.SphereGeometry(
    R + F.hair,
    24,
    12,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.34,
  ),
  // Back of the hair, down to the nape.
  hairBack: new THREE.SphereGeometry(
    R + F.hair * 0.8,
    24,
    12,
    Math.PI,
    Math.PI,
    0,
    Math.PI * 0.72,
  ),
  face: new THREE.SphereGeometry(
    R + 0.004,
    16,
    8,
    Math.PI / 2 - 0.72,
    1.44,
    Math.PI * 0.27,
    Math.PI * 0.38,
  ),
  tuft: new RoundedBoxGeometry(0.11, 0.05, 0.09, 2, 0.02),
  puff: new THREE.SphereGeometry(0.075, 12, 8),
  bun: new THREE.SphereGeometry(0.085, 12, 10),
  brim: new RoundedBoxGeometry(0.3, 0.035, 0.16, 2, 0.015),
  neck: new THREE.CylinderGeometry(
    0.05,
    0.055,
    F.neckTop - F.shoulderY + 0.04,
    10,
  ),
  collar: new THREE.CylinderGeometry(0.075, 0.085, 0.04, 12),
  torso: new THREE.CylinderGeometry(
    F.shoulderW / 2,
    F.waistW / 2,
    F.shoulderY + 0.04 - F.waistY,
    14,
  ),
  coat: new THREE.CylinderGeometry(
    F.shoulderW / 2 - 0.01,
    F.shoulderW / 2 + 0.04,
    F.shoulderY + 0.04 - 0.34,
    14,
  ),
  shoulder: new THREE.SphereGeometry(0.068, 12, 8),
  hem: new THREE.CylinderGeometry(
    F.waistW / 2 + 0.008,
    F.waistW / 2 + 0.008,
    0.035,
    14,
  ),
  pelvis: new RoundedBoxGeometry(
    F.waistW + 0.01,
    0.11,
    F.waistW * F.torsoDepth + 0.02,
    2,
    0.04,
  ),
  belt: new RoundedBoxGeometry(
    F.waistW + 0.02,
    0.03,
    F.waistW * F.torsoDepth + 0.03,
    2,
    0.012,
  ),
  leg: new THREE.CapsuleGeometry(F.legR, F.legLength - F.legR * 2, 6, 16),
  sleeve: new THREE.CapsuleGeometry(0.052, SLEEVE - 0.1, 6, 14),
  forearm: new THREE.CapsuleGeometry(0.044, F.armLength - SLEEVE - 0.12, 6, 12),
  hand: new RoundedBoxGeometry(0.075, 0.085, 0.065, 3, 0.03),
  shoe: new RoundedBoxGeometry(0.125, F.shoeH, F.shoeL, 3, 0.035),
  sole: new RoundedBoxGeometry(0.13, 0.025, F.shoeL + 0.01, 1, 0.01),
  pack: new RoundedBoxGeometry(0.26, 0.3, 0.12, 3, 0.05),
  packFlap: new RoundedBoxGeometry(0.24, 0.1, 0.13, 2, 0.04),
  strap: new THREE.BoxGeometry(0.035, 0.19, 0.02),
  // The adventurer's gear.
  vest: new THREE.CylinderGeometry(
    F.shoulderW / 2 + 0.012,
    F.waistW / 2 + 0.03,
    F.shoulderY + 0.03 - F.waistY,
    18,
    1,
    true,
    // Open at the front: a gap of about 70 degrees shows the shirt.
    Math.PI * 0.2,
    Math.PI * 1.6,
  ),
  capButton: new THREE.SphereGeometry(0.03, 10, 8),
  cuff: new THREE.CylinderGeometry(0.05, 0.05, 0.035, 12),
  packPocket: new RoundedBoxGeometry(0.16, 0.1, 0.05, 2, 0.02),
};
// Legs and arm parts hang down from their pivots.
GEO.leg.translate(0, -(F.legLength - F.legR) / 2 - F.legR / 2, 0);
GEO.sleeve.translate(0, -SLEEVE / 2 + 0.02, 0);
GEO.forearm.translate(0, -SLEEVE - (F.armLength - SLEEVE - 0.08) / 2 + 0.03, 0);
// Torso and coat are flattened front to back.
GEO.torso.scale(1, 1, F.torsoDepth);
GEO.hem.scale(1, 1, F.torsoDepth);
GEO.coat.scale(1, 1, F.torsoDepth + 0.08);
GEO.vest.scale(1, 1, F.torsoDepth + 0.1);

/** Hair shaped per person: a fringe, side puffs, a bun, or a cap. */
function Hair({ look }: { look: Look }) {
  const hair = toon(look.hair);
  const accent = toon(look.extraColor ?? look.hair);
  const back = (
    <mesh geometry={GEO.hairBack} material={hair}>
      <Line />
    </mesh>
  );
  if (look.gear) {
    // An adventurer's cap over short hair: crown, a button on top and a stiff brim.
    return (
      <>
        {back}
        <mesh
          geometry={GEO.hairTop}
          material={toon(look.gear.cap)}
          scale={1.06}
        >
          <Line />
        </mesh>
        <mesh
          geometry={GEO.capButton}
          material={toon(look.gear.brim)}
          position={[0, R + F.hair + 0.01, 0]}
        />
        <mesh
          geometry={GEO.brim}
          material={toon(look.gear.brim)}
          position={[0, R * 0.7, R * 0.88]}
          rotation-x={0.1}
          scale={[1.05, 1, 1.15]}
        >
          <Line />
        </mesh>
        {/* A few tufts poke out under the cap at the sides. */}
        {[-1, 1].map((s) => (
          <mesh
            key={s}
            geometry={GEO.tuft}
            material={hair}
            position={[s * R * 0.86, R * 0.36, R * 0.3]}
            rotation={[0.3, s * 0.9, s * 0.5]}
            scale={0.8}
          />
        ))}
      </>
    );
  }
  if (look.extra === "cap") {
    return (
      <>
        {back}
        <mesh geometry={GEO.hairTop} material={accent} scale={1.04}>
          <Line />
        </mesh>
        <mesh
          geometry={GEO.brim}
          material={accent}
          position={[0, R * 0.72, R * 0.85]}
          rotation-x={0.12}
        >
          <Line />
        </mesh>
      </>
    );
  }
  if (look.extra === "coat") {
    // The professor: thinning on top, full at the sides.
    return (
      <>
        {back}
        {[-1, 1].map((s) => (
          <mesh
            key={s}
            geometry={GEO.puff}
            material={hair}
            position={[s * R * 0.92, R * 0.25, -0.02]}
          >
            <Line />
          </mesh>
        ))}
      </>
    );
  }
  return (
    <>
      {back}
      <mesh geometry={GEO.hairTop} material={hair}>
        <Line />
      </mesh>
      {look.extra === "bun" ? (
        <>
          <mesh
            geometry={GEO.bun}
            material={hair}
            position={[0, R * 0.95, -R * 0.55]}
          >
            <Line />
          </mesh>
          {/* A side-swept fringe */}
          <mesh
            geometry={GEO.tuft}
            material={hair}
            position={[-0.06, R * 0.74, R * 0.6]}
            rotation={[0.5, 0, 0.35]}
            scale={[1.4, 1, 1]}
          />
        </>
      ) : (
        // A messy fringe of short tufts.
        [-0.08, 0, 0.08].map((x, i) => (
          <mesh
            key={x}
            geometry={GEO.tuft}
            material={hair}
            position={[x, R * 0.78 + (i === 1 ? 0.02 : 0), R * 0.55]}
            rotation={[0.6, 0, -x * 3]}
          />
        ))
      )}
    </>
  );
}

/** A townsperson as a small toy figure: shaped head and hair, neck, tapered torso, limbs that swing as they walk. */
export function Character({
  id,
  pose,
  sway,
}: {
  id: LookId;
  pose: RefObject<CharacterPose>;
  sway: boolean;
}) {
  const look: Look = LOOKS[id];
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
    armL.current?.rotation.set(s.armL, 0, 0.1);
    armR.current?.rotation.set(s.armR, 0, -0.1);
    legL.current?.rotation.set(s.legL, 0, 0);
    legR.current?.rotation.set(s.legR, 0, 0);
    const breathe =
      !p.moving && sway
        ? (Math.sin(clock.elapsedTime * 2.4 + p.idleBob) + 1) * 0.01
        : 0;
    figure.current.position.y = s.bob + breathe;
  });

  const coat = look.extra === "coat";
  const gear = look.gear;
  const longSleeves = coat || look.extra === "bun";
  const top = toon(coat ? look.extraColor! : look.shirt);
  const shirt = toon(look.shirt);
  const shade = toon(look.shirtShade);
  const pants = toon(look.pants);
  const skin = toon(look.skin);
  const torsoY = (F.shoulderY + 0.04 + F.waistY) / 2;
  const armX = F.shoulderW / 2 + (coat ? 0.05 : 0.035);

  return (
    <group ref={root} scale={FIGURE_SCALE}>
      <group ref={figure}>
        {/* Legs and shoes swing from the hips */}
        {[
          [legL, -F.hipX],
          [legR, F.hipX],
        ].map(([ref, x]) => (
          <group
            key={x as number}
            ref={ref as RefObject<THREE.Group>}
            position={[x as number, F.hipY, 0]}
          >
            <mesh geometry={GEO.leg} material={pants} castShadow>
              <Line />
            </mesh>
            <mesh
              geometry={GEO.shoe}
              material={toon(look.shoes)}
              position={[0, -F.legLength, 0.035]}
            />
            <mesh
              geometry={GEO.sole}
              material={toon(BELT)}
              position={[0, -F.legLength - F.shoeH / 2 + 0.012, 0.035]}
            />
          </group>
        ))}
        {/* Hips and belt */}
        <mesh
          geometry={GEO.pelvis}
          material={pants}
          position={[0, F.hipY + 0.03, 0]}
        />
        <mesh
          geometry={GEO.belt}
          material={toon(BELT)}
          position={[0, F.waistY - 0.005, 0]}
        />
        {/* Torso, tapering from the shoulders to the waist */}
        <mesh
          geometry={GEO.torso}
          material={shirt}
          position={[0, torsoY, 0]}
          castShadow
        >
          <Line />
        </mesh>
        <mesh
          geometry={GEO.hem}
          material={shade}
          position={[0, F.waistY + 0.03, 0]}
        />
        {gear && (
          <mesh
            geometry={GEO.vest}
            material={toon(gear.vest)}
            position={[0, torsoY + 0.005, 0]}
            castShadow
          >
            <Line />
          </mesh>
        )}
        {coat && (
          <>
            <mesh
              geometry={GEO.coat}
              material={top}
              position={[0, (F.shoulderY + 0.04 + 0.34) / 2, 0]}
              castShadow
            >
              <Line />
            </mesh>
            {/* The open front shows the shirt */}
            <mesh
              material={shirt}
              position={[
                0,
                0.62,
                (F.shoulderW / 2) * (F.torsoDepth + 0.08) + 0.004,
              ]}
            >
              <boxGeometry args={[0.09, 0.32, 0.01]} />
            </mesh>
          </>
        )}
        <mesh
          geometry={GEO.collar}
          material={coat ? top : shade}
          position={[0, F.shoulderY + 0.035, 0]}
        />
        {/* Neck */}
        <mesh
          geometry={GEO.neck}
          material={skin}
          position={[0, (F.neckTop + F.shoulderY) / 2, 0]}
        />
        {/* Arms swing from the shoulders: sleeve, forearm, hand */}
        {[
          [armL, -armX],
          [armR, armX],
        ].map(([ref, x]) => (
          <group
            key={x as number}
            ref={ref as RefObject<THREE.Group>}
            position={[x as number, F.shoulderY, 0]}
          >
            <mesh
              geometry={GEO.shoulder}
              material={gear ? toon(gear.vest) : top}
              scale={gear ? 1.08 : 1}
            />
            <mesh geometry={GEO.sleeve} material={top}>
              <Line />
            </mesh>
            <mesh geometry={GEO.forearm} material={longSleeves ? top : skin} />
            <mesh
              geometry={GEO.hand}
              material={gear ? toon(gear.gloves) : skin}
              position={[0, -F.armLength + 0.045, 0]}
            />
            {gear && (
              <mesh
                geometry={GEO.cuff}
                material={toon(gear.cuff)}
                position={[0, -F.armLength + 0.1, 0]}
              />
            )}
          </group>
        ))}
        {gear && (
          <>
            <mesh
              geometry={GEO.pack}
              material={toon(gear.pack)}
              position={[0, 0.64, -0.155]}
              castShadow
            >
              <Line />
            </mesh>
            <mesh
              geometry={GEO.packFlap}
              material={toon(gear.packFlap)}
              position={[0, 0.76, -0.16]}
            />
            <mesh
              geometry={GEO.packPocket}
              material={toon(gear.packFlap)}
              position={[0, 0.58, -0.225]}
            >
              <Line />
            </mesh>
            {[-0.085, 0.085].map((x) => (
              <mesh
                key={x}
                geometry={GEO.strap}
                material={toon(BELT)}
                position={[x, 0.71, (F.shoulderW / 2) * F.torsoDepth + 0.004]}
              />
            ))}
          </>
        )}
        {/* Head */}
        <group position={[0, F.headY, 0]} rotation-x={HEAD_TILT}>
          <group scale={[0.96, F.headStretch, 0.96]}>
            <mesh geometry={GEO.head} material={skin} castShadow>
              <Line />
            </mesh>
            <mesh geometry={GEO.face} material={faceMat} />
            <Hair look={look} />
          </group>
          {[-1, 1].map((s) => (
            <mesh
              key={s}
              geometry={GEO.ear}
              material={skin}
              position={[s * R * 0.95, -0.01, 0]}
            />
          ))}
          <mesh
            geometry={GEO.nose}
            material={skin}
            position={[0, -0.035, R * 0.98]}
          />
        </group>
      </group>
    </group>
  );
}
