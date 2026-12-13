import {
  BUILDINGS,
  isWalkable,
  type Landmark,
  type Section,
} from "@/data/worldData";
import type { Detail } from "@/data/details";
import {
  CAVE_EXIT,
  CAVE_H,
  CAVE_NAME,
  CAVE_W,
  caveWalkable,
} from "@/data/cave";
import { inBounds, type Dir, type Vec2 } from "@/utils/grid";

export type InteriorId = Landmark;
/** Anywhere you can go below or inside the town; the loading card covers each move. */
export type AwayId = InteriorId | "cave";
export type PlaceId = "town" | AwayId;

export type RoomObject = {
  at: Vec2;
  kind: "desk" | "shelf" | "stand" | "board" | "bookcase" | "globe" | "counter";
  detail: Detail;
};

/**
 * Inside a building: `#` wall, `.` floor, `o` furniture, `X` exit mat. Rooms are 10 × 7 tiles,
 * open toward the camera; you arrive on the tile above the mat, facing in.
 */
export type Interior = {
  id: InteriorId;
  name: string;
  section: Section;
  rows: readonly string[];
  objects: readonly RoomObject[];
  spawn: Vec2;
  exit: Vec2;
};

export const ROOM_W = 10;
export const ROOM_H = 7;
const EXIT: Vec2 = { x: 4, y: 6 };
const SPAWN: Vec2 = { x: 4, y: 5 };

/** Furniture in a row: `kinds[i]` at `xs[i]`, opening detail `i` of the section. */
function row(
  section: Section,
  y: number,
  xs: readonly number[],
  kinds: readonly RoomObject["kind"][],
  first = 0,
): RoomObject[] {
  return xs.map((x, i) => ({
    at: { x, y },
    kind: kinds[i % kinds.length],
    detail: { section, index: first + i },
  }));
}

function room(
  id: InteriorId,
  name: string,
  section: Section,
  rows: readonly string[],
  objects: readonly RoomObject[],
): Interior {
  return { id, name, section, rows, objects, spawn: SPAWN, exit: EXIT };
}

export const INTERIORS: Record<InteriorId, Interior> = {
  house: room(
    "house",
    "Home",
    "about",
    [
      "##########",
      "#o.o..o.o#",
      "#........#",
      "#........#",
      "#........#",
      "#........#",
      "####X#####",
    ],
    row("about", 1, [1, 3, 6, 8], ["board", "bookcase", "desk", "globe"]),
  ),
  cottage: room(
    "cottage",
    "Dev Lab",
    "lab",
    [
      "##########",
      "#........#",
      "#.o..o..o#",
      "#........#",
      "#........#",
      "#........#",
      "####X#####",
    ],
    row("lab", 2, [2, 5, 8], ["desk"]),
  ),
  gym: room(
    "gym",
    "Project Gym",
    "projects",
    [
      "##########",
      "#........#",
      "#........#",
      "#.o..o..o#",
      "#........#",
      "#........#",
      "####X#####",
    ],
    row("projects", 3, [2, 5, 8], ["stand"]),
  ),
  mart: room(
    "mart",
    "Tech Mart",
    "skills",
    [
      "##########",
      "#o..o..o.#",
      "#........#",
      "#.o..o..o#",
      "#........#",
      "#........#",
      "####X#####",
    ],
    // Two staggered rows, so each shelf's sign has room.
    [
      ...row("skills", 1, [1, 4, 7], ["shelf"]),
      ...row("skills", 3, [2, 5, 8], ["shelf"], 3),
    ],
  ),
  post: room(
    "post",
    "Post Office",
    "contact",
    [
      "##########",
      "#........#",
      "#.o..o..o#",
      "#........#",
      "#........#",
      "#........#",
      "####X#####",
    ],
    row("contact", 2, [2, 5, 8], ["counter"]),
  ),
};

/** Where the Gym Leader stands in the Project Gym: behind the stands, facing down. */
export const LEADER_AT: Vec2 = { x: 4, y: 1 };

export function walkableIn(place: PlaceId, p: Vec2): boolean {
  if (place === "town") return isWalkable(p);
  if (place === "cave") return caveWalkable(p);
  if (!inBounds(p, ROOM_W, ROOM_H)) return false;
  if (place === "gym" && p.x === LEADER_AT.x && p.y === LEADER_AT.y)
    return false;
  const c = INTERIORS[place].rows[p.y][p.x];
  return c === "." || c === "X";
}

/** The tile in front of a building's door, facing it. */
export function doorFront(id: InteriorId): { at: Vec2; facing: Dir } {
  const b = BUILDINGS.find((x) => x.id === id)!;
  return { at: { x: b.door.x, y: b.door.y + 1 }, facing: "up" };
}

/** Where you come out after the cave: beside the stone steps, facing away from them. */
const CAVE_RETURN = { at: { x: 32, y: 27 }, facing: "up" as Dir };

export function placeName(p: AwayId): string {
  return p === "cave" ? CAVE_NAME : INTERIORS[p].name;
}

/** The tile you step on to leave. */
export function exitOf(p: AwayId): Vec2 {
  return p === "cave" ? CAVE_EXIT : INTERIORS[p].exit;
}

/** Where leaving puts you back in town. */
export function returnTo(p: AwayId): { at: Vec2; facing: Dir } {
  if (p === "cave") return CAVE_RETURN;
  return { ...doorFront(p), facing: "down" };
}

/** Width and height of a place's grid, for the camera. */
export function placeSize(p: AwayId): { w: number; h: number } {
  return p === "cave" ? { w: CAVE_W, h: CAVE_H } : { w: ROOM_W, h: ROOM_H };
}
