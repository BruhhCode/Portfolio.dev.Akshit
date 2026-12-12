import { describe, expect, it } from "vitest";
import { INTERIORS, walkableIn, type InteriorId } from "@/data/interiors";
import { detailCount } from "@/data/details";
import { DIRS, type Vec2 } from "@/utils/grid";

const key = (p: Vec2) => `${p.x},${p.y}`;
const IDS = Object.keys(INTERIORS) as InteriorId[];

function reachable(id: InteriorId, from: Vec2): Set<string> {
  const seen = new Set([key(from)]);
  const queue = [from];
  while (queue.length) {
    const p = queue.shift()!;
    for (const d of Object.values(DIRS)) {
      const n = { x: p.x + d.x, y: p.y + d.y };
      if (!seen.has(key(n)) && walkableIn(id, n)) {
        seen.add(key(n));
        queue.push(n);
      }
    }
  }
  return seen;
}

describe("interiors", () => {
  it("has a room for every building", () => {
    expect(IDS.sort()).toEqual(["cottage", "gym", "house", "mart", "post"]);
  });

  it("every room has one object per detail", () => {
    for (const id of IDS) {
      const room = INTERIORS[id];
      const n = detailCount(room.section);
      expect(room.objects, id).toHaveLength(n);
      const idx = room.objects.map((o) => o.detail.index).sort((a, b) => a - b);
      expect(idx, id).toEqual([...Array(n).keys()]);
      for (const o of room.objects) expect(o.detail.section).toBe(room.section);
    }
  });

  it("every room object is reachable", () => {
    for (const id of IDS) {
      const room = INTERIORS[id];
      const seen = reachable(id, room.spawn);
      expect(seen.has(key(room.exit)), `${id} exit`).toBe(true);
      for (const o of room.objects) {
        const near = Object.values(DIRS).some((d) =>
          seen.has(key({ x: o.at.x + d.x, y: o.at.y + d.y })),
        );
        expect(near, `${id} object at ${key(o.at)}`).toBe(true);
      }
    }
  });

  it("objects sit on furniture tiles and exits on mats", () => {
    for (const id of IDS) {
      const room = INTERIORS[id];
      expect(room.rows).toHaveLength(7);
      for (const row of room.rows) expect(row).toHaveLength(10);
      for (const o of room.objects) expect(room.rows[o.at.y][o.at.x]).toBe("o");
      expect(room.rows[room.exit.y][room.exit.x]).toBe("X");
      expect(room.exit.y).toBe(6);
      expect(room.spawn).toEqual({ x: room.exit.x, y: room.exit.y - 1 });
    }
  });
});
