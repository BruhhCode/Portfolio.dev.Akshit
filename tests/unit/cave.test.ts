import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  CAVE_EXIT,
  CAVE_FINALE,
  CAVE_H,
  CAVE_ROWS,
  CAVE_SPAWN,
  CAVE_W,
  CRYSTALS,
} from "@/data/cave";
import { CREATURES, inZone } from "@/data/creatures";
import { returnTo, walkableIn } from "@/data/interiors";
import { MATS, SPAWN, areaAt, isWalkable } from "@/data/worldData";
import {
  creatureAt,
  initialGameState,
  useGameStore,
} from "@/store/useGameStore";
import { nextCreatureStep } from "@/utils/creatureMove";
import { DIRS, type Dir, type Vec2 } from "@/utils/grid";
import { soundEngine } from "@/utils/soundEngine";

const s = () => useGameStore.getState();
const walk = (d: Dir) => {
  s().tryMove(d);
  s().finishStep();
};
const STAIRS = MATS.find((m) => m.enter === "cave")!.at;

function reachable(from: Vec2, ok: (p: Vec2) => boolean): Set<string> {
  const seen = new Set([`${from.x},${from.y}`]);
  const queue = [from];
  while (queue.length) {
    const p = queue.shift()!;
    for (const d of Object.values(DIRS)) {
      const n = { x: p.x + d.x, y: p.y + d.y };
      const k = `${n.x},${n.y}`;
      if (!seen.has(k) && ok(n)) {
        seen.add(k);
        queue.push(n);
      }
    }
  }
  return seen;
}

/** Go down the stairs and through the loading card. */
function goDown() {
  useGameStore.setState({
    pos: { x: STAIRS.x, y: STAIRS.y - 1 },
    facing: "down",
  });
  walk("down");
  s().arrive();
}

beforeEach(() => {
  vi.restoreAllMocks();
  vi.useFakeTimers();
  vi.setSystemTime(10_000);
  useGameStore.setState({ ...initialGameState(), started: true });
});

describe("cave data", () => {
  it("is a walled CAVE_W × CAVE_H grid with stairs up at the bottom", () => {
    expect(CAVE_ROWS).toHaveLength(CAVE_H);
    for (const row of CAVE_ROWS) expect(row).toHaveLength(CAVE_W);
    expect(CAVE_ROWS[0]).toMatch(/^#+$/);
    for (const row of CAVE_ROWS) {
      expect(row[0]).toBe("#");
      expect(row[CAVE_W - 1]).toBe("#");
    }
    expect(CAVE_ROWS[CAVE_EXIT.y][CAVE_EXIT.x]).toBe("X");
    expect(walkableIn("cave", CAVE_SPAWN)).toBe(true);
    expect(walkableIn("cave", CAVE_EXIT)).toBe(true);
  });

  it("every crystal is reachable", () => {
    expect(CRYSTALS).toHaveLength(5);
    expect(new Set(CRYSTALS.map((c) => c.id)).size).toBe(5);
    const seen = reachable(CAVE_SPAWN, (p) => walkableIn("cave", p));
    for (const c of CRYSTALS) {
      expect(CAVE_ROWS[c.at.y][c.at.x]).toBe("c");
      expect(walkableIn("cave", c.at)).toBe(false);
      const faces = Object.values(DIRS).some((d) =>
        seen.has(`${c.at.x + d.x},${c.at.y + d.y}`),
      );
      expect(faces, c.id).toBe(true);
    }
  });

  it("the stairs are in the Wild Meadow and reachable from spawn", () => {
    expect(areaAt(STAIRS)).toBe("Wild Meadow");
    expect(isWalkable(STAIRS)).toBe(true);
    expect(reachable(SPAWN, isWalkable).has(`${STAIRS.x},${STAIRS.y}`)).toBe(
      true,
    );
  });
});

describe("going down and back up", () => {
  it("stepping on the stairs enters the cave", () => {
    goDown();
    expect(s().place).toBe("cave");
    expect(s().pos).toEqual(CAVE_SPAWN);
  });

  it("leaving the cave lands beside the stairs", () => {
    goDown();
    useGameStore.setState({
      pos: { x: CAVE_EXIT.x, y: CAVE_EXIT.y - 1 },
      facing: "down",
    });
    walk("down");
    s().arrive();
    const back = returnTo("cave");
    expect(s().place).toBe("town");
    expect(s().pos).toEqual(back.at);
    expect(isWalkable(back.at)).toBe(true);
    expect(back.at).not.toEqual(STAIRS);
    for (const c of CREATURES)
      expect(inZone(back.at, c.zone), c.id).toBe(false);
    // Facing away from the stairs: one more step forward doesn't go straight back down.
    const ahead = {
      x: back.at.x + DIRS[back.facing].x,
      y: back.at.y + DIRS[back.facing].y,
    };
    expect(ahead).not.toEqual(STAIRS);
  });

  it("can't walk into crystals or the pool", () => {
    goDown();
    const crystal = CRYSTALS[0].at;
    const from = Object.values(DIRS)
      .map((d) => ({ x: crystal.x + d.x, y: crystal.y + d.y }))
      .find((p) => walkableIn("cave", p))!;
    const d = (Object.keys(DIRS) as Dir[]).find(
      (k) =>
        from.x + DIRS[k].x === crystal.x && from.y + DIRS[k].y === crystal.y,
    )!;
    useGameStore.setState({ pos: from, prev: from, facing: d });
    s().tryMove(d);
    expect(s().pos).toEqual(from);
    const pool = { y: CAVE_ROWS.findIndex((r) => r.includes("w")), x: 0 };
    pool.x = CAVE_ROWS[pool.y].indexOf("w");
    expect(walkableIn("cave", pool)).toBe(false);
  });

  it("going down stops followers", () => {
    const follower = CREATURES.find((c) => c.follows)!.id;
    useGameStore.setState((st) => ({
      creatures: {
        ...st.creatures,
        [follower]: { ...st.creatures[follower], follow: 4 },
      },
    }));
    goDown();
    expect(s().creatures[follower].follow).toBe(0);
  });

  it("nav from the cave goes back to town", () => {
    goDown();
    s().teleport("about");
    expect(s().place).toBe("town");
    goDown();
    s().travel("skills");
    expect(s().place).toBe("town");
  });
});

describe("crystals", () => {
  /** Stand next to crystal `i`, facing it. */
  function face(i: number) {
    const c = CRYSTALS[i].at;
    const d = (Object.keys(DIRS) as Dir[]).find((k) =>
      walkableIn("cave", { x: c.x - DIRS[k].x, y: c.y - DIRS[k].y }),
    )!;
    const at = { x: c.x - DIRS[d].x, y: c.y - DIRS[d].y };
    useGameStore.setState({ pos: at, prev: at, facing: d });
  }
  const ring = (i: number) => {
    face(i);
    s().interact();
    const lines = s().dialogue;
    s().close();
    vi.advanceTimersByTime(1000);
    return lines;
  };

  it("Space on a crystal chimes, shows its line and counts", () => {
    const chime = vi
      .spyOn(soundEngine, "playChime")
      .mockImplementation(() => {});
    goDown();
    const lines = ring(0);
    expect(chime).toHaveBeenCalledWith(CRYSTALS[0].pitch);
    expect(lines).toEqual([CRYSTALS[0].line]);
    expect(s().crystals[CRYSTALS[0].id]).toBe(1);
  });

  it("the finale plays once after all five", () => {
    vi.spyOn(soundEngine, "playChime").mockImplementation(() => {});
    goDown();
    for (let i = 0; i < 4; i++) expect(ring(i)).not.toContain(CAVE_FINALE);
    expect(ring(4)).toContain(CAVE_FINALE);
    expect(ring(4)).not.toContain(CAVE_FINALE);
    expect(ring(0)).not.toContain(CAVE_FINALE);
  });
});

describe("the stairs stay clear", () => {
  it("coming back up never lands you on a creature", () => {
    const follower = CREATURES.find((c) => c.follows)!.id;
    useGameStore.setState((st) => ({
      pos: { x: STAIRS.x, y: STAIRS.y - 2 },
      prev: { x: STAIRS.x, y: STAIRS.y - 2 },
      facing: "down",
      creatures: {
        ...st.creatures,
        [follower]: {
          ...st.creatures[follower],
          pos: { x: STAIRS.x, y: STAIRS.y - 3 },
          prev: { x: STAIRS.x, y: STAIRS.y - 3 },
          follow: 4,
        },
      },
    }));
    walk("down");
    walk("down");
    s().arrive();
    expect(s().place).toBe("cave");
    s().leave();
    s().arrive();
    expect(s().place).toBe("town");
    expect(creatureAt(s(), s().pos)).toBeUndefined();
    const c = s().creatures[follower].pos;
    expect(isWalkable(c)).toBe(true);
    expect(c).not.toEqual(STAIRS);
  });

  it("creatures never step onto the stairs", () => {
    const zone = { x0: 34, y0: 18, x1: 37, y1: 25 };
    for (let r = 0.35; r < 1; r += 0.01) {
      const to = nextCreatureStep(
        { x: STAIRS.x, y: STAIRS.y + 1 },
        zone,
        r,
        () => false,
      );
      if (to) expect(to).not.toEqual(STAIRS);
      const to2 = nextCreatureStep(
        { x: STAIRS.x - 0, y: STAIRS.y - 1 },
        zone,
        r,
        () => false,
      );
      if (to2) expect(to2).not.toEqual(STAIRS);
    }
  });
});
