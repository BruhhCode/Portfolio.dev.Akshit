"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  ELEVATION,
  cameraDistance,
  clampTarget,
  groundFootprint,
  shadowBox,
  shouldSnap,
  springStep,
  type Footprint,
} from "./cameraMath";
import { playerWorld, viewFocus } from "./shared";
import { useGameStore } from "@/store/useGameStore";
import { MAP_H, MAP_W } from "@/data/worldData";
import { placeSize } from "@/data/interiors";

const DIR = new THREE.Vector3(0, Math.sin(ELEVATION), Math.cos(ELEVATION));

// Scratch values reused every frame, so following the player allocates nothing.
const FP: Footprint = { near: 0, far: 0, nearHalfW: 0, farHalfW: 0 };
const GOAL: [number, number] = [0, 0];
const STEP: [number, number] = [0, 0];
const BOX = { x: 0, z: 0, half: 0 };

// The title-screen orbit: a slow turn around the middle of town, high enough to see it all.
const CENTRE = new THREE.Vector3((MAP_W - 1) / 2, 0, (MAP_H - 1) / 2);
const ORBIT_ELEVATION = (38 * Math.PI) / 180;
const ORBIT_DISTANCE = 34;
const ORBIT_SPEED = 0.08;
const SWOOP_S = 1.2;
const ORBIT_POS = new THREE.Vector3();
const FOLLOW_POS = new THREE.Vector3();
const LOOK = new THREE.Vector3();

const ease = (t: number) => t * t * (3 - 2 * t);

/** Follows the player on a soft spring, cuts straight to fast-travel spots, and keeps the view in the town. */
export function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const s = useRef({ x: 0, z: 0, vx: 0, vz: 0, gx: 0, gz: 0, ready: false });
  const view = useRef({ aspect: 0, distance: 0, place: "" });
  const look = useRef(new THREE.Vector3());
  // 0 = title orbit, 1 = following the player; it climbs over SWOOP_S once the game starts.
  const intro = useRef({ angle: 0.6, blend: 0, seen: false, startAt: -1 });

  useFrame(({ camera, size, clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const v = view.current;
    const aspect = size.width / size.height;
    const place = useGameStore.getState().place;
    const inside = place !== "town";
    const moved = place !== v.place;
    if (aspect !== v.aspect || moved) {
      v.aspect = aspect;
      v.place = place;
      // Rooms are small: come in closer and keep the whole room in view where it fits. The cave
      // is bigger, so it sits between a room and the town.
      v.distance = cameraDistance(
        aspect,
        place === "cave" ? 13.5 : inside ? 9 : undefined,
      );
      groundFootprint(v.distance, aspect, FP);
    }
    const [gx, gz] = inside
      ? clampTarget(
          playerWorld.x,
          playerWorld.z,
          FP,
          GOAL,
          placeSize(place).w,
          // Rooms: walls and signs stand up at the back, so frame a little further back than the
          // floor's middle. The cave keeps its stairs up in view at the bottom.
          placeSize(place).h + (place === "cave" ? 0.4 : -2.6),
        )
      : clampTarget(playerWorld.x, playerWorld.z, FP, GOAL);

    const st = s.current;
    if (
      !st.ready ||
      moved ||
      reducedMotion ||
      shouldSnap(st.gx, st.gz, gx, gz)
    ) {
      st.x = gx;
      st.z = gz;
      st.vx = st.vz = 0;
      st.ready = true;
    } else {
      springStep(st.x, st.vx, gx, dt, 60, STEP);
      st.x = STEP[0];
      st.vx = STEP[1];
      springStep(st.z, st.vz, gz, dt, 60, STEP);
      st.z = STEP[0];
      st.vz = STEP[1];
    }
    st.gx = gx;
    st.gz = gz;

    look.current.set(st.x, 0, st.z);
    FOLLOW_POS.copy(look.current).addScaledVector(DIR, v.distance);

    const it = intro.current;
    const started = useGameStore.getState().started;
    // A returning visitor skips the title, so there is nothing to swoop down from.
    if (!it.seen && started) it.blend = 1;
    it.seen = true;
    if (started && it.blend < 1) {
      // Timed by the clock, not by frames, so a slow device still lands in SWOOP_S.
      if (it.startAt < 0) it.startAt = clock.elapsedTime;
      it.blend = reducedMotion
        ? 1
        : Math.min(1, (clock.elapsedTime - it.startAt) / SWOOP_S);
    } else if (!started && !reducedMotion) it.angle += dt * ORBIT_SPEED;

    if (it.blend >= 1) {
      camera.position.copy(FOLLOW_POS);
      camera.lookAt(look.current);
      // The sun shadows what the camera sees, not just the ground around the player.
      shadowBox(st.x, st.z, FP, BOX);
    } else {
      const flat = Math.cos(ORBIT_ELEVATION) * ORBIT_DISTANCE;
      ORBIT_POS.set(
        CENTRE.x + Math.sin(it.angle) * flat,
        Math.sin(ORBIT_ELEVATION) * ORBIT_DISTANCE,
        CENTRE.z + Math.cos(it.angle) * flat,
      );
      const k = ease(it.blend);
      camera.position.lerpVectors(ORBIT_POS, FOLLOW_POS, k);
      LOOK.lerpVectors(CENTRE, look.current, k);
      camera.lookAt(LOOK);
      // While the whole town is on screen, the sun shadows all of it.
      BOX.x = CENTRE.x;
      BOX.z = CENTRE.z;
      BOX.half = Math.max(MAP_W, MAP_H) / 2 + 4;
    }

    viewFocus.x = st.x;
    viewFocus.z = st.z;
    viewFocus.shadowX = BOX.x;
    viewFocus.shadowZ = BOX.z;
    viewFocus.shadowHalf = BOX.half;
  });

  return null;
}
