import { describe, expect, it } from "vitest";
import {
  BUILDINGS,
  COLLISION,
  FAST_TRAVEL,
  INTERACTABLES,
  MAP_H,
  MAP_W,
  NPCS,
  SPAWN,
  TILE_ROWS,
  isWalkable,
  tileAt,
} from "@/data/worldData";
import { DIRS, ahead, sameTile, type Vec2 } from "@/utils/grid";
import { INTERIORS } from "@/data/interiors";

const key = (p: Vec2) => `${p.x},${p.y}`;

function reachable(from: Vec2): Set<string> {
  const seen = new Set([key(from)]);
  const queue = [from];
  while (queue.length) {
    const p = queue.shift()!;
    for (const d of Object.values(DIRS)) {
      const n = { x: p.x + d.x, y: p.y + d.y };
      if (!seen.has(key(n)) && isWalkable(n)) {
        seen.add(key(n));
        queue.push(n);
      }
    }
  }
  return seen;
}

describe("world data", () => {
  it("is a 24x24 map", () => {
    expect(MAP_W).toBe(24);
    expect(MAP_H).toBe(24);
    expect(TILE_ROWS).toHaveLength(24);
    for (const row of TILE_ROWS) expect(row).toHaveLength(24);
    expect(COLLISION).toHaveLength(24);
  });

  it("has a solid border", () => {
    for (let i = 0; i < 24; i++) {
      for (const p of [
        { x: i, y: 0 },
        { x: i, y: 23 },
        { x: 0, y: i },
        { x: 23, y: i },
      ]) {
        expect(isWalkable(p), key(p)).toBe(false);
      }
    }
    expect(isWalkable({ x: -1, y: 5 })).toBe(false);
  });

  it("spawns on a walkable tile", () => {
    expect(isWalkable(SPAWN)).toBe(true);
  });

  it("uses collision codes 0 walkable, 1 solid, 2 trigger", () => {
    expect(COLLISION[SPAWN.y][SPAWN.x]).toBe(0);
    expect(COLLISION[0][0]).toBe(1);
    const door = INTERACTABLES.find((i) => i.kind === "door")!;
    expect(COLLISION[door.at.y][door.at.x]).toBe(2);
    expect(isWalkable(door.at)).toBe(false);
    expect(tileAt({ x: 17, y: 7 })).toBe("M");
    expect(COLLISION[7][17]).toBe(2);
    expect(isWalkable({ x: 17, y: 7 })).toBe(true);
  });

  it("puts every fast-travel spot in front of its landmark", () => {
    for (const [modal, spot] of Object.entries(FAST_TRAVEL)) {
      expect(isWalkable(spot.at), modal).toBe(true);
      const target = ahead(spot.at, spot.facing);
      const hit = INTERACTABLES.find((i) => sameTile(i.at, target));
      expect(hit, modal).toBeDefined();
      expect(INTERIORS[hit!.action.enter!].section, modal).toBe(modal);
    }
  });

  it("townspeople pace along walkable tiles, one step apart, starting where they stand", () => {
    for (const npc of NPCS) {
      expect(npc.route[0], npc.id).toEqual(npc.at);
      npc.route.forEach((p, i) => {
        expect(isWalkable(p), `${npc.id} ${p.x},${p.y}`).toBe(true);
        if (i > 0) {
          const q = npc.route[i - 1];
          expect(Math.abs(p.x - q.x) + Math.abs(p.y - q.y)).toBe(1);
        }
      });
    }
  });

  it("all interactables reachable on foot from spawn", () => {
    const seen = reachable(SPAWN);
    const targets = [
      ...INTERACTABLES.map((i) => i.at),
      ...NPCS.map((n) => n.at),
    ];
    for (const t of targets) {
      const neighbourReached = Object.values(DIRS).some((d) =>
        seen.has(key({ x: t.x + d.x, y: t.y + d.y })),
      );
      expect(neighbourReached, key(t)).toBe(true);
    }
  });

  it("only places buildings on B and D tiles", () => {
    for (const b of BUILDINGS) {
      for (let y = b.y; y < b.y + b.d; y++)
        for (let x = b.x; x < b.x + b.w; x++)
          expect("BD").toContain(tileAt({ x, y }));
    }
  });
});

describe("dev lab", () => {
  it("lab fast-travel spot faces the lab door", () => {
    const spot = FAST_TRAVEL.lab;
    const door = INTERACTABLES.find((i) => i.id === "cottage-door")!;
    expect(ahead(spot.at, spot.facing)).toEqual(door.at);
    expect(isWalkable(spot.at)).toBe(true);
  });
});

describe("decor and areas", () => {
  it("decor keeps every door and spot reachable", async () => {
    const { MATS } = await import("@/data/worldData");
    const seen = reachable(SPAWN);
    for (const b of BUILDINGS) {
      const front = { x: b.door.x, y: b.door.y + 1 };
      expect(seen.has(key(front)), `${b.id} door`).toBe(true);
    }
    for (const [id, spot] of Object.entries(FAST_TRAVEL))
      expect(seen.has(key(spot.at)), id).toBe(true);
    for (const m of MATS) expect(seen.has(key(m.at)), "mat").toBe(true);
  });

  it("decor tiles are solid and the dock is walkable", () => {
    const decor = "rblncw";
    let count = 0;
    TILE_ROWS.forEach((row, y) =>
      [...row].forEach((c, x) => {
        if (decor.includes(c)) {
          count++;
          expect(isWalkable({ x, y }), `${c} at ${x},${y}`).toBe(false);
        }
        if (c === "k") expect(isWalkable({ x, y })).toBe(true);
      }),
    );
    expect(count).toBeGreaterThanOrEqual(18);
    expect(TILE_ROWS.join("").includes("k")).toBe(true);
  });

  it("areaAt names the landmarks", async () => {
    const { areaAt } = await import("@/data/worldData");
    expect(areaAt({ x: 17, y: 7 })).toBe("Project Gym");
    expect(areaAt({ x: 10, y: 5 })).toBe("Dev Lab");
    expect(areaAt({ x: 3, y: 6 })).toBe("Home");
    expect(areaAt({ x: 12, y: 10 })).toBe("Main Street");
    expect(areaAt({ x: 5, y: 17 })).toBe("Tech Mart");
    expect(areaAt({ x: 18, y: 17 })).toBe("Pond Side");
  });
});

describe("post office and doors", () => {
  it("post office door is reachable and fast travel faces it", () => {
    expect(FAST_TRAVEL.contact).toEqual({ at: { x: 14, y: 15 }, facing: "up" });
    expect(reachable(SPAWN).has(key(FAST_TRAVEL.contact.at))).toBe(true);
    expect(
      BUILDINGS.some(
        (b) => b.id === "post" && sameTile(b.door, { x: 14, y: 14 }),
      ),
    ).toBe(true);
  });

  it("doors enter their building", () => {
    for (const b of BUILDINGS) {
      const door = INTERACTABLES.find((i) => sameTile(i.at, b.door));
      expect(door?.action.enter, b.id).toBe(b.id);
    }
  });
});

describe("recruiter directions", () => {
  it("points the right way to the Project Gym", () => {
    const r = NPCS.find((n) => n.id === "recruiter")!;
    const gym = BUILDINGS.find((b) => b.id === "gym")!;
    const line = r.lines.find((l) => l.includes("Project Gym"))!;
    const dueNorth = r.route!.every((p) => p.x >= gym.x && p.x < gym.x + gym.w && p.y > gym.y);
    expect(dueNorth).toBe(true);
    expect(line).not.toMatch(/north-east|north-west/);
  });
});
