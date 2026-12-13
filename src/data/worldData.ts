import { inBounds, type Dir, type Vec2 } from "@/utils/grid";

/**
 * Dev Town and the Wild Meadow to its east, 40×32 tiles. One character per tile:
 *   .  grass        ,  flowers      =  dirt path     ~  water
 *   T  tree         f  fence        B  building      D  door
 *   M  gym mat      s  sign         m  mailbox       p  post box
 *   r  rock         b  bush         l  lamp post     n  bench
 *   c  crates       w  well         k  dock (walkable planks over the pond)
 *   g  tall grass (walkable; creatures live in it)
 *   S  stone steps down to the crystal cave (step on them)
 * Row index is y (north at the top), column index is x.
 */
export const TILE_ROWS: readonly string[] = [
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  "TT.......BBB..........TT.gggg..,,..,.bTT",
  "TTBBBBbT.BBB.,,BBBBBB..Tgggggg......r.TT",
  "T.BBBB...BDB.,.BBBBBBT.Tgggggg..==....TT",
  "T.BDBB....===..BBBBBB.cT.gggg..n==.gggTT",
  "T..=.m.w...==.bBBDBBB..T........==ggggTT",
  "T.,=...,,..==....M.s.T.T,,.T....==ggggTT",
  "TT.=.......==.T..=.....T,,......==.gg.TT",
  "TT.=......l==sl..=...lTT.s...b..==....TT",
  "T.================================...,TT",
  "T.================================..,,TT",
  "TT.......s.==....n.,,..T.T......==....TT",
  "TT......T..==BBBB.....TT........==.r..TT",
  "T..BBBBBc..==BDBBfffffTTgggg....==....TT",
  "Tr.BBBBBc..==......~~..Tggggg...==.T..TT",
  "T..BBDBB..l==.....~~~~.Tgggggg..==....TT",
  "T...s========...p.kk~~.Tggggg...==....TT",
  "Tb....fffff======.~~~~.T.ggg....==..ggTT",
  "T.T...f,,,f==..n..~~~..T........==.gggTT",
  "TT.T..f,,,f==Tb.......rT..r.....==ggggTT",
  "TT....fffff==...T.b.T.TT,,......==ggggTT",
  "TTTTTTTTTTTTTTTTTTTTTTTT,,,..T..==.gggTT",
  "TTTTTTTTTTTTTTTTTTTTTTTT.,,,....==..r.TT",
  "TTTTTTTTTTTTTTTTTTTTTTTT..,,....==....TT",
  "TTTTTTTTTTTTTTTTTTTTTTTTgg......==..b.TT",
  "TTTTTTTTTTTTTTTTTTTTTTTTggg.....==....TT",
  "TTTTTTTTTTTTTTTTTTTTTTTTgggg...====...TT",
  "TTTTTTTTTTTTTTTTTTTTTTTT.gg....rS.s...TT",
  "TTTTTTTTTTTTTTTTTTTTTTTTTT..........TTTT",
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
];

export const MAP_W = 40;
export const MAP_H = 32;

/** The portfolio's sections: each has a window and a place in town. */
export type Section = "about" | "projects" | "skills" | "contact" | "lab";
/** What the big window shows: a section, the town map, the field journal, the partner choice or the gym battle. */
export type ModalId =
  | Section
  | "map"
  | "journal"
  | "partner"
  | "battle"
  | null;
export type Landmark = "house" | "cottage" | "gym" | "mart" | "post";
export type RoofColor = "red" | "blue" | "green" | "orange" | "teal";

export function tileAt(p: Vec2): string {
  if (!inBounds(p, MAP_W, MAP_H)) return "T";
  return TILE_ROWS[p.y][p.x];
}

export type Building = {
  id: Landmark;
  /** Top-left tile and footprint in tiles; `h` is the wall height in world units. */
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  roof: RoofColor;
  label: string;
  door: Vec2;
};

export const BUILDINGS: readonly Building[] = [
  {
    id: "house",
    x: 2,
    y: 3,
    w: 4,
    d: 3,
    h: 2,
    roof: "orange",
    label: "HOME",
    door: { x: 3, y: 5 },
  },
  {
    id: "cottage",
    x: 9,
    y: 2,
    w: 3,
    d: 3,
    h: 1.75,
    roof: "green",
    label: "DEV LAB",
    door: { x: 10, y: 4 },
  },
  {
    id: "gym",
    x: 15,
    y: 3,
    w: 6,
    d: 4,
    h: 2.75,
    roof: "red",
    label: "PROJECT GYM",
    door: { x: 17, y: 6 },
  },
  {
    id: "mart",
    x: 3,
    y: 14,
    w: 5,
    d: 3,
    h: 2.25,
    roof: "blue",
    label: "TECH MART",
    door: { x: 5, y: 16 },
  },
  {
    id: "post",
    x: 13,
    y: 13,
    w: 4,
    d: 2,
    h: 1.75,
    roof: "teal",
    label: "POST OFFICE",
    door: { x: 14, y: 14 },
  },
];

export type Action = {
  dialogue?: readonly string[];
  modal?: Section;
  /** Walk into this building. */
  enter?: Landmark;
};

export type Interactable = {
  id: string;
  at: Vec2;
  kind: "sign" | "door" | "mailbox" | "post";
  action: Action;
};

export const INTERACTABLES: readonly Interactable[] = [
  {
    id: "house-door",
    at: { x: 3, y: 5 },
    kind: "door",
    action: { enter: "house" },
  },
  {
    id: "mailbox",
    at: { x: 5, y: 6 },
    kind: "mailbox",
    action: {
      dialogue: [
        "There's a letter in the mailbox. It reads...",
        "Hi! I'm Akshit Sharma, an AI engineer and full-stack developer from the Greater Delhi Area.",
        "I studied Computer Science (Data Science) at DIT University, Dehradun, and graduated in 2026.",
        "Since January 2026 I've built AI products and automations at IBRA Digital Group.",
        "AI writes much of my code. I own the design, the architecture and the tests.",
        "I'm open to full-time roles and freelance projects. The Post Office by the pond reaches me!",
      ],
    },
  },
  {
    id: "cottage-door",
    at: { x: 10, y: 4 },
    kind: "door",
    action: { enter: "cottage" },
  },
  {
    id: "gym-door",
    at: { x: 17, y: 6 },
    kind: "door",
    action: { enter: "gym" },
  },
  {
    id: "mart-door",
    at: { x: 5, y: 16 },
    kind: "door",
    action: { enter: "mart" },
  },
  {
    id: "post-box",
    at: { x: 16, y: 17 },
    kind: "post",
    action: { dialogue: ["Letters go in the Post Office next door."] },
  },
  {
    id: "post-door",
    at: { x: 14, y: 14 },
    kind: "door",
    action: { enter: "post" },
  },
  {
    id: "town-sign",
    at: { x: 13, y: 9 },
    kind: "sign",
    action: {
      dialogue: [
        "DEV TOWN",
        "Population: one developer and a great many commits.",
      ],
    },
  },
  {
    id: "gym-sign",
    at: { x: 19, y: 7 },
    kind: "sign",
    action: {
      dialogue: [
        "PROJECT GYM",
        "Step on the mat by the door to see the featured projects.",
      ],
    },
  },
  {
    id: "mart-sign",
    at: { x: 4, y: 17 },
    kind: "sign",
    action: {
      dialogue: [
        "TECH MART",
        "Every skill in stock. Walk in and open the bag.",
      ],
    },
  },
  {
    id: "cave-sign",
    at: { x: 34, y: 28 },
    kind: "sign",
    action: {
      dialogue: [
        "CRYSTAL CAVE",
        "Stone steps lead down into the dark. Something down there glows.",
      ],
    },
  },
  {
    id: "meadow-sign",
    at: { x: 25, y: 9 },
    kind: "sign",
    action: {
      dialogue: [
        "WILD MEADOW",
        "Small creatures live in the tall grass. Walk up to one and say hello.",
      ],
    },
  },
  {
    id: "tip-sign",
    at: { x: 9, y: 12 },
    kind: "sign",
    action: {
      dialogue: [
        "TIP",
        "In a hurry? The buttons in the top-right corner take you straight to any section.",
      ],
    },
  },
];

export type NpcId = "professor" | "recruiter" | "bughunter";

export type Npc = {
  id: NpcId;
  name: string;
  /** Where they start; also `route[0]`. */
  at: Vec2;
  facing: Dir;
  /** Tiles they pace back and forth along, starting at `at`. */
  route: readonly Vec2[];
  lines: readonly string[];
};

export const NPCS: readonly Npc[] = [
  {
    id: "professor",
    name: "Professor",
    at: { x: 6, y: 8 },
    facing: "down",
    route: [
      { x: 6, y: 8 },
      { x: 7, y: 8 },
      { x: 8, y: 8 },
    ],
    lines: [
      "Welcome to Dev Town! I'm the Professor. Everything here is part of Akshit's portfolio.",
      "Walk with the arrow keys or WASD. Press Space or Enter to talk, read signs and open doors.",
      "In a hurry? The buttons in the top-right corner take you straight to any section.",
    ],
  },
  {
    id: "recruiter",
    name: "Recruiter",
    at: { x: 18, y: 12 },
    facing: "left",
    route: [
      { x: 18, y: 12 },
      { x: 19, y: 12 },
      { x: 20, y: 12 },
    ],
    lines: [
      "Hiring? Here's the short version: Next.js, React and TypeScript up front; Supabase, PostgreSQL and the OpenAI and Claude APIs behind them.",
      "His best work is in the Project Gym, the big red-roofed building just north of here.",
    ],
  },
  {
    id: "bughunter",
    name: "Bug Hunter",
    at: { x: 5, y: 19 },
    facing: "right",
    route: [
      { x: 5, y: 19 },
      { x: 4, y: 19 },
      { x: 3, y: 19 },
    ],
    lines: [
      "I've been hunting bugs all day.",
      "Caught one that only shows up when nobody is watching. I've named it Heisenberg.",
    ],
  },
];

export const SPAWN: Vec2 = { x: 4, y: 7 };
export const SPAWN_FACING: Dir = "down";

/** Step onto these tiles to go somewhere: the gym mat, and the stone steps down to the cave. */
export const MATS: readonly { at: Vec2; enter: Landmark | "cave" }[] = [
  { at: { x: 17, y: 7 }, enter: "gym" },
  { at: { x: 32, y: 28 }, enter: "cave" },
];

/** Where fast travel puts the player: in front of the landmark, facing it. */
export const FAST_TRAVEL: Record<Section, { at: Vec2; facing: Dir }> = {
  about: { at: { x: 3, y: 6 }, facing: "up" },
  projects: { at: { x: 17, y: 7 }, facing: "up" },
  skills: { at: { x: 5, y: 17 }, facing: "up" },
  contact: { at: { x: 14, y: 15 }, facing: "up" },
  lab: { at: { x: 10, y: 5 }, facing: "up" },
};

const SOLID = new Set([
  ..."TfB~smp",
  // Decor you walk around.
  ..."rblncw",
]);
const TRIGGER = new Set(["D", "M", "S"]);

/** 0 = walkable, 1 = solid, 2 = trigger (doors and mats). Townspeople walk, so the store checks
 * where they are now; they are not in this table. */
export const COLLISION: readonly (readonly number[])[] = TILE_ROWS.map((row) =>
  [...row].map((c) => {
    if (SOLID.has(c)) return 1;
    if (TRIGGER.has(c)) return 2;
    return 0;
  }),
);

/** Doors are triggers you face, not tiles you walk onto; mats are triggers you step on. */
export function isWalkable(p: Vec2): boolean {
  if (!inBounds(p, MAP_W, MAP_H)) return false;
  const code = COLLISION[p.y][p.x];
  return code === 0 || (code === 2 && tileAt(p) !== "D");
}

/** Named parts of town, for the banner shown when you walk into one. First match wins. */
export const AREAS: readonly {
  name: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}[] = [
  { name: "Main Street", x0: 0, y0: 10, x1: 23, y1: 11 },
  { name: "Home", x0: 0, y0: 0, x1: 6, y1: 9 },
  { name: "Dev Lab", x0: 7, y0: 0, x1: 13, y1: 9 },
  { name: "Project Gym", x0: 14, y0: 0, x1: 23, y1: 9 },
  { name: "Tech Mart", x0: 0, y0: 12, x1: 10, y1: 23 },
  { name: "Pond Side", x0: 11, y0: 12, x1: 23, y1: 23 },
  { name: "Wild Meadow", x0: 24, y0: 0, x1: 39, y1: 31 },
];

export function areaAt(p: Vec2): string {
  const a = AREAS.find(
    (r) => p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1,
  );
  return a ? a.name : "Dev Town";
}
